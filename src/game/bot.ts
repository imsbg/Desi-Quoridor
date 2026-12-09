import {
  applyGameAction,
  coordsEqual,
  getCenterCoord,
  getCurrentPlayer,
  getMatchPositionKey,
  getPlayerObjectiveDistance,
  getShortestPathDistance,
  getValidPawnMoves,
  isCenterCrownCoord,
  isOnOppositeEdge,
  validateWallPlacement,
} from './engine';
import { BotDifficulty, GameAction, MatchState, Orientation, PlayerSide, PlayerState } from './types';

function countBotVisitsToCoord(state: MatchState, botId: PlayerSide, r: number, c: number): number {
  const hist = state.playerPosHistory?.[botId];
  if (!hist || hist.length === 0) return 0;
  let visits = 0;
  for (let i = 0; i < hist.length; i++) {
    if (hist[i].r === r && hist[i].c === c) visits++;
  }
  return visits;
}

function getRepetitionPenalty(prevState: MatchState, nextState: MatchState, botIndex: number): number {
  const bot = nextState.players[botIndex];
  if (!bot) return 0;

  let penalty = 0;
  const histVisits = countBotVisitsToCoord(prevState, bot.id, bot.pos.r, bot.pos.c);
  if (histVisits >= 3) {
    penalty += 1800 + (histVisits - 3) * 400;
  } else if (histVisits === 2) {
    penalty += 720;
  } else if (histVisits === 1) {
    penalty += 22;
  }

  const recent = prevState.recentStateKeys;
  if (recent && recent.length > 0) {
    const key = getMatchPositionKey(nextState);
    let exactCount = 0;
    for (let i = 0; i < recent.length; i++) {
      if (recent[i] === key) exactCount++;
    }
    if (exactCount >= 1) {
      penalty += exactCount * 950;
    }
  }

  return penalty;
}

function evaluateDistanceToGoal(state: MatchState, player: PlayerState): number {
  if (
    state.goalMode === 'crown_then_opposite' &&
    state.crownHolderId !== null &&
    state.crownHolderId !== player.id
  ) {
    const holder = state.players.find((p) => p.id === state.crownHolderId && !p.finished);
    if (holder) {
      // Opponent without the Crown must reach/steal from the holder AND carry it to their opposite edge
      const toHolder = getShortestPathDistance(
        player.pos,
        (c) => coordsEqual(c, holder.pos),
        state.boardSize,
        state.walls
      );
      const holderToOppEdge = getShortestPathDistance(
        holder.pos,
        (c) => isOnOppositeEdge(player.id, c, state.boardSize),
        state.boardSize,
        state.walls
      );
      return toHolder + holderToOppEdge;
    }
  }
  return getPlayerObjectiveDistance(
    player,
    state.goalMode,
    state.boardSize,
    state.walls,
    state.crownHolderId
  );
}

function getLeadingOpponent(state: MatchState, botId: string): PlayerState | undefined {
  const opponents = state.players.filter((p) => p.id !== botId && !p.finished);
  if (opponents.length === 0) return undefined;
  return opponents.reduce((best, curr) => {
    const bestDist = evaluateDistanceToGoal(state, best);
    const currDist = evaluateDistanceToGoal(state, curr);
    return currDist < bestDist ? curr : best;
  }, opponents[0]);
}

/**
 * Evaluates a board position from the perspective of `botId`.
 * Higher score = stronger advantage for `botId`.
 */
function evaluatePositionForBot(state: MatchState, botId: string): number {
  const bot = state.players.find((p) => p.id === botId);
  if (!bot) return -1000;
  if (state.winnerId === botId || bot.finished) return 10000;

  const opponents = state.players.filter((p) => p.id !== botId && !p.finished);
  const myDist = evaluateDistanceToGoal(state, bot);
  if (opponents.length === 0) return 5000 - myDist * 10;

  let minOppDist = Infinity;
  let sumOppDist = 0;
  let stealDanger = 0;
  for (const opp of opponents) {
    const d = evaluateDistanceToGoal(state, opp);
    if (d < minOppDist) minOppDist = d;
    sumOppDist += d;
    if (bot.hasCrown && state.goalMode === 'crown_then_opposite') {
      const distToMe = Math.abs(opp.pos.r - bot.pos.r) + Math.abs(opp.pos.c - bot.pos.c);
      if (distToMe <= 1) stealDanger += 18;
    }
  }

  const avgOppDist = sumOppDist / opponents.length;
  const center = getCenterCoord(state.boardSize);
  const centerBias = Math.abs(bot.pos.r - center.r) + Math.abs(bot.pos.c - center.c);

  let score =
    minOppDist * 16 +
    avgOppDist * 3.5 -
    myDist * 18 -
    centerBias * 0.2 -
    stealDanger;

  if (bot.hasCrown) score += 85;
  if (state.crownHolderId && state.crownHolderId !== botId) score -= 45;

  // Keep stick conservation value when not unlimited
  if (!state.unlimitedSticks) {
    score += bot.wallsLeft * 1.4;
  }

  return score;
}

