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
    const nextR = curC;
    const nextC = boardSize - 2 - curR;
    const nextO: Orientation = curO === 'H' ? 'V' : 'H';
    curR = nextR;
    curC = nextC;
    curO = nextO;
  }

  return result;
}

/**
 * Generates 4-quadrant vertical+horizontal mirrored walls on a rectangular (rows x cols) board
 * preserving stick orientation so opposing sides always face identical geometry.
 */
export function symRect(
  rows: number,
  cols: number,
  r: number,
  c: number,
  orientation: Orientation
): Wall[] {
  const candidates: Array<{ r: number; c: number }> = [
    { r, c },
    { r: rows - 2 - r, c },
    { r, c: cols - 2 - c },
    { r: rows - 2 - r, c: cols - 2 - c },
  ];
  const seen = new Set<string>();
  const result: Wall[] = [];
  for (const pt of candidates) {
    const key = `${orientation}-${pt.r}-${pt.c}`;
    if (!seen.has(key)) {
      seen.add(key);
      result.push({ r: pt.r, c: pt.c, orientation, owner: 'stone' });
    }
  }
  return result;
}

/**
 * Generates 180-degree rotationally symmetric pairs on a rectangular (rows x cols) board.
 */
export function symRot2(
  rows: number,
  cols: number,
  r: number,
  c: number,
  orientation: Orientation
): Wall[] {
  const r2 = rows - 2 - r;
  const c2 = cols - 2 - c;
  const result: Wall[] = [{ r, c, orientation, owner: 'stone' }];
  if (r2 !== r || c2 !== c) {
    result.push({ r: r2, c: c2, orientation, owner: 'stone' });
  }
  return result;
}

/**
 * Generates left-right horizontally mirrored wall pairs on a board of width `cols`
 * so bottom-to-top race lanes remain strictly equal for every starting position.
 */
