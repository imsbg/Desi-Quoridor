import { isCustomSelectionId } from './customBoards';
import { getLevelById } from './levels';
import {
  Coord,
  CustomBoardConfig,
  GameAction,
  GoalMode,
  MatchState,
  Orientation,
  PLAYER_PALETTES,
  PlayerCount,
  PlayerSide,
  PlayerState,
  SeatSetup,
  StartingSideSetting,
  StickLimitSetting,
  Wall,
} from './types';

export const UNLIMITED_STICKS_VALUE = 999;

export function getActiveSides(playerCount: PlayerCount): PlayerSide[] {
  if (playerCount === 2) return ['south', 'north'];
  if (playerCount === 3) return ['south', 'west', 'north'];
  return ['south', 'west', 'north', 'east'];
}

export function getStartCoord(side: PlayerSide, boardSize: number): Coord {
  if (boardSize % 2 === 0) {
    // Strictly C4 rotationally symmetric spawns on even-sized boards (e.g. 10x10):
    // (9,5) -> (5,0) -> (0,4) -> (4,9) under 90-degree clockwise rotation
    const hi = boardSize / 2;
    const lo = hi - 1;
    switch (side) {
      case 'south':
        return { r: boardSize - 1, c: hi };
      case 'west':
        return { r: hi, c: 0 };
      case 'north':
        return { r: 0, c: lo };
      case 'east':
        return { r: lo, c: boardSize - 1 };
    }
  }
  const mid = Math.floor(boardSize / 2);
  switch (side) {
    case 'south':
      return { r: boardSize - 1, c: mid };
    case 'north':
      return { r: 0, c: mid };
    case 'west':
      return { r: mid, c: 0 };
    case 'east':
      return { r: mid, c: boardSize - 1 };
  }
}

/**
 * Returns all Center Crown sanctum coordinates:
 * - Single center square on odd boards (7x7, 9x9)
 * - Symmetric 2x2 central sanctum on even boards (10x10)
 */
export function getCenterCoords(boardSize: number): Coord[] {
  if (boardSize % 2 === 0) {
    const hi = boardSize / 2;
    const lo = hi - 1;
    return [
      { r: lo, c: lo },
      { r: lo, c: hi },
      { r: hi, c: lo },
      { r: hi, c: hi },
    ];
  }
  const mid = Math.floor(boardSize / 2);
  return [{ r: mid, c: mid }];
}

export function getCenterCoord(boardSize: number): Coord {
  if (boardSize % 2 === 0) {
    const lo = boardSize / 2 - 1;
    return { r: lo, c: lo };
  }
  const mid = Math.floor(boardSize / 2);
  return { r: mid, c: mid };
}

export function isCenterCrownCoord(pos: Coord, boardSize: number): boolean {
  if (boardSize % 2 === 0) {
    const hi = boardSize / 2;
    const lo = hi - 1;
    return pos.r >= lo && pos.r <= hi && pos.c >= lo && pos.c <= hi;
  }
  const mid = Math.floor(boardSize / 2);
  return pos.r === mid && pos.c === mid;
}

export function isOnOppositeEdge(side: PlayerSide, pos: Coord, boardSize: number): boolean {
  switch (side) {
    case 'south':
      return pos.r === 0;
    case 'north':
      return pos.r === boardSize - 1;
    case 'west':
      return pos.c === boardSize - 1;
    case 'east':
      return pos.c === 0;
  }
}

export function coordsEqual(a: Coord, b: Coord): boolean {
  return a.r === b.r && a.c === b.c;
}

/**
 * Computes the tile background color or 2-color diagonal split gradient for corner goal intersections.
 */
