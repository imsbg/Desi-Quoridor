import { Wall } from './types';

export interface WallHistoryState {
  snapshots: Wall[][];
  index: number;
}

function cloneWalls(walls: Wall[]): Wall[] {
  return walls.map((w) => ({ ...w }));
}

export function createWallHistory(initialWalls: Wall[] = []): WallHistoryState {
  return {
    snapshots: [cloneWalls(initialWalls)],
    index: 0,
  };
}

export function getCurrentWalls(history: WallHistoryState): Wall[] {
  return history.snapshots[history.index] ?? [];
}

export function canUndoWallHistory(history: WallHistoryState): boolean {
  return history.index > 0;
}

export function canRedoWallHistory(history: WallHistoryState): boolean {
  return history.index < history.snapshots.length - 1;
}

export function pushWallHistory(
  history: WallHistoryState,
  nextWalls: Wall[],
  maxSteps = 80
): WallHistoryState {
  const truncated = history.snapshots.slice(0, history.index + 1);
  truncated.push(cloneWalls(nextWalls));
  if (truncated.length > maxSteps) {
    truncated.shift();
  }
  return {
    snapshots: truncated,
    index: truncated.length - 1,
  };
}

export function undoWallHistory(history: WallHistoryState): WallHistoryState {
  if (!canUndoWallHistory(history)) return history;
  return {
    ...history,
    index: history.index - 1,
  };
}

export function redoWallHistory(history: WallHistoryState): WallHistoryState {
  if (!canRedoWallHistory(history)) return history;
  return {
    ...history,
    index: history.index + 1,
  };
}
