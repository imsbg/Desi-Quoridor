import { isCustomSelectionId } from './customBoards';
import { getLevelById } from './levels';
import {
  BoardDimensions,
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
  SpawnMode,
  StartingSideSetting,
  StickLimitSetting,
  Wall,
} from './types';

export const UNLIMITED_STICKS_VALUE = 999;

export type BoardSpec =
  | number
  | BoardDimensions
  | { boardSize: number; boardRows?: number; boardCols?: number };

export function getBoardDimensions(spec: BoardSpec): BoardDimensions {
  if (typeof spec === 'number') {
    return { rows: spec, cols: spec };
  }
  if ('rows' in spec && 'cols' in spec) {
    return { rows: spec.rows, cols: spec.cols };
  }
  return {
    rows: spec.boardRows ?? spec.boardSize,
    cols: spec.boardCols ?? spec.boardSize,
  };
}

export function getActiveSides(playerCount: PlayerCount): PlayerSide[] {
  if (playerCount === 2) return ['south', 'north'];
  if (playerCount === 3) return ['south', 'west', 'north'];
  return ['south', 'west', 'north', 'east'];
}

function getBottomToTopCols(cols: number, count: PlayerCount): number[] {
  if (count === 2) {
    const left = Math.max(1, Math.floor(cols / 4));
    const right = Math.min(cols - 2, cols - 1 - left);
    return [left, right];
  }
  if (count === 3) {
    const mid = Math.floor(cols / 2);
    return [1, mid, cols - 2];
  }
  if (cols <= 7) {
    return [0, 2, cols - 3, cols - 1];
  }
  if (cols % 2 === 0) {
    const midLeft = cols / 2 - 2;
    const midRight = cols / 2 + 1;
    return [1, midLeft, midRight, cols - 2];
  }
  const mid = Math.floor(cols / 2);
  return [1, mid - 1, mid + 1, cols - 2];
}

export function getStartCoord(
  side: PlayerSide,
  boardSpec: BoardSpec,
  goalMode: GoalMode = 'opposite',
  playerCount: PlayerCount = 4,
  spawnMode: SpawnMode = 'edges'
): Coord {
  const { rows, cols } = getBoardDimensions(boardSpec);
  if (goalMode === 'bottom_to_top') {
    const activeSides = getActiveSides(playerCount);
    const idx = activeSides.indexOf(side);
    const spawnCols = getBottomToTopCols(cols, playerCount);
    const c = spawnCols[idx >= 0 ? idx : 0] ?? Math.floor(cols / 2);
    return { r: rows - 1, c };
  }
  if (spawnMode === 'corners') {
    switch (side) {
      case 'south':
        return { r: rows - 1, c: 0 };
      case 'west':
        return { r: 0, c: 0 };
      case 'north':
        return { r: 0, c: cols - 1 };
      case 'east':
        return { r: rows - 1, c: cols - 1 };
    }
  }
  if (rows === cols && rows % 2 === 0) {
    // Strictly C4 rotationally symmetric spawns on even-sized square boards (e.g. 10x10)
    const hi = rows / 2;
    const lo = hi - 1;
    switch (side) {
      case 'south':
        return { r: rows - 1, c: hi };
      case 'west':
        return { r: hi, c: 0 };
      case 'north':
        return { r: 0, c: lo };
      case 'east':
        return { r: lo, c: cols - 1 };
    }
  }
  const midR = Math.floor(rows / 2);
  const midC = Math.floor(cols / 2);
  switch (side) {
    case 'south':
      return { r: rows - 1, c: midC };
    case 'north':
      return { r: 0, c: midC };
    case 'west':
      return { r: midR, c: 0 };
    case 'east':
      return { r: midR, c: cols - 1 };
  }
}

/**
 * Returns all Center Crown sanctum coordinates:
 * - Single center square on odd-by-odd boards (7x7, 9x9, 9x13)
 * - Symmetric 2x2 / 2x1 / 1x2 central sanctum when either dimension is even
 */
export function getCenterCoords(boardSpec: BoardSpec): Coord[] {
  const { rows, cols } = getBoardDimensions(boardSpec);
  const rowList = rows % 2 === 0 ? [rows / 2 - 1, rows / 2] : [Math.floor(rows / 2)];
  const colList = cols % 2 === 0 ? [cols / 2 - 1, cols / 2] : [Math.floor(cols / 2)];
  const coords: Coord[] = [];
  for (const r of rowList) {
    for (const c of colList) {
      coords.push({ r, c });
    }
  }
  return coords;
}

