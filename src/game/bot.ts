import {
  applyGameAction,
  coordsEqual,
  getBoardDimensions,
  getCenterCoord,
  getCurrentPlayer,
  getMatchPositionKey,
  getPlayerObjectiveDistance,
  getShortestPathDistance,
  getValidPawnMoves,
  isBlockedByWall,
  isCenterCrownCoord,
  isOnTopFinishEdge,
  isPlayerEscapeGoalCell,
  isPlayerGoalCell,
  validateWallPlacement,
} from './engine';
import {
  BotDifficulty,
  Coord,
  GameAction,
  MatchState,
  Orientation,
  PlayerSide,
  PlayerState,
} from './types';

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
  const dims = getBoardDimensions(state);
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
        dims,
        state.walls
      );
      const holderToOppEdge = getShortestPathDistance(
        holder.pos,
        (c) => isPlayerEscapeGoalCell(player.id, c, dims, state.spawnMode ?? 'edges'),
        dims,
        state.walls
      );
      return toHolder + holderToOppEdge;
    }
  }
  return getPlayerObjectiveDistance(
    player,
    state.goalMode,
    dims,
    state.walls,
    state.crownHolderId,
    state.spawnMode ?? 'edges'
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

function getEffectiveGoalPredicate(
  state: MatchState,
  player: PlayerState
): (c: Coord) => boolean {
  const dims = getBoardDimensions(state);
  const spawnMode = state.spawnMode ?? 'edges';
  if (state.goalMode === 'bottom_to_top') {
    return (c) => isOnTopFinishEdge(c);
  }
  if (state.goalMode === 'crown') {
    return (c) => isCenterCrownCoord(c, dims);
  }
  if (state.goalMode === 'crown_then_opposite') {
    if (player.hasCrown) {
      return (c) => isPlayerEscapeGoalCell(player.id, c, dims, spawnMode);
    }
    if (state.crownHolderId === null) {
      return (c) => isCenterCrownCoord(c, dims);
    }
    const holder = state.players.find((p) => p.id === state.crownHolderId && !p.finished);
    if (holder) {
      return (c) => coordsEqual(c, holder.pos);
    }
    return (c) => isCenterCrownCoord(c, dims);
  }
  return (c) => isPlayerGoalCell(player.id, c, dims, state.goalMode, spawnMode);
}

/**
 * Reconstructs one shortest BFS path from `player.pos` to their active objective.
 */
function reconstructShortestPath(state: MatchState, player: PlayerState): Coord[] {
  const dims = getBoardDimensions(state);
  const { rows, cols } = dims;
  const isGoal = getEffectiveGoalPredicate(state, player);
  if (isGoal(player.pos)) return [player.pos];

  const total = rows * cols;
  const visited = new Uint8Array(total);
  const parent = new Int16Array(total).fill(-1);
  const queue = new Int16Array(total);

  let head = 0;
  let tail = 0;
  const startIdx = player.pos.r * cols + player.pos.c;
  visited[startIdx] = 1;
  queue[tail++] = startIdx;

  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  let goalIdx = -1;
  while (head < tail && goalIdx === -1) {
    const cur = queue[head++];
    const r = Math.floor(cur / cols);
    const c = cur % cols;

    for (let i = 0; i < 4; i++) {
      const nr = r + dirs[i][0];
      const nc = c + dirs[i][1];
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      const nIdx = nr * cols + nc;
      if (visited[nIdx]) continue;
      if (isBlockedByWall({ r, c }, { r: nr, c: nc }, state.walls)) continue;

      visited[nIdx] = 1;
      parent[nIdx] = cur;
      if (isGoal({ r: nr, c: nc })) {
        goalIdx = nIdx;
        break;
      }
      queue[tail++] = nIdx;
    }
  }

  if (goalIdx === -1) return [player.pos];

  const path: Coord[] = [];
  let cur = goalIdx;
  while (cur !== -1) {
    path.push({ r: Math.floor(cur / cols), c: cur % cols });
    cur = parent[cur];
  }
  path.reverse();
  return path;
}

/**
 * Marginal tactical value of remaining sticks:
 * Tuned strictly against 1-turn tempo (myDist weight = 22, minOppDist weight = 18):
 * - Abundant sticks (>=6): marginal cost ~11 pts -> plays +2 walls when useful, +3 always.
 * - Midgame (3-5): marginal cost ~15 pts -> saves sticks for +3+ walls or close threats.
 * - Last 1-2 sticks: marginal cost ~21 pts -> reserved for +3/+4 traps or emergency blocks.
 */
function computeStickReserveValue(wallsLeft: number, unlimited: boolean): number {
  if (unlimited || wallsLeft <= 0) return 0;
  let total = 0;
  for (let i = 1; i <= wallsLeft; i++) {
    if (i <= 2) total += 21;
    else if (i <= 5) total += 15;
    else total += 11;
  }
  return total;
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
  if (opponents.length === 0) return 5000 - myDist * 22;

  const oppDists: number[] = [];
  let stealDanger = 0;
  for (const opp of opponents) {
    const d = evaluateDistanceToGoal(state, opp);
    oppDists.push(d);
    if (bot.hasCrown && state.goalMode === 'crown_then_opposite') {
      const distToMe = Math.abs(opp.pos.r - bot.pos.r) + Math.abs(opp.pos.c - bot.pos.c);
      if (distToMe <= 1) stealDanger += 24;
    }
  }

  oppDists.sort((a, b) => a - b);
  const minOppDist = oppDists[0];
  const secondOppDist = oppDists[1] ?? minOppDist;
  const avgOppDist = oppDists.reduce((acc, v) => acc + v, 0) / oppDists.length;

  const dims = getBoardDimensions(state);
  const center = getCenterCoord(dims);
  const centerBias = Math.abs(bot.pos.r - center.r) + Math.abs(bot.pos.c - center.c);

  let openExits = 0;
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  for (let i = 0; i < 4; i++) {
    const nr = bot.pos.r + dirs[i][0];
    const nc = bot.pos.c + dirs[i][1];
    if (
      nr >= 0 &&
      nr < dims.rows &&
      nc >= 0 &&
      nc < dims.cols &&
      !isBlockedByWall(bot.pos, { r: nr, c: nc }, state.walls)
    ) {
      openExits++;
    }
  }

  let score =
    minOppDist * 18 +
    secondOppDist * 3.0 +
    avgOppDist * 2.0 -
    myDist * 22 -
    centerBias * 0.25 +
    Math.min(openExits, 3) * 1.2 -
    stealDanger;

  if (minOppDist <= 1) score -= 55;
  else if (minOppDist <= 2) score -= 22;

  if (bot.hasCrown) score += 95;
  if (state.crownHolderId && state.crownHolderId !== botId) score -= 50;

  if (!state.unlimitedSticks) {
    score += computeStickReserveValue(bot.wallsLeft, false);
    const maxOppWalls = Math.max(...opponents.map((o) => o.wallsLeft));
    score -= computeStickReserveValue(maxOppWalls, false) * 0.2;
  }

  return score;
}

/**
 * Checks worst-case damage if an opponent places a blocking wall directly across `bot`'s shortest path.
 */
function computeSelfWallVulnerability(state: MatchState, bot: PlayerState): number {
  const path = reconstructShortestPath(state, bot);
  if (path.length <= 1) return 0;
  const dims = getBoardDimensions(state);
  const maxWallR = dims.rows - 2;
  const maxWallC = dims.cols - 2;
  const myBaseDist = evaluateDistanceToGoal(state, bot);

  const tried = new Set<string>();
  let worstDelay = 0;
  const stepsToCheck = Math.min(path.length - 1, 4);

  for (let i = 0; i < stepsToCheck; i++) {
    const a = path[i];
    const b = path[i + 1];
    const slots: Array<{ r: number; c: number; orientation: Orientation }> = [];
    if (a.r !== b.r) {
      const wr = Math.min(a.r, b.r);
      slots.push({ r: wr, c: a.c, orientation: 'H' }, { r: wr, c: a.c - 1, orientation: 'H' });
    } else {
      const wc = Math.min(a.c, b.c);
      slots.push({ r: a.r, c: wc, orientation: 'V' }, { r: a.r - 1, c: wc, orientation: 'V' });
    }
    for (const s of slots) {
      if (s.r < 0 || s.r > maxWallR || s.c < 0 || s.c > maxWallC) continue;
      const key = `${s.orientation}-${s.r}-${s.c}`;
      if (tried.has(key)) continue;
      tried.add(key);
      if (!validateWallPlacement(state, bot.id, s).valid) continue;
      const nextWalls = [...state.walls, { ...s, owner: 'stone' as const }];
      const newDist = getPlayerObjectiveDistance(
        bot,
        state.goalMode,
        dims,
        nextWalls,
        state.crownHolderId,
        state.spawnMode ?? 'edges'
      );
      const delay = newDist - myBaseDist;
      if (delay > worstDelay) worstDelay = delay;
    }
  }

  return worstDelay;
}

/**
 * Master 1-ply opponent reply lookahead:
 * - Evaluates the next actor's best pawn move (detecting immediate wins, steals, AND 2-step jumps over us).
 * - When an opponent holds sticks and we are advancing closely, penalizes exposed single-wall traps.
 */
function evaluateMasterAfterOpponentReply(
  nextState: MatchState,
  botId: string,
  checkCounterTrap: boolean
): number {
  const baseEval = evaluatePositionForBot(nextState, botId);
  const nextBot = nextState.players.find((p) => p.id === botId);
  if (!nextBot || nextState.winnerId === botId || nextBot.finished) {
    return baseEval;
  }

  const nextActor = getCurrentPlayer(nextState);
  if (!nextActor || nextActor.id === botId || nextActor.finished) {
    return baseEval;
  }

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
      return -8000;
    }
    const evalAfter = evaluatePositionForBot(afterOpp, botId);
    if (evalAfter < worstScoreForBot) {
      worstScoreForBot = evalAfter;
    }
  }

  let combined = worstScoreForBot * 0.68 + baseEval * 0.32;

  if (checkCounterTrap && (nextState.unlimitedSticks || nextActor.wallsLeft > 0)) {
    const vuln = computeSelfWallVulnerability(nextState, nextBot);
    if (vuln >= 3) {
      combined -= (vuln - 1) * 3.8;
    }
  }

  return combined;
}

