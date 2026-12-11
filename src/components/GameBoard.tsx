import React, { useMemo, useRef, useState } from 'react';
import {
  coordsEqual,
  getBoardDimensions,
  getCurrentPlayer,
  getTileGoalVisual,
  getValidPawnMoves,
  isCenterCrownCoord,
  validateWallPlacement,
} from '../game/engine';
import {
  Coord,
  MatchState,
  Orientation,
  PLAYER_PALETTES,
  PlayerSide,
  Wall,
} from '../game/types';
import { CrownIcon, PawnToken } from './Icons';

export interface GameBoardProps {
  state: MatchState;
  interactionMode: 'auto' | 'move' | 'wall';
  wallOrientation?: Orientation;
  stagedWall?: Omit<Wall, 'owner'> | null;
  canLocalAct: boolean;
  previewOnly?: boolean;
  onMovePawn?: (to: Coord) => void;
  onPlaceWall?: (wall: Omit<Wall, 'owner'>) => void;
  onStageWall?: (wall: Omit<Wall, 'owner'> | null) => void;
  onInvalidFeedback?: (reason: string) => void;
  onHoverWallReason?: (reason: string | null) => void;
}

function buildGrooveTracks(count: number): string {
  const tracks: string[] = [];
  for (let i = 0; i < count; i++) {
    tracks.push('minmax(0, 1fr)');
    if (i < count - 1) tracks.push('minmax(0, 0.28fr)');
  }
  return tracks.join(' ');
}