export function getCenterCoord(boardSpec: BoardSpec): Coord {
  const { rows, cols } = getBoardDimensions(boardSpec);
  const r = rows % 2 === 0 ? rows / 2 - 1 : Math.floor(rows / 2);
  const c = cols % 2 === 0 ? cols / 2 - 1 : Math.floor(cols / 2);
  return { r, c };
}

export function isCenterCrownCoord(pos: Coord, boardSpec: BoardSpec): boolean {
  const { rows, cols } = getBoardDimensions(boardSpec);
  const inRow =
    rows % 2 === 0
      ? pos.r >= rows / 2 - 1 && pos.r <= rows / 2
      : pos.r === Math.floor(rows / 2);
  const inCol =
    cols % 2 === 0
      ? pos.c >= cols / 2 - 1 && pos.c <= cols / 2
      : pos.c === Math.floor(cols / 2);
  return inRow && inCol;
}

export function isOnOppositeEdge(side: PlayerSide, pos: Coord, boardSpec: BoardSpec): boolean {
  const { rows, cols } = getBoardDimensions(boardSpec);
  switch (side) {
    case 'south':
      return pos.r === 0;
    case 'north':
      return pos.r === rows - 1;
    case 'west':
      return pos.c === cols - 1;
    case 'east':
      return pos.c === 0;
  }
}

export function isOnTargetCorner(side: PlayerSide, pos: Coord, boardSpec: BoardSpec): boolean {
  const { rows, cols } = getBoardDimensions(boardSpec);
  switch (side) {
    case 'south':
      return pos.r === 0 && (pos.c === 0 || pos.c === cols - 1);
    case 'north':
      return pos.r === rows - 1 && (pos.c === 0 || pos.c === cols - 1);
    case 'west':
      return pos.c === cols - 1 && (pos.r === 0 || pos.r === rows - 1);
    case 'east':
      return pos.c === 0 && (pos.r === 0 || pos.r === rows - 1);
  }
}

export function isOnOppositeCorner(side: PlayerSide, pos: Coord, boardSpec: BoardSpec): boolean {
  const { rows, cols } = getBoardDimensions(boardSpec);
  switch (side) {
    case 'south':
      return pos.r === 0 && pos.c === cols - 1;
    case 'west':
      return pos.r === rows - 1 && pos.c === cols - 1;
    case 'north':
      return pos.r === rows - 1 && pos.c === 0;
    case 'east':
      return pos.r === 0 && pos.c === 0;
  }
}

export function isOnTopFinishEdge(pos: Coord): boolean {
  return pos.r === 0;
}

export function isPlayerEscapeGoalCell(
  side: PlayerSide,
  pos: Coord,
  boardSpec: BoardSpec,
  spawnMode: SpawnMode = 'edges'
): boolean {
  if (spawnMode === 'corners') {
    return isOnOppositeCorner(side, pos, boardSpec);
  }
  return isOnOppositeEdge(side, pos, boardSpec);
}

export function isPlayerGoalCell(
  side: PlayerSide,
  pos: Coord,
  boardSpec: BoardSpec,
  goalMode: GoalMode,
  spawnMode: SpawnMode = 'edges'
): boolean {
  if (goalMode === 'bottom_to_top') {
    return isOnTopFinishEdge(pos);
  }
  if (goalMode === 'corner') {
    return spawnMode === 'corners'
      ? isOnOppositeCorner(side, pos, boardSpec)
      : isOnTargetCorner(side, pos, boardSpec);
  }
  if (goalMode === 'crown') {
    return isCenterCrownCoord(pos, boardSpec);
  }
  if (goalMode === 'crown_then_opposite' && spawnMode === 'corners') {
    return isOnOppositeCorner(side, pos, boardSpec);
  }
  return isOnOppositeEdge(side, pos, boardSpec);
}

export function coordsEqual(a: Coord, b: Coord): boolean {
  return a.r === b.r && a.c === b.c;
}

/**
 * Computes the tile background color or 2-color diagonal split gradient for goal edges & corners.
 */