/**
 * Generates high-value candidate wall coordinates along opponents' actual shortest paths,
 * around active pawns, center sanctum, and extensions off existing structures.
 */
function collectCandidateWallSlots(
  state: MatchState,
  bot: PlayerState,
  opponents: PlayerState[],
  radius: number,
  includePathSearch = false
): Array<{ r: number; c: number; orientation: Orientation }> {
  const dims = getBoardDimensions(state);
  const maxWallR = dims.rows - 2;
  const maxWallC = dims.cols - 2;
  const seen = new Set<string>();
  const slots: Array<{ r: number; c: number; orientation: Orientation }> = [];
  const center = getCenterCoord(dims);

  const pushSlot = (r: number, c: number, orientation: Orientation) => {
    if (r < 0 || r > maxWallR || c < 0 || c > maxWallC) return;
    const key = `${orientation}-${r}-${c}`;
    if (seen.has(key)) return;
    seen.add(key);
    slots.push({ r, c, orientation });
  };

  // 1. Cut directly across opponents' shortest paths (finds high-impact +3/+4/+6 corridor blocks anywhere!)
  if (includePathSearch) {
    for (const opp of opponents) {
      const path = reconstructShortestPath(state, opp);
      const limit = Math.min(path.length - 1, 14);
      for (let i = 0; i < limit; i++) {
        const a = path[i];
        const b = path[i + 1];
        if (a.r !== b.r) {
          const wr = Math.min(a.r, b.r);
          pushSlot(wr, a.c, 'H');
          pushSlot(wr, a.c - 1, 'H');
          // Nearby perpendicular hooks that seal the detour
          pushSlot(wr, a.c + 1, 'V');
          pushSlot(wr, a.c - 1, 'V');
          pushSlot(wr + 1, a.c + 1, 'V');
          pushSlot(wr + 1, a.c - 1, 'V');
        } else {
          const wc = Math.min(a.c, b.c);
          pushSlot(a.r, wc, 'V');
          pushSlot(a.r - 1, wc, 'V');
          pushSlot(a.r + 1, wc, 'H');
          pushSlot(a.r - 1, wc, 'H');
          pushSlot(a.r + 1, wc + 1, 'H');
          pushSlot(a.r - 1, wc + 1, 'H');
        }
      }
    }
  }

  const anchors = [...opponents.map((o) => o.pos), center, bot.pos];
  const orientations: Orientation[] = ['H', 'V'];

  for (const anchor of anchors) {
    const minR = Math.max(0, anchor.r - radius);
    const maxR = Math.min(maxWallR, anchor.r + radius);
    const minC = Math.max(0, anchor.c - radius);
    const maxC = Math.min(maxWallC, anchor.c + radius);

    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        for (const orientation of orientations) {
          pushSlot(r, c, orientation);
        }
      }
    }
  }

  // Include direct extension/L-hook slots adjacent to existing walls so Master chains barriers
  if (includePathSearch) {
    for (const w of state.walls) {
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          if (Math.abs(dr) + Math.abs(dc) > 3) continue;
          pushSlot(w.r + dr, w.c + dc, 'H');
          pushSlot(w.r + dr, w.c + dc, 'V');
        }
      }
    }
  }

  return slots;
}