export function GameBoard({
  state,
  interactionMode,
  stagedWall = null,
  canLocalAct,
  previewOnly = false,
  onMovePawn,
  onPlaceWall,
  onStageWall,
  onInvalidFeedback,
  onHoverWallReason,
}: GameBoardProps) {
  const [hoveredWall, setHoveredWall] = useState<Omit<Wall, 'owner'> | null>(null);
  const lastPointerTypeRef = useRef<string>('mouse');

  const dims = getBoardDimensions(state);
  const { rows, cols } = dims;
  const activePlayer = getCurrentPlayer(state);
  const hasEvenDim = rows % 2 === 0 || cols % 2 === 0;
  const centerRowStart = (rows % 2 === 0 ? rows / 2 - 1 : Math.floor(rows / 2)) * 2 + 1;
  const centerColStart = (cols % 2 === 0 ? cols / 2 - 1 : Math.floor(cols / 2)) * 2 + 1;
  const centerRowSpan = rows % 2 === 0 ? 3 : 1;
  const centerColSpan = cols % 2 === 0 ? 3 : 1;

  const validMoves = useMemo(() => {
    if (previewOnly || !canLocalAct || state.winnerId !== null) return [];
    if (interactionMode === 'wall') return [];
    return getValidPawnMoves(state, activePlayer.id);
  }, [state, activePlayer.id, canLocalAct, interactionMode, previewOnly]);

  const validMoveSet = useMemo(
    () => new Set(validMoves.map((m) => `${m.r},${m.c}`)),
    [validMoves]
  );

  const previewCandidate = hoveredWall ?? stagedWall;

  const previewValidation = useMemo(() => {
    if (!previewCandidate || previewOnly || !canLocalAct || state.winnerId !== null) return null;
    if (interactionMode === 'move') return null;
    return validateWallPlacement(state, activePlayer.id, previewCandidate);
  }, [previewCandidate, state, activePlayer.id, canLocalAct, interactionMode, previewOnly]);

  const updateHoveredWall = (wall: Omit<Wall, 'owner'> | null) => {
    setHoveredWall(wall);
    if (!wall || previewOnly || !canLocalAct || state.winnerId !== null || interactionMode === 'move') {
      onHoverWallReason?.(null);
      return;
    }
    const res = validateWallPlacement(state, activePlayer.id, wall);
    onHoverWallReason?.(res.valid ? null : res.reason ?? 'Illegal wall placement.');
  };

  const activeSidesSet = useMemo(() => new Set(state.players.map((p) => p.id)), [state.players]);

  const gridColsTemplate = useMemo(() => buildGrooveTracks(cols), [cols]);
  const gridRowsTemplate = useMemo(() => buildGrooveTracks(rows), [rows]);

  const handleWallTriggerClick = (r: number, c: number, orientation: Orientation) => {
    if (previewOnly || !canLocalAct || state.winnerId !== null) return;
    const candidate: Omit<Wall, 'owner'> = { r, c, orientation };
    const check = validateWallPlacement(state, activePlayer.id, candidate);

    const isSameStaged =
      stagedWall &&
      stagedWall.r === candidate.r &&
      stagedWall.c === candidate.c &&
      stagedWall.orientation === candidate.orientation;

    // On touch devices, stage the stick preview on 1st tap so mobile players can aim accurately
    // and either tap the same groove again or tap the "Place Stick" confirm button.
    if (lastPointerTypeRef.current === 'touch' && onStageWall && !isSameStaged) {
      if (!check.valid) {
        onStageWall(null);
        onInvalidFeedback?.(check.reason || 'Illegal wall placement.');
        return;
      }
      onStageWall(candidate);
      return;
    }

    if (!check.valid) {
      updateHoveredWall(null);
      onStageWall?.(null);
      onInvalidFeedback?.(check.reason || 'Illegal wall placement.');
      return;
    }

    updateHoveredWall(null);
    onStageWall?.(null);
    onPlaceWall?.(candidate);
  };

  const canInteractGrooves =
    !previewOnly &&
    canLocalAct &&
    state.winnerId === null &&
    interactionMode !== 'move' &&
    (state.unlimitedSticks || activePlayer.wallsLeft > 0);

  const showGrooveGuides = canInteractGrooves && interactionMode === 'wall';

  return (
    <div
      className="relative w-full select-none"
      style={{ aspectRatio: `${cols} / ${rows}` }}
      onMouseLeave={() => updateHoveredWall(null)}
      data-testid={previewOnly ? 'preview-board' : 'game-board'}
      data-board-dims={`${cols}x${rows}`}
    >
      {/* 4 Diagonal Masking Tape Strips at Board Corners */}
      <div
        aria-hidden="true"
        className="masking-tape pointer-events-none absolute -top-1 -left-2.5 sm:-top-2 sm:-left-3.5 w-10 sm:w-16 h-3 sm:h-4.5 -rotate-45 z-30 rounded-[2px]"
      />
      <div
        aria-hidden="true"
        className="masking-tape pointer-events-none absolute -top-1 -right-2.5 sm:-top-2 sm:-right-3.5 w-10 sm:w-16 h-3 sm:h-4.5 rotate-45 z-30 rounded-[2px]"
      />
      <div
        aria-hidden="true"
        className="masking-tape pointer-events-none absolute -bottom-1 -left-2.5 sm:-bottom-2 sm:-left-3.5 w-10 sm:w-16 h-3 sm:h-4.5 rotate-45 z-30 rounded-[2px]"
      />
      <div
        aria-hidden="true"
        className="masking-tape pointer-events-none absolute -bottom-1 -right-2.5 sm:-bottom-2 sm:-right-3.5 w-10 sm:w-16 h-3 sm:h-4.5 -rotate-45 z-30 rounded-[2px]"
      />

      {/* Ivory Paper Board Sheet */}
      <div className="board-paper-sheet relative w-full h-full rounded-[6px] p-[3%] sm:p-[3.3%]">
        {/* Main alternating Tile / Groove CSS Grid */}
        <div
          className="relative w-full h-full grid"
          style={{
            gridTemplateColumns: gridColsTemplate,
            gridTemplateRows: gridRowsTemplate,
          }}
        >
          {/* 1. Render rows x cols Recessed Tiles */}
          {Array.from({ length: rows * cols }).map((_, idx) => {
            const r = Math.floor(idx / cols);
            const c = idx % cols;
            const key = `${r},${c}`;
            const isValidMove = validMoveSet.has(key);
            const pawn = state.players.find((p) => !p.finished && p.pos.r === r && p.pos.c === c);
            const isCenterCell = isCenterCrownCoord({ r, c }, dims);
            const isUnclaimedCrown =
              !hasEvenDim &&
              state.crownPos !== null &&
              coordsEqual(state.crownPos, { r, c });
            const { background, isCornerTarget, isFinishRow } = getTileGoalVisual(
              r,
              c,
              dims,
              state.goalMode,
              activeSidesSet,
              state.spawnMode ?? 'edges'
            );
            const isTwoColorCorner = background.includes('gradient');
            const isLastMoveTarget =
              state.lastAction?.type === 'move' &&
              state.lastAction.to &&
              coordsEqual(state.lastAction.to, { r, c });

            return (
              <button
                key={`tile-${key}`}
                type="button"
                disabled={previewOnly || !isValidMove}
                aria-label={
                  isValidMove
                    ? `Move ${activePlayer.name} to row ${r + 1}, column ${c + 1}`
                    : `Tile row ${r + 1}, column ${c + 1}`
                }
                data-tile={`${r}-${c}`}
                data-two-color-corner={isTwoColorCorner ? 'true' : undefined}
                data-corner-target={isCornerTarget ? 'true' : undefined}
                data-finish-row={isFinishRow ? 'true' : undefined}
                data-valid-move={isValidMove ? 'true' : undefined}
                onClick={() => {
                  if (isValidMove) onMovePawn?.({ r, c });
                }}
                style={{
                  gridRow: r * 2 + 1,
                  gridColumn: c * 2 + 1,
                  background,
                }}
                className={`board-tile relative flex items-center justify-center rounded-[16%] transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1e5ef3] ${
                  isValidMove
                    ? 'cursor-pointer hover:scale-[1.04] z-10'
                    : 'cursor-default'
                }`}
              >
                {/* Top Finish Row Accent for Bottom-to-Top Race Mode */}
                {isFinishRow && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-[12%] top-[8%] h-[3px] rounded-full bg-[#15803d]/65 pointer-events-none"
                  />
                )}

                {/* Center Crown emblem ring when level uses Center Crown */}
                {isCenterCell &&
                  (state.goalMode === 'crown' || state.goalMode === 'crown_then_opposite') && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-[10%] rounded-[14%] border border-[#c79325]/55 pointer-events-none"
                    />
                  )}

                {/* Corner-Only Mode Target Square Indicator */}
                {isCornerTarget && !pawn && !isValidMove && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-[14%] rounded-[18%] border-2 border-dashed border-[#44403c]/45 flex items-center justify-center pointer-events-none"
                  >
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rotate-45 rounded-[1px] bg-[#292524]/45" />
                  </span>
                )}

                {/* Last move subtle highlight */}
                {isLastMoveTarget && !pawn && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-1 rounded-[14%] border border-dashed border-[#8a7d6d]/50 pointer-events-none"
                  />
                )}

                {/* Valid Move Affordance Dot + Ring */}
                {isValidMove && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-[16%] rounded-full flex items-center justify-center transition-transform duration-150"
                    style={{
                      backgroundColor: `${activePlayer.color}22`,
                      border: `2px dashed ${activePlayer.color}`,
                    }}
                  >
                    <span
                      className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full"
                      style={{ backgroundColor: activePlayer.color }}
                    />
                  </span>
                )}

                {/* Unclaimed Center Crown on odd-by-odd boards */}
                {isUnclaimedCrown && !pawn && (
                  <div
                    className="w-[72%] h-[72%] flex items-center justify-center animate-crown-float pointer-events-none z-10"
                    data-testid="center-crown"
                  >
                    <CrownIcon className="w-full h-full drop-shadow-[0_2px_3px_rgba(113,63,18,0.45)]" />
                  </div>
                )}

                {/* Pawn Token */}
                {pawn && (
                  <div className="w-full h-full flex items-center justify-center z-20 pointer-events-none">
                    <PawnToken
                      side={pawn.id}
                      hasCrown={pawn.hasCrown}
                      isActive={!previewOnly && pawn.id === activePlayer.id && state.winnerId === null}
                    />
                  </div>
                )}
              </button>
            );
          })}

          {/* Centered Floating Crown when either board dimension is even (e.g. 10x10) */}
          {hasEvenDim &&
            state.crownPos !== null &&
            (state.goalMode === 'crown' || state.goalMode === 'crown_then_opposite') && (
              <div
                style={{
                  gridRow: `${centerRowStart} / span ${centerRowSpan}`,
                  gridColumn: `${centerColStart} / span ${centerColSpan}`,
                }}
                className="pointer-events-none z-15 flex items-center justify-center"
                data-testid="center-crown"
              >
                <div className="w-[38%] h-[38%] animate-crown-float flex items-center justify-center">
                  <CrownIcon className="w-full h-full drop-shadow-[0_3px_4px_rgba(113,63,18,0.48)]" />
                </div>
              </div>
            )}

          {/* 2A. Direct Horizontal Groove Triggers (r: 0..rows-2, c: 0..cols-1, clamped to cols-2) */}
          {canInteractGrooves &&
            Array.from({ length: (rows - 1) * cols }).map((_, idx) => {
              const r = Math.floor(idx / cols);
              const rawC = idx % cols;
              const clampedC = Math.min(rawC, cols - 2);
              return (
                <button
                  key={`groove-h-${r}-${rawC}`}
                  type="button"
                  aria-label={`Place horizontal wall at row ${r + 1}, column ${clampedC + 1}`}
                  data-wall-slot={`H-${r}-${rawC}`}
                  onPointerDown={(e) => {
                    lastPointerTypeRef.current = e.pointerType || 'mouse';
                  }}
                  onMouseEnter={() =>
                    updateHoveredWall({ r, c: clampedC, orientation: 'H' })
                  }
                  onFocus={() => updateHoveredWall({ r, c: clampedC, orientation: 'H' })}
                  onClick={() => handleWallTriggerClick(r, clampedC, 'H')}
                  style={{
                    gridRow: r * 2 + 2,
                    gridColumn: rawC * 2 + 1,
                  }}
                  className={`z-20 cursor-pointer rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-[#1e5ef3] ${
                    showGrooveGuides
                      ? 'bg-[#7c6a56]/18 hover:bg-[#7c6a56]/35'
                      : 'bg-transparent hover:bg-black/8'
                  }`}
                />
              );
            })}

          {/* 2B. Direct Vertical Groove Triggers (r: 0..rows-1, c: 0..cols-2, clamped to rows-2) */}
          {canInteractGrooves &&
            Array.from({ length: rows * (cols - 1) }).map((_, idx) => {
              const rawR = Math.floor(idx / (cols - 1));
              const c = idx % (cols - 1);
              const clampedR = Math.min(rawR, rows - 2);
              return (
                <button
                  key={`groove-v-${rawR}-${c}`}
                  type="button"
                  aria-label={`Place vertical wall at row ${clampedR + 1}, column ${c + 1}`}
                  data-wall-slot={`V-${rawR}-${c}`}
                  onPointerDown={(e) => {
                    lastPointerTypeRef.current = e.pointerType || 'mouse';
                  }}
                  onMouseEnter={() =>
                    updateHoveredWall({ r: clampedR, c, orientation: 'V' })
                  }
                  onFocus={() => updateHoveredWall({ r: clampedR, c, orientation: 'V' })}
                  onClick={() => handleWallTriggerClick(clampedR, c, 'V')}
                  style={{
                    gridRow: rawR * 2 + 1,
                    gridColumn: c * 2 + 2,
                  }}
                  className={`z-20 cursor-pointer rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-[#1e5ef3] ${
                    showGrooveGuides
                      ? 'bg-[#7c6a56]/18 hover:bg-[#7c6a56]/35'
                      : 'bg-transparent hover:bg-black/8'
                  }`}
                />
              );
            })}

          {/* 3. Placed Walls (Player Walls + Preset Stone Walls) */}
          {state.walls.map((w, idx) => {
            const isStone = w.owner === 'stone';
            const fillColor = isStone ? '#44403c' : PLAYER_PALETTES[w.owner as PlayerSide].wallFill;
            const borderColor = isStone ? '#292524' : PLAYER_PALETTES[w.owner as PlayerSide].dark;
            const isHorizontal = w.orientation === 'H';

            return (
              <div
                key={`wall-${w.orientation}-${w.r}-${w.c}-${idx}`}
                data-placed-wall={`${w.orientation}-${w.r}-${w.c}`}
                style={{
                  gridRow: isHorizontal ? w.r * 2 + 2 : `${w.r * 2 + 1} / span 3`,
                  gridColumn: isHorizontal ? `${w.c * 2 + 1} / span 3` : w.c * 2 + 2,
                }}
                className="pointer-events-none z-25 flex items-center justify-center animate-wall-snap"
              >
                <div
                  style={{
                    backgroundColor: fillColor,
                    borderColor: borderColor,
                  }}
                  className={`rounded-full border shadow-[0_2px_4px_rgba(0,0,0,0.32)] ${
                    isHorizontal ? 'w-[96%] h-[76%]' : 'h-[96%] w-[76%]'
                  }`}
                />
              </div>
            );
          })}

          {/* 4. Hovered or Touch-Staged Ghost Wall Preview */}
          {previewCandidate && previewValidation && canInteractGrooves && (
            <div
              data-testid="ghost-wall-preview"
              style={{
                gridRow:
                  previewCandidate.orientation === 'H'
                    ? previewCandidate.r * 2 + 2
                    : `${previewCandidate.r * 2 + 1} / span 3`,
                gridColumn:
                  previewCandidate.orientation === 'H'
                    ? `${previewCandidate.c * 2 + 1} / span 3`
                    : previewCandidate.c * 2 + 2,
              }}
              className="pointer-events-none z-30 flex items-center justify-center"
            >
              <div
                style={{
                  backgroundColor: previewValidation.valid
                    ? `${activePlayer.color}bb`
                    : 'rgba(220, 38, 38, 0.35)',
                  borderColor: previewValidation.valid ? activePlayer.darkColor : '#dc2626',
                }}
                className={`rounded-full border-2 shadow-sm ${
                  previewValidation.valid ? 'border-solid' : 'border-dashed'
                } ${previewCandidate.orientation === 'H' ? 'w-[96%] h-[76%]' : 'h-[96%] w-[76%]'}`}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