export function getTileGoalVisual(
  r: number,
  c: number,
  boardSpec: BoardSpec,
  goalMode: GoalMode,
  activeSidesSet: Set<PlayerSide>,
  spawnMode: SpawnMode = 'edges'
): {
  background: string;
  isGoalEdge: boolean;
  isCenterSanctum: boolean;
  isCornerTarget: boolean;
  isFinishRow: boolean;
} {
  const { rows, cols } = getBoardDimensions(boardSpec);
  const isCenter = isCenterCrownCoord({ r, c }, { rows, cols });
  if ((goalMode === 'crown' || goalMode === 'crown_then_opposite') && isCenter) {
    return {
      background: '#f6e4b4',
      isGoalEdge: true,
      isCenterSanctum: true,
      isCornerTarget: false,
      isFinishRow: false,
    };
  }

  if (goalMode === 'bottom_to_top') {
    if (r === 0) {
      return {
        background: 'linear-gradient(180deg, #b8e4cb 0%, #dcf2e5 100%)',
        isGoalEdge: true,
        isCenterSanctum: false,
        isCornerTarget: false,
        isFinishRow: true,
      };
    }
    return {
      background: '#faf6ef',
      isGoalEdge: false,
      isCenterSanctum: false,
      isCornerTarget: false,
      isFinishRow: false,
    };
  }

  const isBoardCorner = (r === 0 || r === rows - 1) && (c === 0 || c === cols - 1);

  if (spawnMode === 'corners' && (goalMode === 'corner' || goalMode === 'crown_then_opposite')) {
    if (isBoardCorner) {
      const targetSide: PlayerSide | null =
        r === 0 && c === cols - 1 && activeSidesSet.has('south')
          ? 'south'
          : r === rows - 1 && c === cols - 1 && activeSidesSet.has('west')
          ? 'west'
          : r === rows - 1 && c === 0 && activeSidesSet.has('north')
          ? 'north'
          : r === 0 && c === 0 && activeSidesSet.has('east')
          ? 'east'
          : null;
      if (targetSide) {
        return {
          background: PLAYER_PALETTES[targetSide].goalBg,
          isGoalEdge: true,
          isCenterSanctum: false,
          isCornerTarget: true,
          isFinishRow: false,
        };
      }
    }
    return {
      background: '#faf6ef',
      isGoalEdge: false,
      isCenterSanctum: false,
      isCornerTarget: false,
      isFinishRow: false,
    };
  }

  if (goalMode === 'opposite' || goalMode === 'crown_then_opposite' || goalMode === 'corner') {
    if (goalMode === 'corner' && !isBoardCorner) {
      return {
        background: '#faf6ef',
        isGoalEdge: false,
        isCenterSanctum: false,
        isCornerTarget: false,
        isFinishRow: false,
      };
    }

    const topBlue = r === 0 && activeSidesSet.has('south');
    const bottomRed = r === rows - 1 && activeSidesSet.has('north');
    const rightGreen = c === cols - 1 && activeSidesSet.has('west');
    const leftOrange = c === 0 && activeSidesSet.has('east');
    const cornerMark = goalMode === 'corner' && isBoardCorner;

    if (topBlue && leftOrange) {
      return {
        background: `linear-gradient(45deg, ${PLAYER_PALETTES.east.goalBg} 0% 50%, ${PLAYER_PALETTES.south.goalBg} 50% 100%)`,
        isGoalEdge: true,
        isCenterSanctum: false,
        isCornerTarget: cornerMark,
        isFinishRow: false,
      };
    }
    if (topBlue && rightGreen) {
      return {
        background: `linear-gradient(135deg, ${PLAYER_PALETTES.south.goalBg} 0% 50%, ${PLAYER_PALETTES.west.goalBg} 50% 100%)`,
        isGoalEdge: true,
        isCenterSanctum: false,
        isCornerTarget: cornerMark,
        isFinishRow: false,
      };
    }
    if (bottomRed && leftOrange) {
      return {
        background: `linear-gradient(135deg, ${PLAYER_PALETTES.east.goalBg} 0% 50%, ${PLAYER_PALETTES.north.goalBg} 50% 100%)`,
        isGoalEdge: true,
        isCenterSanctum: false,
        isCornerTarget: cornerMark,
        isFinishRow: false,
      };
    }
    if (bottomRed && rightGreen) {
      return {
        background: `linear-gradient(45deg, ${PLAYER_PALETTES.north.goalBg} 0% 50%, ${PLAYER_PALETTES.west.goalBg} 50% 100%)`,
        isGoalEdge: true,
        isCenterSanctum: false,
        isCornerTarget: cornerMark,
        isFinishRow: false,
      };
    }

    if (topBlue) {
      return {
        background: PLAYER_PALETTES.south.goalBg,
        isGoalEdge: true,
        isCenterSanctum: false,
        isCornerTarget: cornerMark,
        isFinishRow: false,
      };
    }
    if (bottomRed) {
      return {
        background: PLAYER_PALETTES.north.goalBg,
        isGoalEdge: true,
        isCenterSanctum: false,
        isCornerTarget: cornerMark,
        isFinishRow: false,
      };
    }
    if (rightGreen) {
      return {
        background: PLAYER_PALETTES.west.goalBg,
        isGoalEdge: true,
        isCenterSanctum: false,
        isCornerTarget: cornerMark,
        isFinishRow: false,
      };
    }
    if (leftOrange) {
      return {
        background: PLAYER_PALETTES.east.goalBg,
        isGoalEdge: true,
        isCenterSanctum: false,
        isCornerTarget: cornerMark,
        isFinishRow: false,
      };
    }
  }

  return {
    background: '#faf6ef',
    isGoalEdge: false,
    isCenterSanctum: false,
    isCornerTarget: false,
    isFinishRow: false,
  };
}