export function getTileGoalVisual(
  r: number,
  c: number,
  boardSize: number,
  goalMode: GoalMode,
  activeSidesSet: Set<PlayerSide>
): { background: string; isGoalEdge: boolean; isCenterSanctum: boolean } {
  const isCenter = isCenterCrownCoord({ r, c }, boardSize);
  if ((goalMode === 'crown' || goalMode === 'crown_then_opposite') && isCenter) {
    return { background: '#f6e4b4', isGoalEdge: true, isCenterSanctum: true };
  }

  if (goalMode === 'opposite' || goalMode === 'crown_then_opposite') {
    const topBlue = r === 0 && activeSidesSet.has('south');
    const bottomRed = r === boardSize - 1 && activeSidesSet.has('north');
    const rightGreen = c === boardSize - 1 && activeSidesSet.has('west');
    const leftOrange = c === 0 && activeSidesSet.has('east');

    if (topBlue && leftOrange) {
      return {
        background: `linear-gradient(45deg, ${PLAYER_PALETTES.east.goalBg} 0% 50%, ${PLAYER_PALETTES.south.goalBg} 50% 100%)`,
        isGoalEdge: true,
        isCenterSanctum: false,
      };
    }
    if (topBlue && rightGreen) {
      return {
        background: `linear-gradient(135deg, ${PLAYER_PALETTES.south.goalBg} 0% 50%, ${PLAYER_PALETTES.west.goalBg} 50% 100%)`,
        isGoalEdge: true,
        isCenterSanctum: false,
      };
    }
    if (bottomRed && leftOrange) {
      return {
        background: `linear-gradient(135deg, ${PLAYER_PALETTES.east.goalBg} 0% 50%, ${PLAYER_PALETTES.north.goalBg} 50% 100%)`,
        isGoalEdge: true,
        isCenterSanctum: false,
      };
    }
    if (bottomRed && rightGreen) {
      return {
        background: `linear-gradient(45deg, ${PLAYER_PALETTES.north.goalBg} 0% 50%, ${PLAYER_PALETTES.west.goalBg} 50% 100%)`,
        isGoalEdge: true,
        isCenterSanctum: false,
      };
    }

    if (topBlue) return { background: PLAYER_PALETTES.south.goalBg, isGoalEdge: true, isCenterSanctum: false };
    if (bottomRed) return { background: PLAYER_PALETTES.north.goalBg, isGoalEdge: true, isCenterSanctum: false };
    if (rightGreen) return { background: PLAYER_PALETTES.west.goalBg, isGoalEdge: true, isCenterSanctum: false };
    if (leftOrange) return { background: PLAYER_PALETTES.east.goalBg, isGoalEdge: true, isCenterSanctum: false };
  }

  return { background: '#faf6ef', isGoalEdge: false, isCenterSanctum: false };
}

export function getDefaultWallsForBoard(
  boardSize: number,
  playerCount: PlayerCount
): number {
  if (boardSize <= 7) {
    return playerCount === 2 ? 6 : playerCount === 3 ? 4 : 3;
  }
  if (boardSize >= 10) {
    return playerCount === 2 ? 10 : playerCount === 3 ? 7 : 6;
  }
  return playerCount === 2 ? 8 : playerCount === 3 ? 6 : 5;
}

export function resolveStartingTurnSide(
  sides: PlayerSide[],
  setting: StartingSideSetting = 'south',
  rng: () => number = Math.random
): PlayerSide {
  if (setting === 'random') {
    const idx = Math.floor(rng() * sides.length) % sides.length;
    return sides[idx];
  }
  if (sides.includes(setting)) {
    return setting;
  }
  return sides[0];
}

