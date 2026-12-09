import { LevelConfig, Orientation, Wall } from './types';

export const CUSTOM_LEVEL_ID = 'custom-board';

/**
 * Generates a 4-way (90-degree C4) rotationally symmetric ring of stone walls
 * around the center of an N x N board so North, South, East, and West players
 * always experience identical geometry and equal shortest-path distances.
 */
export function sym4(boardSize: number, r: number, c: number, orientation: Orientation): Wall[] {
  const result: Wall[] = [];
  const seen = new Set<string>();

  let curR = r;
  let curC = c;
  let curO: Orientation = orientation;

  for (let i = 0; i < 4; i++) {
    const key = `${curO}-${curR}-${curC}`;
    if (!seen.has(key)) {
      seen.add(key);
      result.push({ r: curR, c: curC, orientation: curO, owner: 'stone' });
    }
    // 90-degree clockwise rotation on an N x N board wall grid ((N-1) x (N-1)):
    // H(r, c) -> V(c, N - 2 - r)
    // V(r, c) -> H(c, N - 2 - r)
    const nextR = curC;
    const nextC = boardSize - 2 - curR;
    const nextO: Orientation = curO === 'H' ? 'V' : 'H';
    curR = nextR;
    curC = nextC;
    curO = nextO;
  }

  return result;
}

export const LEVELS: LevelConfig[] = [
  {
    id: 'classic-bazaar',
    index: 1,
    name: 'Classic Bazaar',
    subtitle: 'Open 9x9 court. Race to your opposite side with pure corridor tactics.',
    boardSize: 9,
    goalMode: 'opposite',
    wallsPerPlayer: { 2: 10, 3: 6, 4: 5 },
    presetWalls: [],
    difficulty: 'Classic',
  },
  {
    id: 'royal-chowk',
    index: 2,
    name: 'Royal Chowk',
    subtitle: 'Symmetric 4-gate plaza. First pawn to step on the Center Crown wins.',
    boardSize: 9,
    goalMode: 'crown',
    wallsPerPlayer: { 2: 8, 3: 6, 4: 5 },
    presetWalls: [
      // 4 symmetric courtyard corner walls framing the central chowk equally from all 4 sides
      ...sym4(9, 2, 2, 'H'),
    ],
    difficulty: 'Classic',
  },
  {
    id: 'crown-escape',
    index: 3,
    name: 'Crown & Escape',
    subtitle: 'Symmetric 4-way sanctum. Claim the Center Crown, then cross to your opposite edge.',
    boardSize: 9,
    goalMode: 'crown_then_opposite',
    wallsPerPlayer: { 2: 8, 3: 6, 4: 5 },
    presetWalls: [
      // Equal twin-pillar corridors framing all 4 approaches (North, South, East, West)
      ...sym4(9, 1, 3, 'V'),
      ...sym4(9, 1, 4, 'V'),
    ],
    difficulty: 'Tactical',
  },
  {
    id: 'haveli-gates',
    index: 4,
    name: 'Haveli Gates',
    subtitle: 'Balanced 4-corner fortress courtyards guarding the race across the board.',
    boardSize: 9,
    goalMode: 'opposite',
    wallsPerPlayer: { 2: 8, 3: 5, 4: 4 },
    presetWalls: [
      // Outer corner gates + inner diamond shield, 100% 4-way symmetric
      ...sym4(9, 1, 1, 'H'),
      ...sym4(9, 3, 2, 'V'),
    ],
    difficulty: 'Tactical',
  },
  {
    id: 'chakravyuh-crown',
    index: 5,
    name: 'Chakravyuh Crown',
    subtitle: 'Four-way spiral stone pinwheel around the Center Crown — equal path for every side.',
    boardSize: 9,
    goalMode: 'crown',
    wallsPerPlayer: { 2: 7, 3: 5, 4: 4 },
    presetWalls: [
      // Inner pinwheel spiral + outer flanking shields, strictly C4 symmetric
      ...sym4(9, 2, 3, 'H'),
      ...sym4(9, 0, 1, 'V'),
    ],
    difficulty: 'Master',
  },
  {
    id: 'grand-darbar',
    index: 6,
    name: 'Grand Darbar Blitz',
    subtitle: 'Fast symmetric 7x7 inner court showdown for the Center Crown.',
    boardSize: 7,
    goalMode: 'crown',
    wallsPerPlayer: { 2: 6, 3: 4, 4: 3 },
    presetWalls: [
      // 4 symmetric corner pillars on the 7x7 board
      ...sym4(7, 1, 1, 'V'),
    ],
    difficulty: 'Master',
  },
];

export function getLevelById(levelId: string): LevelConfig {
  return LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
}
