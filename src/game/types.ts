export type PlayerSide = 'south' | 'west' | 'north' | 'east';

export type PlayerCount = 2 | 3 | 4;

export type Orientation = 'H' | 'V';

export type GoalMode = 'opposite' | 'bottom_to_top' | 'crown' | 'crown_then_opposite' | 'corner';

export type SpawnMode = 'edges' | 'corners';

export interface BoardDimensions {
  rows: number;
  cols: number;
}

export type SeatControl = 'human' | 'bot' | 'remote';

export type StickLimitSetting = 'default' | 'unlimited' | number;

export type BotDifficulty = 'easy' | 'smart' | 'master';

export type StartingSideSetting = 'random' | PlayerSide;

export interface Coord {
  r: number;
  c: number;
}

export interface Wall {
  r: number;
  c: number;
  orientation: Orientation;
  owner: PlayerSide | 'stone';
}

export interface CustomBoardConfig {
  id?: string;
  name: string;
  boardSize: 7 | 9 | 10;
  boardRows?: number;
  boardCols?: number;
  goalMode: GoalMode;
  spawnMode?: SpawnMode;
  presetWalls: Wall[];
  sourceWebsite?: string;
  author?: string;
  updatedAt?: number;
}

export interface PlayerState {
  id: PlayerSide;
  name: string;
  color: string;
  darkColor: string;
  goalTint: string;
  pos: Coord;
  wallsLeft: number;
  control: SeatControl;
  hasCrown: boolean;
  movesMade: number;
  finished: boolean;
  finishRank: number | null;
}

export interface LevelConfig {
  id: string;
  index: number;
  name: string;
  subtitle: string;
  boardSize: number;
  boardRows?: number;
  boardCols?: number;
  goalMode: GoalMode;
  spawnMode?: SpawnMode;
  wallsPerPlayer: Record<PlayerCount, number>;
  presetWalls: Wall[];
  difficulty: 'Classic' | 'Tactical' | 'Master';
}

export type GameAction =
  | { type: 'move'; playerId: PlayerSide; to: Coord }
  | { type: 'wall'; playerId: PlayerSide; wall: Omit<Wall, 'owner'> };

export interface LastActionInfo {
  type: 'move' | 'wall';
  playerId: PlayerSide;
  to?: Coord;
  wall?: Wall;
  stoleCrown?: boolean;
  claimedCrown?: boolean;
  finishedRank?: number;
}

export interface MatchState {
  levelId: string;
  customBoardId?: string | null;
  customBoardName?: string | null;
  boardSize: number;
  boardRows?: number;
  boardCols?: number;
  goalMode: GoalMode;
  spawnMode?: SpawnMode;
  players: PlayerState[];
  walls: Wall[];
  currentTurnIndex: number;
  startingSide?: PlayerSide;
  turnCount: number;
  stickLimit: StickLimitSetting;
  unlimitedSticks: boolean;
  crownPos: Coord | null;
  crownHolderId: PlayerSide | null;
  rankings: PlayerSide[];
  winnerId: PlayerSide | null;
  winReason: string | null;
  lastAction: LastActionInfo | null;
  startedAt: number;
  recentStateKeys?: string[];
  playerPosHistory?: Partial<Record<PlayerSide, Coord[]>>;
}

export interface SeatSetup {
  side: PlayerSide;
  name: string;
  control: SeatControl;
  peerId?: string;
}

export interface PlayerPalette {
  id: PlayerSide;
  label: string;
  defaultName: string;
  fill: string;
  highlight: string;
  dark: string;
  wallFill: string;
  goalBg: string;
  goalBorder: string;
  badgeText: string;
}

export const PLAYER_PALETTES: Record<PlayerSide, PlayerPalette> = {
  south: {
    id: 'south',
    label: 'Blue (Bottom)',
    defaultName: 'Blue',
    fill: '#1e5ef3',
    highlight: '#6395ff',
    dark: '#133b9e',
    wallFill: '#1e5ef3',
    goalBg: '#cfd8e5',
    goalBorder: '#b2c2d8',
    badgeText: '#133b9e',
  },
  north: {
    id: 'north',
    label: 'Red (Top)',
    defaultName: 'Red',
    fill: '#e33429',
    highlight: '#ff7066',
    dark: '#9b1c14',
    wallFill: '#e33429',
    goalBg: '#e4d1cc',
    goalBorder: '#d4b8b1',
    badgeText: '#9b1c14',
  },
  west: {
    id: 'west',
    label: 'Green (Left)',
    defaultName: 'Green',
    fill: '#149254',
    highlight: '#47c986',
    dark: '#0c5c34',
    wallFill: '#149254',
    goalBg: '#cce2d5',
    goalBorder: '#accfb9',
    badgeText: '#0c5c34',
  },
  east: {
    id: 'east',
    label: 'Orange (Right)',
    defaultName: 'Orange',
    fill: '#d97706',
    highlight: '#fbbf24',
    dark: '#92400e',
    wallFill: '#d97706',
    goalBg: '#ebd9be',
    goalBorder: '#dcc099',
    badgeText: '#92400e',
  },
};
