import { validateCustomBoardWalls } from './engine';
import { CUSTOM_LEVEL_ID } from './levels';
import { CustomBoardConfig, GoalMode, SpawnMode, Wall } from './types';

export const DESI_QUORIDOR_WEBSITE_URL = 'https://imsbg.github.io/';
export const DESI_GAMES_HOME_URL = 'https://imsbg.github.io/desigames/';
export const DESI_QUORIDOR_AUTHOR = 'Sandeep Biswal G';

const MULTI_BOARDS_STORAGE_KEY = 'desi_quoridor_custom_boards_v1';
const LEGACY_SINGLE_BOARD_KEY = 'desi_gali_custom_board_v1';

export interface SavedCustomBoard extends CustomBoardConfig {
  id: string;
  updatedAt: number;
}

export interface CustomBoardJsonEnvelope {
  format: 'desi-quoridor-board';
  version: 1;
  website: string;
  homeUrl: string;
  author: string;
  exportedAt: string;
  board: {
    name: string;
    boardSize: 7 | 9 | 10;
    boardRows?: number;
    boardCols?: number;
    goalMode: GoalMode;
    spawnMode?: SpawnMode;
    presetWalls: Wall[];
  };
}

export function createCustomBoardId(): string {
  return `cb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function makeCustomSelectionId(boardId: string): string {
  return `${CUSTOM_LEVEL_ID}:${boardId}`;
}

export function isCustomSelectionId(levelId: string): boolean {
  return levelId === CUSTOM_LEVEL_ID || levelId.startsWith(`${CUSTOM_LEVEL_ID}:`);
}

export function extractCustomBoardId(levelId: string): string | null {
  if (!levelId.startsWith(`${CUSTOM_LEVEL_ID}:`)) return null;
  return levelId.slice(CUSTOM_LEVEL_ID.length + 1) || null;
}

function isValidWallEntry(w: unknown): w is Wall {
  if (!w || typeof w !== 'object') return false;
  const obj = w as Record<string, unknown>;
  return (
    typeof obj.r === 'number' &&
    Number.isInteger(obj.r) &&
    typeof obj.c === 'number' &&
    Number.isInteger(obj.c) &&
    (obj.orientation === 'H' || obj.orientation === 'V')
  );
}

function sanitizeBoardConfig(raw: unknown): SavedCustomBoard | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const boardSize = obj.boardSize;
  if (boardSize !== 7 && boardSize !== 9 && boardSize !== 10) return null;

  const rawRows = typeof obj.boardRows === 'number' ? obj.boardRows : boardSize;
  const rawCols = typeof obj.boardCols === 'number' ? obj.boardCols : boardSize;
  const isValidSquare = rawRows === boardSize && rawCols === boardSize;
  const isValid9x13 = boardSize === 9 && rawCols === 9 && rawRows === 13;
  if (!isValidSquare && !isValid9x13) return null;

  const goalMode = obj.goalMode;
  if (
    goalMode !== 'opposite' &&
    goalMode !== 'bottom_to_top' &&
    goalMode !== 'crown' &&
    goalMode !== 'crown_then_opposite' &&
    goalMode !== 'corner'
  ) {
    return null;
  }

  const spawnMode: SpawnMode =
    goalMode === 'bottom_to_top'
      ? 'edges'
      : obj.spawnMode === 'corners'
      ? 'corners'
      : 'edges';

  if (!Array.isArray(obj.presetWalls)) return null;
  const cleanWalls: Wall[] = [];
  for (const w of obj.presetWalls) {
    if (!isValidWallEntry(w)) return null;
    cleanWalls.push({ r: w.r, c: w.c, orientation: w.orientation, owner: 'stone' });
  }

  const check = validateCustomBoardWalls(
    { rows: rawRows, cols: rawCols },
    goalMode,
    cleanWalls,
    spawnMode
  );
  if (!check.valid) return null;

  const name =
    typeof obj.name === 'string' && obj.name.trim()
      ? obj.name.trim().slice(0, 32)
      : 'My Desi Arena';

  return {
    id:
      typeof obj.id === 'string' && obj.id.trim()
        ? obj.id.trim()
        : createCustomBoardId(),
    name,
    boardSize,
    boardRows: rawRows,
    boardCols: rawCols,
    goalMode,
    spawnMode,
    presetWalls: cleanWalls,
    sourceWebsite:
      typeof obj.sourceWebsite === 'string' && obj.sourceWebsite.trim()
        ? obj.sourceWebsite.trim()
        : DESI_QUORIDOR_WEBSITE_URL,
    author:
      typeof obj.author === 'string' && obj.author.trim()
        ? obj.author.trim()
        : DESI_QUORIDOR_AUTHOR,
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : Date.now(),
  };
}

export function loadSavedCustomBoards(): SavedCustomBoard[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(MULTI_BOARDS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => sanitizeBoardConfig(item))
          .filter((item): item is SavedCustomBoard => item !== null);
      }
    }

    // Migrate legacy single custom board if present
    const legacyRaw = localStorage.getItem(LEGACY_SINGLE_BOARD_KEY);
    if (legacyRaw) {
      const legacyParsed = sanitizeBoardConfig(JSON.parse(legacyRaw));
      if (legacyParsed) {
        const migrated = [legacyParsed];
        saveCustomBoardsList(migrated);
        return migrated;
      }
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

export function saveCustomBoardsList(boards: SavedCustomBoard[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(MULTI_BOARDS_STORAGE_KEY, JSON.stringify(boards));
  } catch {
    // ignore storage errors
  }
}

export function upsertSavedCustomBoard(
  existing: SavedCustomBoard[],
  board: CustomBoardConfig
): { list: SavedCustomBoard[]; saved: SavedCustomBoard } {
  const boardRows = board.boardRows ?? board.boardSize;
  const boardCols = board.boardCols ?? board.boardSize;
  const spawnMode: SpawnMode =
    board.goalMode === 'bottom_to_top'
      ? 'edges'
      : board.spawnMode === 'corners'
      ? 'corners'
      : 'edges';
  const saved: SavedCustomBoard = {
    id: board.id || createCustomBoardId(),
    name: board.name.trim() || 'My Desi Arena',
    boardSize: board.boardSize,
    boardRows,
    boardCols,
    goalMode: board.goalMode,
    spawnMode,
    presetWalls: board.presetWalls.map((w) => ({
      r: w.r,
      c: w.c,
      orientation: w.orientation,
      owner: 'stone',
    })),
    sourceWebsite: board.sourceWebsite || DESI_QUORIDOR_WEBSITE_URL,
    author: board.author || DESI_QUORIDOR_AUTHOR,
    updatedAt: Date.now(),
  };

  const idx = existing.findIndex((b) => b.id === saved.id);
  const list =
    idx >= 0
      ? existing.map((b, i) => (i === idx ? saved : b))
      : [saved, ...existing];
  saveCustomBoardsList(list);
  return { list, saved };
}

export function deleteSavedCustomBoard(
  existing: SavedCustomBoard[],
  boardId: string
): SavedCustomBoard[] {
  const list = existing.filter((b) => b.id !== boardId);
  saveCustomBoardsList(list);
  return list;
}

/**
 * Serializes a custom board into a portable JSON string stamped with
 * https://imsbg.github.io/ so players opening the file can verify the game URL & maker.
 */
export function exportCustomBoardToJson(board: CustomBoardConfig): string {
  const boardRows = board.boardRows ?? board.boardSize;
  const boardCols = board.boardCols ?? board.boardSize;
  const envelope: CustomBoardJsonEnvelope = {
    format: 'desi-quoridor-board',
    version: 1,
    website: DESI_QUORIDOR_WEBSITE_URL,
    homeUrl: DESI_GAMES_HOME_URL,
    author: DESI_QUORIDOR_AUTHOR,
    exportedAt: new Date().toISOString(),
    board: {
      name: board.name.trim() || 'My Desi Arena',
      boardSize: board.boardSize,
      boardRows,
      boardCols,
      goalMode: board.goalMode,
      spawnMode: board.goalMode === 'bottom_to_top' ? 'edges' : board.spawnMode ?? 'edges',
      presetWalls: board.presetWalls.map((w) => ({
        r: w.r,
        c: w.c,
        orientation: w.orientation,
        owner: 'stone',
      })),
    },
  };
  return JSON.stringify(envelope, null, 2);
}

/**
 * Parses and strictly validates an uploaded custom board JSON string.
 * Supports both wrapped envelope format (`board` + `website`) and direct board JSON.
 */
export function parseAndValidateCustomBoardJson(
  rawJson: string
): { valid: true; board: SavedCustomBoard } | { valid: false; reason: string } {
  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      return { valid: false, reason: 'Invalid JSON structure.' };
    }

    const rawBoard =
      parsed.board && typeof parsed.board === 'object'
        ? (parsed.board as Record<string, unknown>)
        : parsed;

    const website =
      typeof parsed.website === 'string' && parsed.website.trim()
        ? parsed.website.trim()
        : DESI_QUORIDOR_WEBSITE_URL;
    const author =
      typeof parsed.author === 'string' && parsed.author.trim()
        ? parsed.author.trim()
        : DESI_QUORIDOR_AUTHOR;

    const sanitized = sanitizeBoardConfig({
      ...rawBoard,
      id: createCustomBoardId(),
      sourceWebsite: website,
      author,
      updatedAt: Date.now(),
    });

    if (!sanitized) {
      return {
        valid: false,
        reason: 'Board walls or paths are invalid or seal a player path.',
      };
    }

    return { valid: true, board: sanitized };
  } catch {
    return { valid: false, reason: 'Could not parse JSON file.' };
  }
}