export function createMatchState(
  levelId: string,
  playerCount: PlayerCount,
  seatOverrides?: Partial<Record<PlayerSide, Partial<SeatSetup>>>,
  stickLimit: StickLimitSetting = 'default',
  customBoard?: CustomBoardConfig | null,
  startingSide: StartingSideSetting = 'south',
  rng: () => number = Math.random
): MatchState {
  const isCustom = isCustomSelectionId(levelId) && !!customBoard;
  const level = getLevelById(levelId);
  const boardSize = isCustom ? customBoard.boardSize : level.boardSize;
  const goalMode = isCustom ? customBoard.goalMode : level.goalMode;
  const presetWalls = isCustom ? customBoard.presetWalls : level.presetWalls;

  const sides = getActiveSides(playerCount);
  const defaultBudget = isCustom
    ? getDefaultWallsForBoard(boardSize, playerCount)
    : level.wallsPerPlayer[playerCount];

  const unlimitedSticks = stickLimit === 'unlimited';
  const wallBudget = unlimitedSticks
    ? UNLIMITED_STICKS_VALUE
    : typeof stickLimit === 'number'
    ? Math.max(0, Math.floor(stickLimit))
    : defaultBudget;

  const players: PlayerState[] = sides.map((side, idx) => {
    const palette = PLAYER_PALETTES[side];
    const override = seatOverrides?.[side];
    const defaultControl = idx === 0 ? 'human' : 'bot';
    return {
      id: side,
      name: override?.name?.trim() || palette.defaultName,
      color: palette.fill,
      darkColor: palette.dark,
      goalTint: palette.goalBg,
      pos: getStartCoord(side, boardSize),
      wallsLeft: wallBudget,
      control: override?.control ?? defaultControl,
      hasCrown: false,
      movesMade: 0,
      finished: false,
      finishRank: null,
    };
  });

  const resolvedStartSide = resolveStartingTurnSide(sides, startingSide, rng);
  const startingTurnIndex = Math.max(0, sides.indexOf(resolvedStartSide));
  const hasCrown = goalMode === 'crown' || goalMode === 'crown_then_opposite';
  const initialPosHistory: Partial<Record<PlayerSide, Coord[]>> = {};
  for (const p of players) {
    initialPosHistory[p.id] = [{ ...p.pos }];
  }

  return {
    levelId: isCustom ? levelId : level.id,
    customBoardId: isCustom ? customBoard.id ?? null : null,
    customBoardName: isCustom ? customBoard.name.trim() || 'Custom Arena' : null,
    boardSize,
    goalMode,
    players,
    walls: presetWalls.map((w) => ({ ...w })),
    currentTurnIndex: startingTurnIndex,
    startingSide: resolvedStartSide,
    turnCount: 0,
    stickLimit,
    unlimitedSticks,
    crownPos: hasCrown ? getCenterCoord(boardSize) : null,
    crownHolderId: null,
    rankings: [],
    winnerId: null,
    winReason: null,
    lastAction: null,
    startedAt: Date.now(),
    recentStateKeys: [],
    playerPosHistory: initialPosHistory,
  };
}

export function getMatchPositionKey(state: MatchState): string {
  const activeKey = state.players
    .map((p) => (p.finished ? 'F' : `${p.pos.r},${p.pos.c}`))
    .join(';');
  return `${state.crownHolderId ?? '-'}|${state.currentTurnIndex}|${activeKey}`;
}

/**
 * Returns true if movement directly between two orthogonally adjacent cells is blocked by any wall.
 */
export function isBlockedByWall(from: Coord, to: Coord, walls: Wall[]): boolean {
  const dr = to.r - from.r;
  const dc = to.c - from.c;
  if (Math.abs(dr) + Math.abs(dc) !== 1) return true;

  if (dr === 1) {
    return walls.some(
      (w) => w.orientation === 'H' && w.r === from.r && (w.c === from.c || w.c === from.c - 1)
    );
  }
  if (dr === -1) {
    return walls.some(
      (w) => w.orientation === 'H' && w.r === to.r && (w.c === from.c || w.c === from.c - 1)
    );
  }
  if (dc === 1) {
    return walls.some(
      (w) => w.orientation === 'V' && w.c === from.c && (w.r === from.r || w.r === from.r - 1)
    );
  }
  return walls.some(
    (w) => w.orientation === 'V' && w.c === to.c && (w.r === from.r || w.r === from.r - 1)
  );
}