/**
 * Master 1-ply opponent reply penalty: checks if the next active opponent has a devastating
 * immediate win or rapid dash after our candidate action.
 */
function evaluateMasterAfterOpponentReply(nextState: MatchState, botId: string): number {
  const baseEval = evaluatePositionForBot(nextState, botId);
  const nextBot = nextState.players.find((p) => p.id === botId);
  if (!nextBot || nextState.winnerId === botId || nextBot.finished) {
    return baseEval;
  }

  const nextActor = getCurrentPlayer(nextState);
  if (!nextActor || nextActor.id === botId || nextActor.finished) {
    return baseEval;
  }

  // Check opponent's strongest immediate pawn moves (fast 1-ply tactical lookahead)
  const oppMoves = getValidPawnMoves(nextState, nextActor.id);
  let worstScoreForBot = baseEval;

  for (const oppMove of oppMoves) {
    const afterOpp = applyGameAction(nextState, {
      type: 'move',
      playerId: nextActor.id,
      to: oppMove,
    });
    if (!afterOpp) continue;
    const oppAfter = afterOpp.players.find((p) => p.id === nextActor.id);
    if (afterOpp.winnerId === nextActor.id || oppAfter?.finished) {
      // Opponent finishes immediately! Massive penalty unless we have no choice
      return -8000;
    }
    const evalAfter = evaluatePositionForBot(afterOpp, botId);
    if (evalAfter < worstScoreForBot) {
      worstScoreForBot = evalAfter;
    }
  }

  return worstScoreForBot * 0.7 + baseEval * 0.3;
}

/**
 * Generates high-value candidate wall coordinates around opponents, active pawns, and center.
 */
function collectCandidateWallSlots(
  state: MatchState,
  bot: PlayerState,
  opponents: PlayerState[],
  radius: number
): Array<{ r: number; c: number; orientation: Orientation }> {
  const maxIdx = state.boardSize - 2;
  const seen = new Set<string>();
  const slots: Array<{ r: number; c: number; orientation: Orientation }> = [];
  const center = getCenterCoord(state.boardSize);

  const anchors = [
    ...opponents.map((o) => o.pos),
    center,
    bot.pos,
  ];

  // Also include immediate squares ahead of leading opponents
  const orientations: Orientation[] = ['H', 'V'];

  for (const anchor of anchors) {
    const minR = Math.max(0, anchor.r - radius);
    const maxR = Math.min(maxIdx, anchor.r + radius);
    const minC = Math.max(0, anchor.c - radius);
    const maxC = Math.min(maxIdx, anchor.c + radius);

    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        for (const orientation of orientations) {
          const key = `${orientation}-${r}-${c}`;
          if (seen.has(key)) continue;
          seen.add(key);
          slots.push({ r, c, orientation });
        }
      }
    }
  }

  return slots;
}

/**
 * Selects a legal move or blocking wall for the active bot player based on difficulty:
 * - 'easy': Friendly newcomer bot — occasional suboptimal moves, rare blocking sticks.
 * - 'smart': Balanced tactical bot — shortest-path racing + targeted blocking sticks.
 * - 'master': High-skill lookahead bot — 1-ply opponent reply evaluation + aggressive corridor control.
 */
