const STORAGE_KEY = 'desi_gali_progress_v1';

export interface StoredProgress {
  clearedLevels: string[];
  wins: number;
  matchesPlayed: number;
  playerName: string;
}

const DEFAULT_PROGRESS: StoredProgress = {
  clearedLevels: [],
  wins: 0,
  matchesPlayed: 0,
  playerName: 'Player 1',
};

export function loadProgress(): StoredProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    return {
      clearedLevels: Array.isArray(parsed.clearedLevels) ? parsed.clearedLevels : [],
      wins: typeof parsed.wins === 'number' ? parsed.wins : 0,
      matchesPlayed: typeof parsed.matchesPlayed === 'number' ? parsed.matchesPlayed : 0,
      playerName: typeof parsed.playerName === 'string' && parsed.playerName.trim() ? parsed.playerName : 'Player 1',
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(next: StoredProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}