export function inBounds(pos: Coord, boardSize: number): boolean {
  return pos.r >= 0 && pos.r < boardSize && pos.c >= 0 && pos.c < boardSize;
}

/**
 * Returns all legal destination coordinates for a given active player on the current board,
 * following official Quoridor 2P/3P/4P movement, straight jump, and diagonal jump rules.
 * Finished players no longer occupy squares so remaining players continue cleanly.
 */
export function getValidPawnMoves(state: MatchState, playerId: PlayerSide): Coord[] {
  const player = state.players.find((p) => p.id === playerId);
  if (!player || player.finished) return [];

  const occupied = new Set(
    state.players
      .filter((p) => p.id !== playerId && !p.finished)
      .map((p) => `${p.pos.r},${p.pos.c}`)
  );

  const isOccupied = (c: Coord) => occupied.has(`${c.r},${c.c}`);
  const moves: Coord[] = [];
  const added = new Set<string>();

  const pushUnique = (c: Coord) => {
    const key = `${c.r},${c.c}`;
    if (!added.has(key)) {
      added.add(key);
      moves.push(c);
    }
  };

  const dirs: Coord[] = [
    { r: -1, c: 0 },
    { r: 1, c: 0 },
    { r: 0, c: -1 },
    { r: 0, c: 1 },
  ];

  for (const d of dirs) {
    const next: Coord = { r: player.pos.r + d.r, c: player.pos.c + d.c };
    if (!inBounds(next, state.boardSize)) continue;
    if (isBlockedByWall(player.pos, next, state.walls)) continue;

    if (!isOccupied(next)) {
      pushUnique(next);
      continue;
    }

    const jump: Coord = { r: next.r + d.r, c: next.c + d.c };
    const canStraightJump =
      inBounds(jump, state.boardSize) &&
      !isBlockedByWall(next, jump, state.walls) &&
      !isOccupied(jump);

    if (canStraightJump) {
      pushUnique(jump);
    } else {
      const sides: Coord[] = [
        { r: next.r + d.c, c: next.c + d.r },
        { r: next.r - d.c, c: next.c - d.r },
      ];
      for (const s of sides) {
        if (
          inBounds(s, state.boardSize) &&
          !isBlockedByWall(next, s, state.walls) &&
          !isOccupied(s)
        ) {
          pushUnique(s);
        }
      }
    }
  }

  if (moves.length === 0) {
    // 3P/4P multi-pawn jam fallback: when normal + diagonal jumps are all blocked
    // by walls and multiple pawns clustered in tight corridors, allow hopping over
    // the contiguous wall-free pawn cluster to the nearest open squares.
    const visited = new Set<string>([`${player.pos.r},${player.pos.c}`]);
    const queue: Coord[] = [player.pos];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      for (const d of dirs) {
        const next: Coord = { r: cur.r + d.r, c: cur.c + d.c };
        if (!inBounds(next, state.boardSize)) continue;
        if (isBlockedByWall(cur, next, state.walls)) continue;
        const key = `${next.r},${next.c}`;
        if (visited.has(key)) continue;
        visited.add(key);
        if (isOccupied(next)) {
          queue.push(next);
        } else {
          pushUnique(next);
        }
      }
    }
  }

  return moves;
}

/**
 * Shortest step distance via BFS (ignoring pawns, respecting walls) from `start`
 * to any cell matching `isGoal`. Returns Infinity if unreachable.
 */