export function chooseBotAction(
  state: MatchState,
  difficulty: BotDifficulty = 'smart',
  rng: () => number = Math.random
): GameAction | null {
  if (state.winnerId !== null) return null;
  const bot = getCurrentPlayer(state);
  const validMoves = getValidPawnMoves(state, bot.id);
  if (validMoves.length === 0) return null;

  // 1. Always take an immediate finishing / winning move at every difficulty
  for (const move of validMoves) {
    const next = applyGameAction(state, { type: 'move', playerId: bot.id, to: move });
    const nextBot = next?.players.find((p) => p.id === bot.id);
    if (next && (next.winnerId === bot.id || nextBot?.finished)) {
      return { type: 'move', playerId: bot.id, to: move };
    }
  }

  // 2. Always claim an unclaimed Center Crown when stepping right onto it (never ignore it)
  if (state.crownPos !== null && state.crownHolderId === null) {
    for (const move of validMoves) {
      if (isCenterCrownCoord(move, state.boardSize)) {
        return { type: 'move', playerId: bot.id, to: move };
      }
    }
  }

  const myCurrentDist = evaluateDistanceToGoal(state, bot);
  const myCurrentVisits = countBotVisitsToCoord(state, bot.id, bot.pos.r, bot.pos.c);
  const opponents = state.players.filter((p) => p.id !== bot.id && !p.finished);
  const leadingOpponent = getLeadingOpponent(state, bot.id);
  const oppCurrentDist = leadingOpponent ? evaluateDistanceToGoal(state, leadingOpponent) : 99;
  const center = getCenterCoord(state.boardSize);
  const hasSticks = state.unlimitedSticks || bot.wallsLeft > 0;

  // ---------------------------------------------------------------------------
  // EASY BOT: Casual pace, occasional detour moves, rarely places blocking walls
  // ---------------------------------------------------------------------------
  if (difficulty === 'easy') {
    const scoredMoves = validMoves
      .map((move) => {
        const next = applyGameAction(state, { type: 'move', playerId: bot.id, to: move });
        if (!next) return { move, score: -9999, special: false };
        const updatedBot = next.players.find((p) => p.id === bot.id)!;
        const nextDist = evaluateDistanceToGoal(next, updatedBot);
        let score = (myCurrentDist - nextDist) * 10 - nextDist * 1.5;
        const special = !!(next.lastAction?.claimedCrown || next.lastAction?.stoleCrown);
        if (special) score += 60;
        score -= getRepetitionPenalty(state, next, state.currentTurnIndex);
        return { move, score, special };
      })
      .sort((a, b) => b.score - a.score);

    // Easy bot only occasionally places a simple blocking wall when opponent is 1-2 steps away
    if (hasSticks && leadingOpponent && oppCurrentDist <= 2 && rng() < 0.28) {
      const slots = collectCandidateWallSlots(state, bot, [leadingOpponent], 1);
      for (const slot of slots) {
        const check = validateWallPlacement(state, bot.id, slot);
        if (!check.valid) continue;
        const next = applyGameAction(state, { type: 'wall', playerId: bot.id, wall: slot });
        if (!next) continue;
        const newOppDist = evaluateDistanceToGoal(
          next,
          next.players.find((p) => p.id === leadingOpponent.id)!
        );
        if (newOppDist - oppCurrentDist >= 2) {
          return { type: 'wall', playerId: bot.id, wall: slot };
        }
      }
    }

    // Never pass up an immediate Crown claim/steal or choose a repeating loop square
    if (
      !scoredMoves[0]?.special &&
      scoredMoves.length > 1 &&
      scoredMoves[1].score >= scoredMoves[0].score - 12 &&
      scoredMoves[1].score > -300 &&
      rng() < 0.35
    ) {
      return { type: 'move', playerId: bot.id, to: scoredMoves[1].move };
    }
    return { type: 'move', playerId: bot.id, to: scoredMoves[0].move };
  }

  // ---------------------------------------------------------------------------
  // MASTER BOT: 1-ply lookahead over all legal moves + strategic wall search
  // ---------------------------------------------------------------------------
  if (difficulty === 'master') {
    let bestAction: GameAction = { type: 'move', playerId: bot.id, to: validMoves[0] };
    let bestScore = -Infinity;

    // Evaluate all legal pawn moves with opponent reply lookahead
    for (const move of validMoves) {
      const next = applyGameAction(state, { type: 'move', playerId: bot.id, to: move });
      if (!next) continue;
      const updatedBot = next.players.find((p) => p.id === bot.id)!;
      const nextDist = evaluateDistanceToGoal(next, updatedBot);
      let score = evaluateMasterAfterOpponentReply(next, bot.id);
      if (nextDist < myCurrentDist) {
        score += 4;
      }
      if (next.lastAction?.claimedCrown || next.lastAction?.stoleCrown) {
        score += 95;
      }
      score -= getRepetitionPenalty(state, next, state.currentTurnIndex);
      if (score > bestScore) {
        bestScore = score;
        bestAction = { type: 'move', playerId: bot.id, to: move };
      }
    }

    // Evaluate strategic wall placements (avoid spamming walls if stuck in a loop or with unlimited sticks)
    const shouldSearchWalls =
      hasSticks &&
      leadingOpponent &&
      myCurrentVisits < 3 &&
      (oppCurrentDist <= myCurrentDist + 2 || oppCurrentDist <= 4 || (state.unlimitedSticks && oppCurrentDist <= 3));

    if (shouldSearchWalls) {
      const candidateSlots = collectCandidateWallSlots(state, bot, opponents, 2);
      for (const slot of candidateSlots) {
        const check = validateWallPlacement(state, bot.id, slot);
        if (!check.valid) continue;

        const next = applyGameAction(state, {
          type: 'wall',
          playerId: bot.id,
          wall: slot,
        });
        if (!next) continue;

        const nextBot = next.players.find((p) => p.id === bot.id)!;
        const nextOpp = next.players.find((p) => p.id === leadingOpponent.id)!;
        const oppDelay = evaluateDistanceToGoal(next, nextOpp) - oppCurrentDist;
        const selfDelay = evaluateDistanceToGoal(next, nextBot) - myCurrentDist;

        // Fast prune walls that don't delay the leader enough
        if (oppDelay < 1 || (oppDelay < 2 && oppCurrentDist > 2)) continue;
        if (selfDelay > oppDelay) continue;
        if (state.unlimitedSticks && oppCurrentDist > 2 && oppDelay < 3) continue;

        let wallScore = evaluateMasterAfterOpponentReply(next, bot.id);
        wallScore += (oppDelay - selfDelay) * 4.5;
        if (oppCurrentDist <= 2 && oppDelay >= 2) {
          wallScore += 22;
        }
        if (state.unlimitedSticks) {
          wallScore -= 8;
        }

        if (wallScore > bestScore) {
          bestScore = wallScore;
          bestAction = { type: 'wall', playerId: bot.id, wall: slot };
        }
      }
    }

    return bestAction;
  }

  // ---------------------------------------------------------------------------
  // SMART BOT: Balanced tactical heuristic (default)
  // ---------------------------------------------------------------------------
  let bestMove = validMoves[0];
  let bestMoveScore = -Infinity;

  for (const move of validMoves) {
    const next = applyGameAction(state, { type: 'move', playerId: bot.id, to: move });
    if (!next) continue;
    const updatedBot = next.players.find((p) => p.id === bot.id)!;
    const nextDist = evaluateDistanceToGoal(next, updatedBot);

    let score = (myCurrentDist - nextDist) * 14 - nextDist * 2;
    if (next.lastAction?.claimedCrown || next.lastAction?.stoleCrown) {
      score += 65;
    }
    const centerBias = Math.abs(move.r - center.r) + Math.abs(move.c - center.c);
    score -= centerBias * 0.15;
    score -= getRepetitionPenalty(state, next, state.currentTurnIndex);

    if (score > bestMoveScore) {
      bestMoveScore = score;
      bestMove = move;
    }
  }

  const shouldConsiderWall =
    hasSticks &&
    leadingOpponent &&
    myCurrentVisits < 3 &&
    (oppCurrentDist <= myCurrentDist + 1 || oppCurrentDist <= 4);

  if (shouldConsiderWall) {
    let bestWallAction: GameAction | null = null;
    let bestWallGain = 0;

    const minR = Math.max(0, Math.min(leadingOpponent.pos.r, center.r) - 2);
    const maxR = Math.min(state.boardSize - 2, Math.max(leadingOpponent.pos.r, center.r) + 2);
    const minC = Math.max(0, Math.min(leadingOpponent.pos.c, center.c) - 2);
    const maxC = Math.min(state.boardSize - 2, Math.max(leadingOpponent.pos.c, center.c) + 2);

    const orientations: Orientation[] = ['H', 'V'];

    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        for (const orientation of orientations) {
          const check = validateWallPlacement(state, bot.id, { r, c, orientation });
          if (!check.valid) continue;

          const next = applyGameAction(state, {
            type: 'wall',
            playerId: bot.id,
            wall: { r, c, orientation },
          });
          if (!next) continue;

          const nextBot = next.players.find((p) => p.id === bot.id)!;
          const nextOpp = next.players.find((p) => p.id === leadingOpponent.id)!;

          const newMyDist = evaluateDistanceToGoal(next, nextBot);
          const newOppDist = evaluateDistanceToGoal(next, nextOpp);

          const oppDelay = newOppDist - oppCurrentDist;
          const selfDelay = newMyDist - myCurrentDist;

          const netGain = oppDelay * 1.4 - selfDelay * 1.8;
          if (oppDelay >= 2 && netGain > bestWallGain) {
            bestWallGain = netGain;
            bestWallAction = {
              type: 'wall',
              playerId: bot.id,
              wall: { r, c, orientation },
            };
          }
        }
      }
    }

    const wallThreshold = state.unlimitedSticks ? 3.4 : 2.2;
    if (bestWallAction && (oppCurrentDist <= 2 || bestWallGain >= wallThreshold)) {
      return bestWallAction;
    }
  }

  return { type: 'move', playerId: bot.id, to: bestMove };
}
