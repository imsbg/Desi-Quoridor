import React, { useMemo, useState } from 'react';
import {
  coordsEqual,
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
  wallOrientation: Orientation;
  canLocalAct: boolean;
  previewOnly?: boolean;
  onMovePawn?: (to: Coord) => void;
  onPlaceWall?: (wall: Omit<Wall, 'owner'>) => void;
  onInvalidFeedback?: (reason: string) => void;
  onHoverWallReason?: (reason: string | null) => void;
}

export function GameBoard({
  state,
  interactionMode,
  wallOrientation,
  canLocalAct,
  previewOnly = false,
  onMovePawn,
  onPlaceWall,
  onInvalidFeedback,
  onHoverWallReason,
}: GameBoardProps) {
  const [hoveredWall, setHoveredWall] = useState<Omit<Wall, 'owner'> | null>(null);

  const N = state.boardSize;
  const activePlayer = getCurrentPlayer(state);
  const isEvenBoard = N % 2 === 0;
  const evenLo = N / 2 - 1;

  const validMoves = useMemo(() => {
    if (previewOnly || !canLocalAct || state.winnerId !== null) return [];
    if (interactionMode === 'wall') return [];
    return getValidPawnMoves(state, activePlayer.id);
  }, [state, activePlayer.id, canLocalAct, interactionMode, previewOnly]);

  const validMoveSet = useMemo(
    () => new Set(validMoves.map((m) => `${m.r},${m.c}`)),
    [validMoves]
  );

  const hoveredValidation = useMemo(() => {
    if (!hoveredWall || previewOnly || !canLocalAct || state.winnerId !== null) return null;
    if (interactionMode === 'move') return null;
    return validateWallPlacement(state, activePlayer.id, hoveredWall);
  }, [hoveredWall, state, activePlayer.id, canLocalAct, interactionMode, previewOnly]);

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

  const gridTemplate = useMemo(() => {
    const tracks: string[] = [];
    for (let i = 0; i < N; i++) {
      tracks.push('minmax(0, 1fr)');
      if (i < N - 1) tracks.push('minmax(0, 0.27fr)');
    }
    return tracks.join(' ');
  }, [N]);

  const handleWallClick = (r: number, c: number, orientation: Orientation) => {
    if (previewOnly || !canLocalAct || state.winnerId !== null) return;
    const candidate = { r, c, orientation };
    const check = validateWallPlacement(state, activePlayer.id, candidate);
    if (!check.valid) {
      updateHoveredWall(null);
      onInvalidFeedback?.(check.reason || 'Illegal wall placement.');
      return;
    }
    updateHoveredWall(null);
    onPlaceWall?.(candidate);
  };

  const canInteractGrooves =
    !previewOnly &&
    canLocalAct &&
    state.winnerId === null &&
    interactionMode !== 'move' &&
    (state.unlimitedSticks || activePlayer.wallsLeft > 0);

  return (
    <div
      className="relative w-full aspect-square select-none"
      onMouseLeave={() => updateHoveredWall(null)}
      data-testid={previewOnly ? 'preview-board' : 'game-board'}
    >
      {/* 4 Diagonal Masking Tape Strips at Board Corners (matching visual reference) */}
      <div
        aria-hidden="true"
        className="masking-tape pointer-events-none absolute -top-1 -left-2.5 sm:-top-2 sm:-left-3.5 w-11 sm:w-18 h-3.5 sm:h-5 -rotate-45 z-30 rounded-[2px]"
      />
      <div
        aria-hidden="true"
        className="masking-tape pointer-events-none absolute -top-1 -right-2.5 sm:-top-2 sm:-right-3.5 w-11 sm:w-18 h-3.5 sm:h-5 rotate-45 z-30 rounded-[2px]"
      />
      <div
        aria-hidden="true"
        className="masking-tape pointer-events-none absolute -bottom-1 -left-2.5 sm:-bottom-2 sm:-left-3.5 w-11 sm:w-18 h-3.5 sm:h-5 rotate-45 z-30 rounded-[2px]"
      />
      <div
        aria-hidden="true"
        className="masking-tape pointer-events-none absolute -bottom-1 -right-2.5 sm:-bottom-2 sm:-right-3.5 w-11 sm:w-18 h-3.5 sm:h-5 -rotate-45 z-30 rounded-[2px]"
      />

      {/* Ivory Paper Board Sheet */}
      <div className="board-paper-sheet relative w-full h-full rounded-[6px] p-[3.2%] sm:p-[3.5%]">
        {/* Main alternating Tile / Groove CSS Grid */}
        <div
          className="relative w-full h-full grid"
          style={{
            gridTemplateColumns: gridTemplate,
            gridTemplateRows: gridTemplate,
          }}
        >
          {/* 1. Render N x N Recessed Tiles */}
          {Array.from({ length: N * N }).map((_, idx) => {
            const r = Math.floor(idx / N);
            const c = idx % N;
            const key = `${r},${c}`;
            const isValidMove = validMoveSet.has(key);
            const pawn = state.players.find((p) => !p.finished && p.pos.r === r && p.pos.c === c);
            const isCenterCell = isCenterCrownCoord({ r, c }, N);
            const isUnclaimedCrown =
              !isEvenBoard &&
              state.crownPos !== null &&
              coordsEqual(state.crownPos, { r, c });
            const { background } = getTileGoalVisual(r, c, N, state.goalMode, activeSidesSet);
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
                {/* Center Crown emblem ring when level uses Center Crown */}
                {isCenterCell &&
                  (state.goalMode === 'crown' || state.goalMode === 'crown_then_opposite') && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-[10%] rounded-[14%] border border-[#c79325]/55 pointer-events-none"
                    />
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

                {/* Unclaimed Center Crown on odd-sized boards */}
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

          {/* Centered Floating Crown across the 2x2 Sanctum on 10x10 boards */}
          {isEvenBoard &&
            state.crownPos !== null &&
            (state.goalMode === 'crown' || state.goalMode === 'crown_then_opposite') && (
              <div
                style={{
                  gridRow: `${evenLo * 2 + 1} / span 3`,
                  gridColumn: `${evenLo * 2 + 1} / span 3`,
                }}
                className="pointer-events-none z-15 flex items-center justify-center"
                data-testid="center-crown"
              >
                <div className="w-[38%] h-[38%] animate-crown-float flex items-center justify-center">
                  <CrownIcon className="w-full h-full drop-shadow-[0_3px_4px_rgba(113,63,18,0.48)]" />
                </div>
              </div>
            )}

          {/* 2. Interactive Groove Triggers for Placing Walls */}
          {canInteractGrooves &&
            Array.from({ length: (N - 1) * (N - 1) }).map((_, idx) => {
              const r = Math.floor(idx / (N - 1));
              const c = idx % (N - 1);

              // In 'wall' mode, clicking either the pivot intersection or the groove uses selected orientation.
              // In 'auto' mode, hovering a horizontal groove previews H and vertical groove previews V!
              if (interactionMode === 'wall') {
                return (
                  <button
                    key={`pivot-${r}-${c}`}
                    type="button"
                    aria-label={`Place ${wallOrientation === 'H' ? 'horizontal' : 'vertical'} wall at row ${r + 1}, column ${c + 1}`}
                    data-wall-slot={`${wallOrientation}-${r}-${c}`}
                    onMouseEnter={() => updateHoveredWall({ r, c, orientation: wallOrientation })}
                    onFocus={() => updateHoveredWall({ r, c, orientation: wallOrientation })}
                    onClick={() => handleWallClick(r, c, wallOrientation)}
                    style={
                      wallOrientation === 'H'
                        ? { gridRow: r * 2 + 2, gridColumn: `${c * 2 + 1} / span 3` }
                        : { gridColumn: c * 2 + 2, gridRow: `${r * 2 + 1} / span 3` }
                    }
                    className="z-20 cursor-pointer rounded-full bg-transparent hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-[#1e5ef3]"
                  />
                );
              }

              // 'auto' mode: both horizontal and vertical groove segments respond directly!
              return (
                <React.Fragment key={`auto-groove-${r}-${c}`}>
                  <button
                    type="button"
                    aria-label={`Place horizontal wall at row ${r + 1}, column ${c + 1}`}
                    data-wall-slot={`H-${r}-${c}`}
                    onMouseEnter={() => updateHoveredWall({ r, c, orientation: 'H' })}
                    onFocus={() => updateHoveredWall({ r, c, orientation: 'H' })}
                    onClick={() => handleWallClick(r, c, 'H')}
                    style={{
                      gridRow: r * 2 + 2,
                      gridColumn: c * 2 + 1,
                    }}
                    className="z-20 cursor-pointer rounded-full bg-transparent hover:bg-black/5 focus-visible:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={`Place vertical wall at row ${r + 1}, column ${c + 1}`}
                    data-wall-slot={`V-${r}-${c}`}
                    onMouseEnter={() => updateHoveredWall({ r, c, orientation: 'V' })}
                    onFocus={() => updateHoveredWall({ r, c, orientation: 'V' })}
                    onClick={() => handleWallClick(r, c, 'V')}
                    style={{
                      gridRow: r * 2 + 1,
                      gridColumn: c * 2 + 2,
                    }}
                    className="z-20 cursor-pointer rounded-full bg-transparent hover:bg-black/5 focus-visible:outline-none"
                  />
                </React.Fragment>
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

          {/* 4. Hovered Ghost Wall Preview */}
          {hoveredWall && hoveredValidation && canInteractGrooves && (
            <div
              style={{
                gridRow:
                  hoveredWall.orientation === 'H'
                    ? hoveredWall.r * 2 + 2
                    : `${hoveredWall.r * 2 + 1} / span 3`,
                gridColumn:
                  hoveredWall.orientation === 'H'
                    ? `${hoveredWall.c * 2 + 1} / span 3`
                    : hoveredWall.c * 2 + 2,
              }}
              className="pointer-events-none z-30 flex items-center justify-center"
            >
              <div
                style={{
                  backgroundColor: hoveredValidation.valid
                    ? `${activePlayer.color}aa`
                    : 'rgba(220, 38, 38, 0.35)',
                  borderColor: hoveredValidation.valid ? activePlayer.darkColor : '#dc2626',
                }}
                className={`rounded-full border-2 ${
                  hoveredValidation.valid ? 'border-solid' : 'border-dashed'
                } ${hoveredWall.orientation === 'H' ? 'w-[96%] h-[76%]' : 'h-[96%] w-[76%]'}`}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