export function getShortestPathDistance(
  start: Coord,
  isGoal: (c: Coord) => boolean,
  boardSize: number,
  walls: Wall[]
): number {
  if (isGoal(start)) return 0;

  const visited = new Uint8Array(boardSize * boardSize);
  const queueR = new Int16Array(boardSize * boardSize);
  const queueC = new Int16Array(boardSize * boardSize);
  const queueD = new Int16Array(boardSize * boardSize);

  let head = 0;
  let tail = 0;

  visited[start.r * boardSize + start.c] = 1;
  queueR[tail] = start.r;
  queueC[tail] = start.c;
  queueD[tail] = 0;
  tail++;

  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  while (head < tail) {
    const r = queueR[head];
    const c = queueC[head];
    const d = queueD[head];
    head++;

    for (let i = 0; i < 4; i++) {
      const nr = r + dirs[i][0];
      const nc = c + dirs[i][1];
      if (nr < 0 || nr >= boardSize || nc < 0 || nc >= boardSize) continue;
      const idx = nr * boardSize + nc;
      if (visited[idx]) continue;
      if (isBlockedByWall({ r, c }, { r: nr, c: nc }, walls)) continue;

      if (isGoal({ r: nr, c: nc })) {
        return d + 1;
      }

      visited[idx] = 1;
      queueR[tail] = nr;
      queueC[tail] = nc;
      queueD[tail] = d + 1;
      tail++;
    }
  }

  return Infinity;
}

/**
 * Computes shortest path distance to a player's active objective.
 */
export function getPlayerObjectiveDistance(
  player: PlayerState,
  goalMode: GoalMode,
  boardSize: number,
  walls: Wall[],
  crownHolderId: PlayerSide | null
): number {
  if (player.finished) return 0;
  if (goalMode === 'opposite') {
    return getShortestPathDistance(
      player.pos,
      (c) => isOnOppositeEdge(player.id, c, boardSize),
      boardSize,
      walls
    );
  }
  if (goalMode === 'crown') {
    return getShortestPathDistance(
      player.pos,
      (c) => isCenterCrownCoord(c, boardSize),
      boardSize,
      walls
    );
  }
  if (player.hasCrown) {
    return getShortestPathDistance(
      player.pos,
      (c) => isOnOppositeEdge(player.id, c, boardSize),
      boardSize,
      walls
    );
  }
  if (crownHolderId === null) {
    const toCrown = getShortestPathDistance(
      player.pos,
      (c) => isCenterCrownCoord(c, boardSize),
      boardSize,
      walls
    );
    const centerCoords = getCenterCoords(boardSize);
    const crownToEdge = Math.min(
      ...centerCoords.map((cc) =>
        getShortestPathDistance(
          cc,
          (c) => isOnOppositeEdge(player.id, c, boardSize),
          boardSize,
          walls
        )
      )
    );
    return toCrown + crownToEdge;
  }
  return getShortestPathDistance(
    player.pos,
    (c) => isOnOppositeEdge(player.id, c, boardSize),
    boardSize,
    walls
  );
}

export interface WallValidationResult {
  valid: boolean;
  reason?: string;
}

export function wallsConflict(
  a: { r: number; c: number; orientation: Orientation },
  b: { r: number; c: number; orientation: Orientation }
): boolean {
  if (a.r === b.r && a.c === b.c) return true;
  if (a.orientation === 'H' && b.orientation === 'H' && a.r === b.r && Math.abs(a.c - b.c) === 1) {
    return true;
  }
  if (a.orientation === 'V' && b.orientation === 'V' && a.c === b.c && Math.abs(a.r - b.r) === 1) {
    return true;
  }
  return false;
}

/**
 * Validates that a custom designed board's stone walls have no conflicts and keep
 * open paths for all 4 sides (both to their opposite edge and to the Center Crown).
 */