function wallConnectsToStructure(
  state: MatchState,
  slot: { r: number; c: number; orientation: Orientation },
  dims: { rows: number; cols: number }
): boolean {
  if (slot.orientation === 'H' && (slot.c === 0 || slot.c === dims.cols - 2)) return true;
  if (slot.orientation === 'V' && (slot.r === 0 || slot.r === dims.rows - 2)) return true;

  for (const w of state.walls) {
    const dr = Math.abs(w.r - slot.r);
    const dc = Math.abs(w.c - slot.c);
    if (dr <= 2 && dc <= 2 && dr + dc <= 3) {
      return true;
    }
  }
  return false;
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
  const dims = getBoardDimensions(state);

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
      if (isCenterCrownCoord(move, dims)) {
        return { type: 'move', playerId: bot.id, to: move };
      }
    }
  }

  const myCurrentDist = evaluateDistanceToGoal(state, bot);
  const myCurrentVisits = countBotVisitsToCoord(state, bot.id, bot.pos.r, bot.pos.c);
  const opponents = state.players.filter((p) => p.id !== bot.id && !p.finished);
  const leadingOpponent = getLeadingOpponent(state, bot.id);
  const oppCurrentDist = leadingOpponent ? evaluateDistanceToGoal(state, leadingOpponent) : 99;
  const center = getCenterCoord(dims);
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
  // MASTER BOT: Pro shortest-path chokepoint search + counter-trap lookahead
  // ---------------------------------------------------------------------------
  if (difficulty === 'master') {
    let bestAction: GameAction = { type: 'move', playerId: bot.id, to: validMoves[0] };
    let bestScore = -Infinity;

    // Evaluate all legal pawn moves with 1-ply opponent reply & counter-wall trap check
    for (const move of validMoves) {
      const next = applyGameAction(state, { type: 'move', playerId: bot.id, to: move });
      if (!next) continue;
      const updatedBot = next.players.find((p) => p.id === bot.id)!;
      const nextDist = evaluateDistanceToGoal(next, updatedBot);
      let score = evaluateMasterAfterOpponentReply(next, bot.id, true);
      if (nextDist < myCurrentDist) {
        score += (myCurrentDist - nextDist) * 3.5;
      }
      if (next.lastAction?.claimedCrown || next.lastAction?.stoleCrown) {
        score += 110;
      }
      score -= getRepetitionPenalty(state, next, state.currentTurnIndex);
      if (score > bestScore) {
        bestScore = score;
        bestAction = { type: 'move', playerId: bot.id, to: move };
      }
    }

    const oppDistBefore = new Map<PlayerSide, number>();
    for (const opp of opponents) {
      oppDistBefore.set(opp.id, evaluateDistanceToGoal(state, opp));
    }

    const oppUrgentThreat = oppCurrentDist <= 2 && myCurrentDist >= oppCurrentDist;
    const isEndgameSprint =
      !oppUrgentThreat && myCurrentDist <= 2 && oppCurrentDist >= myCurrentDist + 2;

    const shouldSearchWalls =
      hasSticks &&
      leadingOpponent !== undefined &&
      myCurrentVisits < 3 &&
      !isEndgameSprint;

    if (shouldSearchWalls && leadingOpponent) {
      const candidateSlots = collectCandidateWallSlots(state, bot, opponents, 2, true);
      const rankedWallCandidates: Array<{
        slot: { r: number; c: number; orientation: Orientation };
        next: MatchState;
        preScore: number;
        oppDelay: number;
        totalOppDelay: number;
        selfDelay: number;
        connects: boolean;
      }> = [];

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
        const nextLeadOpp = next.players.find((p) => p.id === leadingOpponent.id)!;
        const oppDelay = evaluateDistanceToGoal(next, nextLeadOpp) - oppCurrentDist;
        const selfDelay = evaluateDistanceToGoal(next, nextBot) - myCurrentDist;

        let totalOppDelay = 0;
        let maxAnyOppDelay = oppDelay;
        for (const opp of opponents) {
          const afterOpp = next.players.find((p) => p.id === opp.id)!;
          const d = evaluateDistanceToGoal(next, afterOpp) - (oppDistBefore.get(opp.id) ?? 0);
          totalOppDelay += d;
          if (d > maxAnyOppDelay) maxAnyOppDelay = d;
        }

        const netTempoGain = oppDelay - selfDelay;
        const connects = wallConnectsToStructure(state, slot, dims);

        // Unlimited sticks anti-spam: only spend turn on strong >=3 tempo or urgent endgame blocks
        if (state.unlimitedSticks) {
          if (oppCurrentDist > 2 && netTempoGain < 3) continue;
          if (oppCurrentDist <= 2 && oppDelay < 2 && !(oppCurrentDist === 1 && oppDelay >= 1)) {
            continue;
          }
        } else {
          // Never hurt ourselves as much or more than the opponent
          if (selfDelay > 0 && netTempoGain <= 1 && !oppUrgentThreat) continue;
          if (maxAnyOppDelay <= 0) continue;

          // Opening/midfield discipline: when opponent is still >4 steps away, advance instead
          // of spending a stick on a modest +2 unless it chains >=3 net tempo or >=4 total delay
          if (oppCurrentDist > 4 && netTempoGain < 3 && totalOppDelay < 4) {
            continue;
          }

          // Close-range defense (<=4 steps): avoid weak +1 delays unless stopping an imminent win
          if (oppDelay < 2 && !oppUrgentThreat && totalOppDelay < 3) {
            continue;
          }
          // When nearly out of sticks (<=2), demand >=2 net tempo unless urgent defense
          if (bot.wallsLeft <= 2 && oppCurrentDist > 2 && netTempoGain < 2) {
            continue;
          }
        }

        const preScore =
          netTempoGain * 14 +
          totalOppDelay * 4 +
          (connects && selfDelay <= 0 ? 5 : 0) +
          (oppUrgentThreat && oppDelay >= 2 ? 45 : 0) +
          (oppCurrentDist === 1 && oppDelay >= 1 ? 55 : 0);

        rankedWallCandidates.push({
          slot,
          next,
          preScore,
          oppDelay,
          totalOppDelay,
          selfDelay,
          connects,
        });
      }

      rankedWallCandidates.sort((a, b) => b.preScore - a.preScore);
      const topCandidates = rankedWallCandidates.slice(0, 10);

      for (const item of topCandidates) {
        let wallScore = evaluateMasterAfterOpponentReply(item.next, bot.id, false);
        if (item.connects && item.oppDelay >= 3 && item.selfDelay <= 0) {
          wallScore += 3.5;
        }
        // Decisive defense when opponent is knocking on the finish door (<= 3 steps)
        if (oppCurrentDist <= 3 && item.oppDelay >= 2 && myCurrentDist >= oppCurrentDist) {
          wallScore += 14 + (4 - oppCurrentDist) * 6;
        }
        if (oppCurrentDist === 1 && item.oppDelay >= 1 && myCurrentDist > 1) {
          wallScore += 45;
        }
        if (state.unlimitedSticks) {
          wallScore -= 14;
        }

        if (wallScore > bestScore) {
          bestScore = wallScore;
          bestAction = { type: 'wall', playerId: bot.id, wall: item.slot };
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
    const maxR = Math.min(dims.rows - 2, Math.max(leadingOpponent.pos.r, center.r) + 2);
    const minC = Math.max(0, Math.min(leadingOpponent.pos.c, center.c) - 2);
    const maxC = Math.min(dims.cols - 2, Math.max(leadingOpponent.pos.c, center.c) + 2);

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