export function symLR(
  cols: number,
  r: number,
  c: number,
  orientation: Orientation
): Wall[] {
  const c2 = cols - 2 - c;
  const result: Wall[] = [{ r, c, orientation, owner: 'stone' }];
  if (c2 !== c) {
    result.push({ r, c: c2, orientation, owner: 'stone' });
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
    presetWalls: [...sym4(9, 2, 2, 'H')],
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
    presetWalls: [...sym4(9, 1, 3, 'V'), ...sym4(9, 1, 4, 'V')],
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
    presetWalls: [...sym4(9, 1, 1, 'H'), ...sym4(9, 3, 2, 'V')],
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
    presetWalls: [...sym4(9, 2, 3, 'H'), ...sym4(9, 0, 1, 'V')],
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
    presetWalls: [...sym4(7, 1, 1, 'V')],
    difficulty: 'Master',
  },
  {
    id: 'konark-corner',
    index: 7,
    name: 'Konark Corners',
    subtitle: 'Open 9x9 Corner Only race — reach either opposite corner square to win.',
    boardSize: 9,
    goalMode: 'corner',
    wallsPerPlayer: { 2: 8, 3: 6, 4: 5 },
    presetWalls: [],
    difficulty: 'Classic',
  },
  {
    id: 'chauk-corner-fort',
    index: 8,
    name: 'Corner Bastion',
    subtitle: '9x9 Corner Only fortresses shielding all four diagonal corner finishes.',
    boardSize: 9,
    goalMode: 'corner',
    wallsPerPlayer: { 2: 8, 3: 5, 4: 4 },
    presetWalls: [...sym4(9, 1, 1, 'H'), ...sym4(9, 2, 2, 'V')],
    difficulty: 'Tactical',
  },
  {
    id: 'wallrush-court',
    index: 9,
    name: 'WallRush 9x13',
    subtitle: 'Tall 9x13 rectangular tournament court — long tactical sprint to the finish.',
    boardSize: 9,
    boardCols: 9,
    boardRows: 13,
    goalMode: 'opposite',
    wallsPerPlayer: { 2: 10, 3: 7, 4: 6 },
    presetWalls: [],
    difficulty: 'Classic',
  },
  {
    id: 'twin-bridges-13',
    index: 10,
    name: 'Twin Bridges 9x13',
    subtitle: '9x13 tall court with symmetric outer bridges and central alleyways.',
    boardSize: 9,
    boardCols: 9,
    boardRows: 13,
    goalMode: 'opposite',
    wallsPerPlayer: { 2: 10, 3: 7, 4: 6 },
    presetWalls: [...symRect(13, 9, 3, 1, 'H'), ...symRect(13, 9, 4, 3, 'V')],
    difficulty: 'Classic',
  },
  {
    id: 'zigzag-gali-13',
    index: 11,
    name: 'Zigzag Gali 9x13',
    subtitle: 'Staggered 9x13 rotational chicanes rewarding clever corridor sticks.',
    boardSize: 9,
    boardCols: 9,
    boardRows: 13,
    goalMode: 'opposite',
    wallsPerPlayer: { 2: 9, 3: 7, 4: 5 },
    presetWalls: [
      ...symRot2(13, 9, 2, 1, 'H'),
      ...symRot2(13, 9, 4, 5, 'H'),
      ...symRot2(13, 9, 5, 2, 'V'),
    ],
    difficulty: 'Tactical',
  },
  {
    id: 'mahanadi-crown-13',
    index: 12,
    name: 'Mahanadi Crown 9x13',
    subtitle: '4-corner 9x13 plaza — all 4 corners race equally to the Golden Center Crown.',
    boardSize: 9,
    boardCols: 9,
    boardRows: 13,
    goalMode: 'crown',
    spawnMode: 'corners',
    wallsPerPlayer: { 2: 9, 3: 7, 4: 5 },
    presetWalls: [...symRect(13, 9, 3, 2, 'H'), ...symRect(13, 9, 4, 0, 'V')],
    difficulty: 'Tactical',
  },
  {
    id: 'diamond-vault-13',
    index: 13,
    name: 'Diamond Vault 9x13',
    subtitle: '4-corner 9x13 Crown & Cross — claim the Center Crown and break to the opposite corner.',
    boardSize: 9,
    boardCols: 9,
    boardRows: 13,
    goalMode: 'crown_then_opposite',
    spawnMode: 'corners',
    wallsPerPlayer: { 2: 9, 3: 6, 4: 5 },
    presetWalls: [
      ...symRect(13, 9, 2, 2, 'H'),
      ...symRect(13, 9, 4, 1, 'V'),
    ],
    difficulty: 'Master',
  },
  {
    id: 'corner-rush-13',
    index: 14,
    name: 'Corner Rush 9x13',
    subtitle: '4-corner 9x13 diagonal sprint — every side races equally to its opposite corner.',
    boardSize: 9,
    boardCols: 9,
    boardRows: 13,
    goalMode: 'corner',
    spawnMode: 'corners',
    wallsPerPlayer: { 2: 9, 3: 6, 4: 5 },
    presetWalls: [...symRect(13, 9, 1, 1, 'H'), ...symRect(13, 9, 4, 2, 'V')],
    difficulty: 'Master',
  },
  {
    id: 'wallrush-sprint-13',
    index: 15,
    name: 'WallRush Sprint 9x13',
    subtitle: 'Same-side 9x13 race — everyone starts at the bottom and sprints to the top Finish!',
    boardSize: 9,
    boardCols: 9,
    boardRows: 13,
    goalMode: 'bottom_to_top',
    wallsPerPlayer: { 2: 10, 3: 7, 4: 6 },
    presetWalls: [],
    difficulty: 'Classic',
  },
  {
    id: 'wallrush-barriers-13',
    index: 16,
    name: 'WallRush Gali 9x13',
    subtitle: '9x13 bottom-to-top sprint with symmetric staggered corridor gates.',
    boardSize: 9,
    boardCols: 9,
    boardRows: 13,
    goalMode: 'bottom_to_top',
    wallsPerPlayer: { 2: 10, 3: 7, 4: 6 },
    presetWalls: [
      ...symLR(9, 9, 1, 'V'),
      ...symLR(9, 6, 3, 'V'),
      ...symLR(9, 3, 2, 'V'),
    ],
    difficulty: 'Tactical',
  },
  {
    id: 'wallrush-climb-9',
    index: 17,
    name: 'Shikhar Climb 9x9',
    subtitle: 'Fast 9x9 bottom-to-top ascent — weave past central twin pillars to reach the top.',
    boardSize: 9,
    goalMode: 'bottom_to_top',
    wallsPerPlayer: { 2: 8, 3: 6, 4: 5 },
    presetWalls: [
      ...symLR(9, 5, 1, 'V'),
      ...symLR(9, 3, 3, 'V'),
      ...symLR(9, 1, 2, 'V'),
    ],
    difficulty: 'Tactical',
  },
  {
    id: 'gali-gauntlet-13',
    index: 18,
    name: 'Gali Gauntlet 9x13',
    subtitle: 'Balanced 9x13 central fortress — break past twin outer walls in Opposite Side mode.',
    boardSize: 9,
    boardCols: 9,
    boardRows: 13,
    goalMode: 'opposite',
    wallsPerPlayer: { 2: 10, 3: 7, 4: 6 },
    presetWalls: [
      ...symRect(13, 9, 2, 2, 'V'),
      ...symRect(13, 9, 4, 1, 'H'),
      ...symRot2(13, 9, 5, 3, 'V'),
    ],
    difficulty: 'Master',
  },
  {
    id: 'charminar-corners-13',
    index: 19,
    name: 'Charminar Crown 9x13',
    subtitle: '4-corner 9x13 arena with twin sanctum arches guarding the Center Crown.',
    boardSize: 9,
    boardCols: 9,
    boardRows: 13,
    goalMode: 'crown',
    spawnMode: 'corners',
    wallsPerPlayer: { 2: 9, 3: 7, 4: 5 },
    presetWalls: [
      ...symRect(13, 9, 2, 1, 'H'),
      ...symRect(13, 9, 4, 2, 'V'),
    ],
    difficulty: 'Tactical',
  },
  {
    id: 'kalinga-diagonal-13',
    index: 20,
    name: 'Kalinga Diagonal 9x13',
    subtitle: '4-corner 9x13 race — symmetrical pillars guard every diagonal escape route.',
    boardSize: 9,
    boardCols: 9,
    boardRows: 13,
    goalMode: 'corner',
    spawnMode: 'corners',
    wallsPerPlayer: { 2: 9, 3: 6, 4: 5 },
    presetWalls: [
      ...symRect(13, 9, 1, 2, 'V'),
      ...symRect(13, 9, 4, 1, 'H'),
    ],
    difficulty: 'Classic',
  },
  {
    id: 'samrat-sanctum-10',
    index: 21,
    name: 'Samrat Sanctum 10x10',
    subtitle: 'Grand 4-corner 10x10 square arena — equal path to the 4-tile Center Crown.',
    boardSize: 10,
    goalMode: 'crown',
    spawnMode: 'corners',
    wallsPerPlayer: { 2: 10, 3: 7, 4: 6 },
    presetWalls: [
      ...sym4(10, 2, 1, 'H'),
      ...sym4(10, 3, 3, 'V'),
    ],
    difficulty: 'Tactical',
  },
  {
    id: 'navaratna-corners-9',
    index: 22,
    name: 'Navaratna Cross 9x9',
    subtitle: '4-corner 9x9 Crown & Cross — grab the Center Crown and escape diagonally.',
    boardSize: 9,
    goalMode: 'crown_then_opposite',
    spawnMode: 'corners',
    wallsPerPlayer: { 2: 8, 3: 6, 4: 5 },
    presetWalls: [
      ...sym4(9, 1, 2, 'V'),
      ...sym4(9, 2, 1, 'H'),
    ],
    difficulty: 'Master',
  },
];

export function getLevelById(levelId: string): LevelConfig {
  return LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
}