export function validateCustomBoardWalls(
  boardSize: number,
  goalMode: GoalMode,
  walls: Wall[]
): WallValidationResult {
  for (let i = 0; i < walls.length; i++) {
    const w = walls[i];
    if (w.r < 0 || w.r >= boardSize - 1 || w.c < 0 || w.c >= boardSize - 1) {
      return { valid: false, reason: 'Stick out of bounds.' };
    }
    for (let j = i + 1; j < walls.length; j++) {
      if (wallsConflict(w, walls[j])) {
        return { valid: false, reason: 'Sticks overlap or cross each other.' };
      }
    }
  }

  const sides: PlayerSide[] = ['south', 'west', 'north', 'east'];
  for (const side of sides) {
    const start = getStartCoord(side, boardSize);
    const edgeDist = getShortestPathDistance(
      start,
      (c) => isOnOppositeEdge(side, c, boardSize),
      boardSize,
      walls
    );
    if (!Number.isFinite(edgeDist)) {
      return { valid: false, reason: 'All 4 sides must keep an open path across the board.' };
    }
    if (goalMode === 'crown' || goalMode === 'crown_then_opposite') {
      const crownDist = getShortestPathDistance(
        start,
        (c) => isCenterCrownCoord(c, boardSize),
        boardSize,
        walls
      );
      if (!Number.isFinite(crownDist)) {
        return { valid: false, reason: 'All 4 sides must keep an open path to the Center Crown.' };
      }
    }
  }

  return { valid: true };
}

export function validateWallPlacement(
  state: MatchState,
  playerId: PlayerSide,
  wall: Omit<Wall, 'owner'>
): WallValidationResult {
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return { valid: false, reason: 'Player not found.' };
  if (player.finished) return { valid: false, reason: 'Player already finished.' };
  if (!state.unlimitedSticks && player.wallsLeft <= 0) {
    return { valid: false, reason: 'No sticks remaining.' };
  }

  if (
    wall.r < 0 ||
    wall.r >= state.boardSize - 1 ||
    wall.c < 0 ||
    wall.c >= state.boardSize - 1
  ) {
    return { valid: false, reason: 'Stick out of bounds.' };
  }

  for (const existing of state.walls) {
    if (wallsConflict(existing, wall)) {
      return { valid: false, reason: 'Overlaps or crosses an existing stick.' };
    }
  }

  const candidateWalls: Wall[] = [...state.walls, { ...wall, owner: playerId }];
  const activePlayers = state.players.filter((x) => !x.finished);

  for (const p of activePlayers) {
    if (state.goalMode === 'opposite') {
      const dist = getShortestPathDistance(
        p.pos,
        (c) => isOnOppositeEdge(p.id, c, state.boardSize),
        state.boardSize,
        candidateWalls
      );
      if (!Number.isFinite(dist)) {
        return { valid: false, reason: `Cannot seal off ${p.name}'s path to the opposite side.` };
      }
    } else if (state.goalMode === 'crown') {
      const dist = getShortestPathDistance(
        p.pos,
        (c) => isCenterCrownCoord(c, state.boardSize),
        state.boardSize,
        candidateWalls
      );
      if (!Number.isFinite(dist)) {
        return { valid: false, reason: `Cannot seal off ${p.name}'s path to the Center Crown.` };
      }
    } else {
      const edgeDist = getShortestPathDistance(
        p.pos,
        (c) => isOnOppositeEdge(p.id, c, state.boardSize),
        state.boardSize,
        candidateWalls
      );
      if (!Number.isFinite(edgeDist)) {
        return { valid: false, reason: `Cannot block ${p.name}'s escape route.` };
      }
      // Keep Center Crown reachable whenever it is unclaimed OR when 3+ players remain
      // (so if the carrier finishes, the respawned Center Crown is still reachable).
      if (
        (state.crownHolderId === null || activePlayers.length > 2) &&
        state.crownHolderId !== p.id
      ) {
        const crownDist = getShortestPathDistance(
          p.pos,
          (c) => isCenterCrownCoord(c, state.boardSize),
          state.boardSize,
          candidateWalls
        );
        if (!Number.isFinite(crownDist)) {
          return { valid: false, reason: `Cannot seal off ${p.name} from the Center Crown.` };
        }
      }
      if (state.crownHolderId !== null && state.crownHolderId !== p.id) {
        const holder = activePlayers.find((x) => x.id === state.crownHolderId);
        if (holder) {
          const chaseDist = getShortestPathDistance(
            p.pos,
            (c) => coordsEqual(c, holder.pos),
            state.boardSize,
            candidateWalls
          );
          if (!Number.isFinite(chaseDist)) {
            return { valid: false, reason: `Cannot isolate ${p.name} from the Crown carrier.` };
          }
        }
      }
    }
  }

  return { valid: true };
}