export function getDefaultWallsForBoard(
  boardSpec: BoardSpec,
  playerCount: PlayerCount
): number {
  const { rows, cols } = getBoardDimensions(boardSpec);
  const area = rows * cols;
  if (rows <= 7 && cols <= 7) {
    return playerCount === 2 ? 6 : playerCount === 3 ? 4 : 3;
  }
  if (area >= 100) {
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
  const boardCols = isCustom
    ? customBoard.boardCols ?? customBoard.boardSize
    : level.boardCols ?? level.boardSize;
  const boardRows = isCustom
    ? customBoard.boardRows ?? customBoard.boardSize
    : level.boardRows ?? level.boardSize;
  const dims: BoardDimensions = { rows: boardRows, cols: boardCols };

  const goalMode = isCustom ? customBoard.goalMode : level.goalMode;
  const rawSpawnMode = isCustom ? customBoard.spawnMode : level.spawnMode;
  const spawnMode: SpawnMode =
    goalMode === 'bottom_to_top' ? 'edges' : rawSpawnMode === 'corners' ? 'corners' : 'edges';
  const presetWalls = isCustom ? customBoard.presetWalls : level.presetWalls;

  const sides = getActiveSides(playerCount);
  const defaultBudget = isCustom
    ? getDefaultWallsForBoard(dims, playerCount)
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
      pos: getStartCoord(side, dims, goalMode, playerCount, spawnMode),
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
    boardRows,
    boardCols,
    goalMode,
    spawnMode,
    players,
    walls: presetWalls.map((w) => ({ ...w })),
    currentTurnIndex: startingTurnIndex,
    startingSide: resolvedStartSide,
    turnCount: 0,
    stickLimit,
    unlimitedSticks,
    crownPos: hasCrown ? getCenterCoord(dims) : null,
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

export function inBounds(pos: Coord, boardSpec: BoardSpec): boolean {
  const { rows, cols } = getBoardDimensions(boardSpec);
  return pos.r >= 0 && pos.r < rows && pos.c >= 0 && pos.c < cols;
}

/**
 * Returns all legal destination coordinates for a given active player on the current board,
 * following official Quoridor 2P/3P/4P movement, straight jump, and diagonal jump rules.
 * Finished players no longer occupy squares so remaining players continue cleanly.
 */
export function getValidPawnMoves(state: MatchState, playerId: PlayerSide): Coord[] {
  const player = state.players.find((p) => p.id === playerId);
  if (!player || player.finished) return [];
  const dims = getBoardDimensions(state);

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
    if (!inBounds(next, dims)) continue;
    if (isBlockedByWall(player.pos, next, state.walls)) continue;

    if (!isOccupied(next)) {
      pushUnique(next);
      continue;
    }

    const jump: Coord = { r: next.r + d.r, c: next.c + d.c };
    const canStraightJump =
      inBounds(jump, dims) &&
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
          inBounds(s, dims) &&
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
        if (!inBounds(next, dims)) continue;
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
  boardSpec: BoardSpec,
  walls: Wall[]
): number {
  if (isGoal(start)) return 0;
  const { rows, cols } = getBoardDimensions(boardSpec);
  const total = rows * cols;

  const visited = new Uint8Array(total);
  const queueR = new Int16Array(total);
  const queueC = new Int16Array(total);
  const queueD = new Int16Array(total);

  let head = 0;
  let tail = 0;

  visited[start.r * cols + start.c] = 1;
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
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      const idx = nr * cols + nc;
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
  boardSpec: BoardSpec,
  walls: Wall[],
  crownHolderId: PlayerSide | null,
  spawnMode: SpawnMode = 'edges'
): number {
  if (player.finished) return 0;
  const dims = getBoardDimensions(boardSpec);
  if (goalMode === 'opposite') {
    return getShortestPathDistance(
      player.pos,
      (c) => isOnOppositeEdge(player.id, c, dims),
      dims,
      walls
    );
  }
  if (goalMode === 'bottom_to_top') {
    return getShortestPathDistance(
      player.pos,
      (c) => isOnTopFinishEdge(c),
      dims,
      walls
    );
  }
  if (goalMode === 'corner') {
    return getShortestPathDistance(
      player.pos,
      (c) =>
        spawnMode === 'corners'
          ? isOnOppositeCorner(player.id, c, dims)
          : isOnTargetCorner(player.id, c, dims),
      dims,
      walls
    );
  }
  if (goalMode === 'crown') {
    return getShortestPathDistance(
      player.pos,
      (c) => isCenterCrownCoord(c, dims),
      dims,
      walls
    );
  }
  if (player.hasCrown) {
    return getShortestPathDistance(
      player.pos,
      (c) => isPlayerEscapeGoalCell(player.id, c, dims, spawnMode),
      dims,
      walls
    );
  }
  if (crownHolderId === null) {
    const toCrown = getShortestPathDistance(
      player.pos,
      (c) => isCenterCrownCoord(c, dims),
      dims,
      walls
    );
    const centerCoords = getCenterCoords(dims);
    const crownToEdge = Math.min(
      ...centerCoords.map((cc) =>
        getShortestPathDistance(
          cc,
          (c) => isPlayerEscapeGoalCell(player.id, c, dims, spawnMode),
          dims,
          walls
        )
      )
    );
    return toCrown + crownToEdge;
  }
  return getShortestPathDistance(
    player.pos,
    (c) => isPlayerEscapeGoalCell(player.id, c, dims, spawnMode),
    dims,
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
 * open paths for all 4 sides to their objective.
 */
export function validateCustomBoardWalls(
  boardSpec: BoardSpec,
  goalMode: GoalMode,
  walls: Wall[],
  spawnMode: SpawnMode = 'edges'
): WallValidationResult {
  const dims = getBoardDimensions(boardSpec);
  for (let i = 0; i < walls.length; i++) {
    const w = walls[i];
    if (w.r < 0 || w.r >= dims.rows - 1 || w.c < 0 || w.c >= dims.cols - 1) {
      return { valid: false, reason: 'Stick out of bounds.' };
    }
    for (let j = i + 1; j < walls.length; j++) {
      if (wallsConflict(w, walls[j])) {
        return { valid: false, reason: 'Sticks overlap or cross each other.' };
      }
    }
  }

  const resolvedSpawn: SpawnMode = goalMode === 'bottom_to_top' ? 'edges' : spawnMode;
  const sides: PlayerSide[] = ['south', 'west', 'north', 'east'];
  for (const side of sides) {
    const start = getStartCoord(side, dims, goalMode, 4, resolvedSpawn);
    if (goalMode === 'bottom_to_top') {
      const topDist = getShortestPathDistance(
        start,
        (c) => isOnTopFinishEdge(c),
        dims,
        walls
      );
      if (!Number.isFinite(topDist)) {
        return { valid: false, reason: 'All 4 bottom spawns must keep an open path to the top finish row.' };
      }
      continue;
    }
    if (goalMode === 'corner') {
      const cornerDist = getShortestPathDistance(
        start,
        (c) =>
          resolvedSpawn === 'corners'
            ? isOnOppositeCorner(side, c, dims)
            : isOnTargetCorner(side, c, dims),
        dims,
        walls
      );
      if (!Number.isFinite(cornerDist)) {
        return { valid: false, reason: 'All 4 sides must keep an open path to a target corner.' };
      }
      continue;
    }

    const edgeDist = getShortestPathDistance(
      start,
      (c) =>
        goalMode === 'crown_then_opposite'
          ? isPlayerEscapeGoalCell(side, c, dims, resolvedSpawn)
          : isOnOppositeEdge(side, c, dims),
      dims,
      walls
    );
    if (!Number.isFinite(edgeDist)) {
      return { valid: false, reason: 'All 4 sides must keep an open path across the board.' };
    }
    if (goalMode === 'crown' || goalMode === 'crown_then_opposite') {
      const crownDist = getShortestPathDistance(
        start,
        (c) => isCenterCrownCoord(c, dims),
        dims,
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

  const dims = getBoardDimensions(state);
  if (
    wall.r < 0 ||
    wall.r >= dims.rows - 1 ||
    wall.c < 0 ||
    wall.c >= dims.cols - 1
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
        (c) => isOnOppositeEdge(p.id, c, dims),
        dims,
        candidateWalls
      );
      if (!Number.isFinite(dist)) {
        return { valid: false, reason: `Cannot seal off ${p.name}'s path to the opposite side.` };
      }
    } else if (state.goalMode === 'bottom_to_top') {
      const dist = getShortestPathDistance(
        p.pos,
        (c) => isOnTopFinishEdge(c),
        dims,
        candidateWalls
      );
      if (!Number.isFinite(dist)) {
        return { valid: false, reason: `Cannot seal off ${p.name}'s path to the top finish line.` };
      }
    } else if (state.goalMode === 'corner') {
      const dist = getShortestPathDistance(
        p.pos,
        (c) =>
          state.spawnMode === 'corners'
            ? isOnOppositeCorner(p.id, c, dims)
            : isOnTargetCorner(p.id, c, dims),
        dims,
        candidateWalls
      );
      if (!Number.isFinite(dist)) {
        return { valid: false, reason: `Cannot seal off ${p.name}'s path to a target corner.` };
      }
    } else if (state.goalMode === 'crown') {
      const dist = getShortestPathDistance(
        p.pos,
        (c) => isCenterCrownCoord(c, dims),
        dims,
        candidateWalls
      );
      if (!Number.isFinite(dist)) {
        return { valid: false, reason: `Cannot seal off ${p.name}'s path to the Center Crown.` };
      }
    } else {
      const edgeDist = getShortestPathDistance(
        p.pos,
        (c) => isPlayerEscapeGoalCell(p.id, c, dims, state.spawnMode ?? 'edges'),
        dims,
        candidateWalls
      );
      if (!Number.isFinite(edgeDist)) {
        return { valid: false, reason: `Cannot block ${p.name}'s escape route.` };
      }
      if (
        (state.crownHolderId === null || activePlayers.length > 2) &&
        state.crownHolderId !== p.id
      ) {
        const crownDist = getShortestPathDistance(
          p.pos,
          (c) => isCenterCrownCoord(c, dims),
          dims,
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
            dims,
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
    const dims = getBoardDimensions(state);
    const center = getCenterCoord(dims);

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
      isCenterCrownCoord(to, dims)
    ) {
      crownHolderId = active.id;
      crownPos = null;
      claimedCrown = true;
    }

    // Did the active player complete their objective on this move?
    let reachedGoal = false;
    let goalReason: string | null = null;
    if (state.goalMode === 'opposite') {
      if (isOnOppositeEdge(active.id, to, dims)) {
        reachedGoal = true;
        goalReason = 'Reached the opposite side';
      }
    } else if (state.goalMode === 'bottom_to_top') {
      if (isOnTopFinishEdge(to)) {
        reachedGoal = true;
        goalReason = 'Reached the top finish line';
      }
    } else if (state.goalMode === 'corner') {
      const cornerReached =
        state.spawnMode === 'corners'
          ? isOnOppositeCorner(active.id, to, dims)
          : isOnTargetCorner(active.id, to, dims);
      if (cornerReached) {
        reachedGoal = true;
        goalReason = 'Reached a target corner square';
      }
    } else if (state.goalMode === 'crown') {
      if (isCenterCrownCoord(to, dims)) {
        reachedGoal = true;
        goalReason = 'Claimed the Center Crown';
      }
    } else if (state.goalMode === 'crown_then_opposite') {
      if (
        crownHolderId === active.id &&
        isPlayerEscapeGoalCell(active.id, to, dims, state.spawnMode ?? 'edges')
      ) {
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