export function getCurrentPlayer(state: MatchState): PlayerState {
  return state.players[state.currentTurnIndex];
}

function getNextActiveTurnIndex(players: PlayerState[], currentIndex: number): number {
  const n = players.length;
  for (let step = 1; step <= n; step++) {
    const idx = (currentIndex + step) % n;
    if (!players[idx].finished) {
      return idx;
    }
  }
  return currentIndex;
}

/**
 * Pure reducer that validates and applies a player move or stick placement.
 * In 3P and 4P matches, when a player finishes 1st (or 2nd in 4P), the game
 * continues until only 1 unfinished player remains so the full podium is played out.
 */
export function applyGameAction(state: MatchState, action: GameAction): MatchState | null {
  if (state.winnerId !== null) return null;

  const active = getCurrentPlayer(state);
  if (!active || active.finished || active.id !== action.playerId) return null;

  if (action.type === 'move') {
    const validMoves = getValidPawnMoves(state, action.playerId);
    const legal = validMoves.some((m) => coordsEqual(m, action.to));
    if (!legal) return null;

    const from = active.pos;
    const to = action.to;
    const center = getCenterCoord(state.boardSize);

    let crownHolderId = state.crownHolderId;
    let crownPos = state.crownPos;
    let claimedCrown = false;
    let stoleCrown = false;

    if (state.goalMode === 'crown_then_opposite' && crownHolderId && crownHolderId !== active.id) {
      const holder = state.players.find((p) => p.id === crownHolderId && !p.finished);
      if (holder) {
        const manhattanJump = Math.abs(to.r - from.r) + Math.abs(to.c - from.c);
        const adjacentToFrom =
          Math.abs(holder.pos.r - from.r) + Math.abs(holder.pos.c - from.c) === 1;
        const adjacentToTo =
          Math.abs(holder.pos.r - to.r) + Math.abs(holder.pos.c - to.c) === 1;
        if (manhattanJump === 2 && adjacentToFrom && adjacentToTo) {
          crownHolderId = active.id;
          stoleCrown = true;
        }
      }
    }

    if (
      (state.goalMode === 'crown' || state.goalMode === 'crown_then_opposite') &&
      crownHolderId === null &&
      isCenterCrownCoord(to, state.boardSize)
    ) {
      crownHolderId = active.id;
      crownPos = null;
      claimedCrown = true;
    }

    // Did the active player complete their objective on this move?
    let reachedGoal = false;
    let goalReason: string | null = null;
    if (state.goalMode === 'opposite') {
      if (isOnOppositeEdge(active.id, to, state.boardSize)) {
        reachedGoal = true;
        goalReason = 'Reached the opposite side';
      }
    } else if (state.goalMode === 'crown') {
      if (isCenterCrownCoord(to, state.boardSize)) {
        reachedGoal = true;
        goalReason = 'Claimed the Center Crown';
      }
    } else if (state.goalMode === 'crown_then_opposite') {
      if (crownHolderId === active.id && isOnOppositeEdge(active.id, to, state.boardSize)) {
        reachedGoal = true;
        goalReason = 'Escaped to opposite side with the Crown';
      }
    }

    const nextRankings = [...state.rankings];
    let finishedRank: number | undefined;
    if (reachedGoal) {
      finishedRank = nextRankings.length + 1;
      nextRankings.push(active.id);
    }

    let updatedPlayers = state.players.map((p) => {
      const isMover = p.id === active.id;
      if (isMover) {
        return {
          ...p,
          pos: { ...to },
          hasCrown: reachedGoal ? state.goalMode === 'crown' && state.players.length === 2 : crownHolderId === p.id,
          movesMade: p.movesMade + 1,
          finished: reachedGoal ? true : p.finished,
          finishRank: reachedGoal ? finishedRank! : p.finishRank,
        };
      }
      return {
        ...p,
        hasCrown: crownHolderId === p.id && !p.finished,
      };
    });

    const remainingActive = updatedPlayers.filter((p) => !p.finished);
    let winnerId: PlayerSide | null = null;
    let winReason: string | null = state.winReason;

    if (reachedGoal && nextRankings.length === 1 && goalReason) {
      winReason = goalReason;
    }

    if (remainingActive.length <= 1) {
      // Match concludes: assign final rank to the last remaining player (if any)
      if (remainingActive.length === 1) {
        const lastPlayer = remainingActive[0];
        const finalRank = nextRankings.length + 1;
        nextRankings.push(lastPlayer.id);
        updatedPlayers = updatedPlayers.map((p) =>
          p.id === lastPlayer.id ? { ...p, finishRank: finalRank } : p
        );
      }
      winnerId = nextRankings[0] ?? active.id;
    } else if (reachedGoal) {
      // Match continues for 2nd / 3rd place!
      // Respawn Center Crown if level uses Center Crown so remaining players can compete for it
      if (state.goalMode === 'crown' || state.goalMode === 'crown_then_opposite') {
        crownHolderId = null;
        crownPos = center;
      }
    }

    const nextTurnIndex = winnerId
      ? state.currentTurnIndex
      : getNextActiveTurnIndex(updatedPlayers, state.currentTurnIndex);

    const nextBase: MatchState = {
      ...state,
      players: updatedPlayers,
      currentTurnIndex: nextTurnIndex,
      turnCount: state.turnCount + 1,
      crownPos,
      crownHolderId,
      rankings: nextRankings,
      winnerId,
      winReason,
      lastAction: {
        type: 'move',
        playerId: active.id,
        to: { ...to },
        claimedCrown,
        stoleCrown,
        finishedRank,
      },
    };
    const prevHist = state.playerPosHistory?.[active.id] ?? [{ ...from }];
    const nextPlayerHist =
      claimedCrown || stoleCrown
        ? [{ ...to }]
        : [...prevHist.slice(-13), { ...to }];

    const posKey = getMatchPositionKey(nextBase);
    return {
      ...nextBase,
      recentStateKeys: [...(state.recentStateKeys ?? []).slice(-79), posKey],
      playerPosHistory: {
        ...(state.playerPosHistory ?? {}),
        [active.id]: nextPlayerHist,
      },
    };
  }

  // Stick / Wall action
  const validation = validateWallPlacement(state, action.playerId, action.wall);
  if (!validation.valid) return null;

  const placedWall: Wall = {
    r: action.wall.r,
    c: action.wall.c,
    orientation: action.wall.orientation,
    owner: active.id,
  };

  const updatedPlayers = state.players.map((p) =>
    p.id === active.id
      ? {
          ...p,
          wallsLeft: state.unlimitedSticks ? p.wallsLeft : Math.max(0, p.wallsLeft - 1),
          movesMade: p.movesMade + 1,
        }
      : p
  );

  const nextWalls = [...state.walls, placedWall];
  const nextTurnIndex = getNextActiveTurnIndex(updatedPlayers, state.currentTurnIndex);

  return {
    ...state,
    players: updatedPlayers,
    walls: nextWalls,
    currentTurnIndex: nextTurnIndex,
    turnCount: state.turnCount + 1,
    recentStateKeys: state.recentStateKeys ?? [],
    lastAction: {
      type: 'wall',
      playerId: active.id,
      wall: placedWall,
    },
  };
}
