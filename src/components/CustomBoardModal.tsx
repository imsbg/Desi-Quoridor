import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Crown,
  Sparkles,
  Trash2,
  Wifi,
  X,
  Check,
  Undo2,
  Redo2,
  Download,
  Upload,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import {
  getStartCoord,
  getTileGoalVisual,
  isCenterCrownCoord,
  validateCustomBoardWalls,
  wallsConflict,
} from '../game/engine';
import {
  DESI_QUORIDOR_AUTHOR,
  DESI_QUORIDOR_WEBSITE_URL,
  SavedCustomBoard,
  createCustomBoardId,
  exportCustomBoardToJson,
  parseAndValidateCustomBoardJson,
} from '../game/customBoards';
import {
  WallHistoryState,
  canRedoWallHistory,
  canUndoWallHistory,
  createWallHistory,
  getCurrentWalls,
  pushWallHistory,
  redoWallHistory,
  undoWallHistory,
} from '../game/customBoardHistory';
import { sym4 } from '../game/levels';
import {
  CustomBoardConfig,
  GoalMode,
  Orientation,
  PlayerSide,
  Wall,
} from '../game/types';
import { useI18n } from '../i18n';
import { formatNum } from '../i18n/digits';
import { CrownIcon, PawnToken } from './Icons';

export interface CustomBoardModalProps {
  open: boolean;
  savedBoards: SavedCustomBoard[];
  activeBoardId: string | null;
  onSaveForLocal: (board: CustomBoardConfig) => void;
  onSaveAndHostOnline: (board: CustomBoardConfig) => void;
  onImportBoard: (board: SavedCustomBoard) => void;
  onDeleteBoard: (boardId: string) => void;
  onClose: () => void;
}

const ALL_FOUR_SIDES_SET = new Set<PlayerSide>(['south', 'west', 'north', 'east']);

export function CustomBoardModal({
  open,
  savedBoards,
  activeBoardId,
  onSaveForLocal,
  onSaveAndHostOnline,
  onImportBoard,
  onDeleteBoard,
  onClose,
}: CustomBoardModalProps) {
  const { lang, t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeSaved = useMemo(
    () => savedBoards.find((b) => b.id === activeBoardId) ?? savedBoards[0] ?? null,
    [savedBoards, activeBoardId]
  );

  const [editingId, setEditingId] = useState<string | undefined>(activeSaved?.id);
  const [name, setName] = useState(activeSaved?.name || t.customBoard.defaultBoardName);
  const [boardSize, setBoardSize] = useState<7 | 9 | 10>(activeSaved?.boardSize ?? 9);
  const [goalMode, setGoalMode] = useState<GoalMode>(
    activeSaved?.goalMode ?? 'crown_then_opposite'
  );
  const [wallHistory, setWallHistory] = useState<WallHistoryState>(() =>
    createWallHistory(activeSaved?.presetWalls ?? [])
  );
  const [fairMirror, setFairMirror] = useState(true);
  const [orientation, setOrientation] = useState<Orientation>('H');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const walls = getCurrentWalls(wallHistory);
  const canUndo = canUndoWallHistory(wallHistory);
  const canRedo = canRedoWallHistory(wallHistory);

  const loadBoardIntoEditor = useCallback(
    (board: SavedCustomBoard | null) => {
      if (!board) {
        setEditingId(createCustomBoardId());
        setName(
          savedBoards.length > 0
            ? `${t.customBoard.defaultBoardName} ${savedBoards.length + 1}`
            : t.customBoard.defaultBoardName
        );
        setBoardSize(9);
        setGoalMode('crown_then_opposite');
        setWallHistory(createWallHistory([]));
        setErrorMsg(null);
        setStatusMsg(null);
        return;
      }
      setEditingId(board.id);
      setName(board.name);
      setBoardSize(board.boardSize);
      setGoalMode(board.goalMode);
      setWallHistory(createWallHistory(board.presetWalls));
      setErrorMsg(null);
      setStatusMsg(null);
    },
    [savedBoards.length, t.customBoard.defaultBoardName]
  );

  useEffect(() => {
    if (open) {
      loadBoardIntoEditor(activeSaved);
    }
  }, [open, activeSaved, loadBoardIntoEditor]);

  const handleUndo = useCallback(() => {
    setErrorMsg(null);
    setStatusMsg(null);
    setWallHistory((prev) => undoWallHistory(prev));
  }, []);

  const handleRedo = useCallback(() => {
    setErrorMsg(null);
    setStatusMsg(null);
    setWallHistory((prev) => redoWallHistory(prev));
  }, []);

  // Keyboard shortcuts: Ctrl/Cmd+Z for Undo, Ctrl+Y or Ctrl/Cmd+Shift+Z for Redo
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (key === 'y' || (key === 'z' && e.shiftKey)) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, handleUndo, handleRedo]);

  const N = boardSize;
  const isEvenBoard = N % 2 === 0;
  const evenLo = N / 2 - 1;

  const gridTemplate = useMemo(() => {
    const tracks: string[] = [];
    for (let i = 0; i < N; i++) {
      tracks.push('minmax(0, 1fr)');
      if (i < N - 1) tracks.push('minmax(0, 0.28fr)');
    }
    return tracks.join(' ');
  }, [N]);

  if (!open) return null;

  const handleSizeChange = (nextSize: 7 | 9 | 10) => {
    if (nextSize === boardSize) return;
    setBoardSize(nextSize);
    setWallHistory(createWallHistory([]));
    setErrorMsg(null);
    setStatusMsg(null);
  };

  const handleGoalChange = (nextGoal: GoalMode) => {
    setGoalMode(nextGoal);
    setErrorMsg(null);
    setStatusMsg(null);
  };

  const handleClearWalls = () => {
    if (walls.length === 0) return;
    setWallHistory((prev) => pushWallHistory(prev, []));
    setErrorMsg(null);
    setStatusMsg(null);
  };

  const toggleWallAt = (r: number, c: number, o: Orientation) => {
    setErrorMsg(null);
    setStatusMsg(null);
    const group: Wall[] = fairMirror
      ? sym4(N, r, c, o)
      : [{ r, c, orientation: o, owner: 'stone' }];

    const groupKeys = new Set(group.map((w) => `${w.orientation}-${w.r}-${w.c}`));
    const clickedAlreadyExists = walls.some((w) => w.r === r && w.c === c && w.orientation === o);

    if (clickedAlreadyExists) {
      const remaining = walls.filter((w) => !groupKeys.has(`${w.orientation}-${w.r}-${w.c}`));
      setWallHistory((prev) => pushWallHistory(prev, remaining));
      return;
    }

    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        if (wallsConflict(group[i], group[j])) {
          setErrorMsg(t.customBoard.blockedPathError);
          return;
        }
      }
    }

    const hasConflict = walls.some((existing) =>
      group.some((candidate) => wallsConflict(existing, candidate))
    );
    if (hasConflict) {
      setErrorMsg(t.customBoard.blockedPathError);
      return;
    }

    const nextWalls = [...walls, ...group];
    const check = validateCustomBoardWalls(N, goalMode, nextWalls);
    if (!check.valid) {
      setErrorMsg(t.customBoard.blockedPathError);
      return;
    }

    setWallHistory((prev) => pushWallHistory(prev, nextWalls));
  };

  const buildConfig = (): CustomBoardConfig => ({
    id: editingId || createCustomBoardId(),
    name: name.trim() || t.customBoard.defaultBoardName,
    boardSize,
    goalMode,
    presetWalls: walls.map((w) => ({ ...w, owner: 'stone' })),
    sourceWebsite: DESI_QUORIDOR_WEBSITE_URL,
    author: DESI_QUORIDOR_AUTHOR,
    updatedAt: Date.now(),
  });

  const handleExportJson = () => {
    setErrorMsg(null);
    const cfg = buildConfig();
    const jsonText = exportCustomBoardToJson(cfg);
    const slug = cfg.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'desi-quoridor-board';
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatusMsg(t.customBoard.exportedNotice);
  };

  const handleUploadJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const text = await file.text();
      const parsed = parseAndValidateCustomBoardJson(text);
      if (!parsed.valid) {
        setErrorMsg(t.customBoard.importError);
        return;
      }
      onImportBoard(parsed.board);
      loadBoardIntoEditor(parsed.board);
      setStatusMsg(t.customBoard.importSuccess.replace('{name}', parsed.board.name));
    } catch {
      setErrorMsg(t.customBoard.importError);
    }
  };

  const spawnCoords: Array<{ side: PlayerSide; r: number; c: number }> = (
    ['south', 'west', 'north', 'east'] as PlayerSide[]
  ).map((side) => ({ side, ...getStartCoord(side, N) }));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2.5 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-board-modal-title"
    >
      <div className="w-full max-w-[920px] rounded-xl bg-[#11281e] border border-[#2a503f] text-[#f4efe6] shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#224334] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-5 h-5 text-[#fbbf24] shrink-0" aria-hidden="true" />
            <h2
              id="custom-board-modal-title"
              className="font-display text-base sm:text-xl font-bold tracking-tight truncate"
            >
              {t.customBoard.modalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.customBoard.closeAria}
            className="p-2 rounded-lg text-[#a8c3b4] hover:text-white hover:bg-[#1a3c2d] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Saved Boards Strip + JSON Upload/Export */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-[#1c382b] bg-[#0d2017] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 flex-wrap min-w-0">
            <span className="text-[11px] font-medium text-[#8cab9a] mr-1">
              {t.customBoard.savedBoardsLabel} ({formatNum(savedBoards.length, lang)}):
            </span>
            {savedBoards.map((sb) => {
              const isSelected = sb.id === editingId;
              return (
                <button
                  key={sb.id}
                  type="button"
                  onClick={() => loadBoardIntoEditor(sb)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-[#f3ede2] text-[#11261c]'
                      : 'bg-[#153325] text-[#cde0d5] hover:bg-[#1e4633]'
                  }`}
                >
                  {sb.name} ({formatNum(`${sb.boardSize}×${sb.boardSize}`, lang)})
                </button>
              );
            })}
            <button
              type="button"
              data-testid="new-custom-board-btn"
              onClick={() => loadBoardIntoEditor(null)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#183b2c] hover:bg-[#23533f] text-[#fde68a] text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3 h-3" aria-hidden="true" />
              {t.customBoard.newBoardBtn}
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleUploadJsonFile}
              className="hidden"
              data-testid="custom-json-upload-input"
            />
            <button
              type="button"
              data-testid="custom-upload-json-btn"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#153325] hover:bg-[#1f4936] border border-[#2f5d47] text-xs font-semibold text-[#e6f0ea] whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              {t.customBoard.importJsonBtn}
            </button>
            <button
              type="button"
              data-testid="custom-export-json-btn"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#153325] hover:bg-[#1f4936] border border-[#2f5d47] text-xs font-semibold text-[#fbbf24] whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              {t.customBoard.exportJsonBtn}
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Left Controls */}
          <div className="lg:col-span-5 space-y-3.5 sm:space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="custom-board-name"
                  className="block text-xs font-medium text-[#a3bfb0]"
                >
                  {t.customBoard.boardNameLabel}
                </label>
                {editingId && savedBoards.some((b) => b.id === editingId) && (
                  <button
                    type="button"
                    onClick={() => {
                      const idToDelete = editingId;
                      onDeleteBoard(idToDelete);
                      const remaining = savedBoards.filter((b) => b.id !== idToDelete);
                      loadBoardIntoEditor(remaining[0] ?? null);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#fca5a5] hover:text-white cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                    {t.customBoard.deleteBoardBtn}
                  </button>
                )}
              </div>
              <input
                id="custom-board-name"
                type="text"
                maxLength={28}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.customBoard.boardNamePlaceholder}
                className="w-full px-3.5 py-2 rounded-lg bg-[#0b1b14] border border-[#2a4f3e] text-sm text-white placeholder-[#688777] focus:outline-none focus:border-[#f3ede2]"
              />
            </div>

            {/* Size (10x10, 9x9, 7x7) & Stick Direction */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="block text-xs font-medium text-[#a3bfb0] mb-1.5">
                  {t.customBoard.boardSizeLabel}
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#0b1b14] border border-[#244536]">
                  {([10, 9, 7] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      data-board-size={sz}
                      onClick={() => handleSizeChange(sz)}
                      className={`py-2 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                        boardSize === sz
                          ? 'bg-[#f3ede2] text-[#11261c]'
                          : 'text-[#b7cec0] hover:text-white'
                      }`}
                    >
                      {formatNum(`${sz}×${sz}`, lang)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#a3bfb0] mb-1.5">
                  {t.customBoard.stickDirectionLabel}
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#0b1b14] border border-[#244536]">
                  <button
                    type="button"
                    onClick={() => setOrientation('H')}
                    className={`py-2 text-xs font-semibold rounded-md cursor-pointer ${
                      orientation === 'H'
                        ? 'bg-[#f3ede2] text-[#11261c]'
                        : 'text-[#b7cec0] hover:text-white'
                    }`}
                  >
                    {t.customBoard.horizontal}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrientation('V')}
                    className={`py-2 text-xs font-semibold rounded-md cursor-pointer ${
                      orientation === 'V'
                        ? 'bg-[#f3ede2] text-[#11261c]'
                        : 'text-[#b7cec0] hover:text-white'
                    }`}
                  >
                    {t.customBoard.vertical}
                  </button>
                </div>
              </div>
            </div>

            {/* Win Objective */}
            <div>
              <span className="block text-xs font-medium text-[#a3bfb0] mb-1.5">
                {t.customBoard.objectiveLabel}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'opposite', label: t.goal.opposite, crown: false },
                    { id: 'crown', label: t.goal.crown, crown: true },
                    { id: 'crown_then_opposite', label: t.goal.crownThenOpposite, crown: true },
                  ] as const
                ).map((item) => {
                  const selected = goalMode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleGoalChange(item.id)}
                      className={`px-2 py-2 rounded-lg border text-xs font-semibold transition-colors flex flex-col items-center justify-center gap-1 cursor-pointer ${
                        selected
                          ? 'bg-[#f3ede2] text-[#11261c] border-[#f3ede2]'
                          : 'bg-[#0b1b14] text-[#cfe0d6] border-[#234535] hover:border-[#4b7c65]'
                      }`}
                    >
                      {item.crown && (
                        <Crown
                          className={`w-3.5 h-3.5 ${selected ? 'text-[#b45309]' : 'text-[#fbbf24]'}`}
                          aria-hidden="true"
                        />
                      )}
                      <span className="text-center leading-tight">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4-Way Fair Mirror Toggle */}
            <label className="flex items-start justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[#0b1b14] border border-[#244536] cursor-pointer">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#e8f2ec]">
                  {t.customBoard.fairSymmetryLabel}
                </div>
                <div className="text-[11px] text-[#8cab9a] mt-0.5 leading-snug">
                  {fairMirror ? t.customBoard.fairSymmetryHint : t.customBoard.freeDrawHint}
                </div>
              </div>
              <input
                type="checkbox"
                checked={fairMirror}
                onChange={(e) => setFairMirror(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-[#e33429] cursor-pointer shrink-0"
              />
            </label>

            {/* Count + Undo / Redo / Clear Toolbar */}
            <div className="px-3 py-2.5 rounded-lg bg-[#0b1b14] border border-[#244536] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#9cb8a8]">
                  {t.customBoard.stoneSticksCount}:{' '}
                  <strong className="font-mono-num text-white" data-testid="custom-stick-count">
                    {formatNum(walls.length, lang)}
                  </strong>
                </span>
                <button
                  type="button"
                  disabled={walls.length === 0}
                  onClick={handleClearWalls}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                    walls.length === 0
                      ? 'text-[#557063] cursor-not-allowed'
                      : 'text-[#fca5a5] hover:text-white cursor-pointer'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {t.customBoard.clearAll}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="custom-undo-btn"
                  disabled={!canUndo}
                  onClick={handleUndo}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap ${
                    canUndo
                      ? 'bg-[#153325] border-[#2e5d47] text-[#eef6f1] hover:bg-[#1e4633] cursor-pointer'
                      : 'bg-[#0e2018] border-[#1c362a] text-[#557063] cursor-not-allowed'
                  }`}
                >
                  <Undo2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {t.customBoard.undo}
                </button>
                <button
                  type="button"
                  data-testid="custom-redo-btn"
                  disabled={!canRedo}
                  onClick={handleRedo}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap ${
                    canRedo
                      ? 'bg-[#153325] border-[#2e5d47] text-[#eef6f1] hover:bg-[#1e4633] cursor-pointer'
                      : 'bg-[#0e2018] border-[#1c362a] text-[#557063] cursor-not-allowed'
                  }`}
                >
                  <Redo2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {t.customBoard.redo}
                </button>
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs text-[#fde68a]" role="alert">
                {errorMsg}
              </p>
            )}
            {statusMsg && (
              <p className="text-xs text-[#6ee7b7]" role="status">
                {statusMsg}
              </p>
            )}

            {/* Official JSON Origin Attribution Note */}
            <div className="flex items-center gap-1.5 text-[11px] text-[#89a997]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#34d399] shrink-0" aria-hidden="true" />
              <span className="truncate">{t.customBoard.verifiedSiteBadge}</span>
            </div>

            {/* Save CTAs */}
            <div className="flex flex-col gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => onSaveForLocal(buildConfig())}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#f3ede2] hover:bg-[#e5dccb] text-[#11261c] font-display font-bold text-sm transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4" aria-hidden="true" />
                {t.customBoard.useForLocalBtn}
              </button>
              <button
                type="button"
                onClick={() => onSaveAndHostOnline(buildConfig())}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#e33429] hover:bg-[#cc2b21] text-white font-display font-bold text-sm transition-colors cursor-pointer"
              >
                <Wifi className="w-4 h-4" aria-hidden="true" />
                {t.customBoard.hostCustomRoomBtn}
              </button>
            </div>
          </div>

          {/* Right Interactive Taped Board Editor */}
          <div className="lg:col-span-7 flex flex-col items-center pt-1">
            <div className="w-full max-w-[380px] sm:max-w-[430px] aspect-square relative select-none">
              <div
                aria-hidden="true"
                className="masking-tape pointer-events-none absolute -top-1.5 -left-3 w-12 h-4 -rotate-45 z-30 rounded-[2px]"
              />
              <div
                aria-hidden="true"
                className="masking-tape pointer-events-none absolute -top-1.5 -right-3 w-12 h-4 rotate-45 z-30 rounded-[2px]"
              />
              <div
                aria-hidden="true"
                className="masking-tape pointer-events-none absolute -bottom-1.5 -left-3 w-12 h-4 rotate-45 z-30 rounded-[2px]"
              />
              <div
                aria-hidden="true"
                className="masking-tape pointer-events-none absolute -bottom-1.5 -right-3 w-12 h-4 -rotate-45 z-30 rounded-[2px]"
              />

              <div className="board-paper-sheet relative w-full h-full rounded-[6px] p-[3.4%]">
                <div
                  className="relative w-full h-full grid"
                  style={{
                    gridTemplateColumns: gridTemplate,
                    gridTemplateRows: gridTemplate,
                  }}
                >
                  {/* Tiles with 2-color corners and 10x10 2x2 center crown sanctum */}
                  {Array.from({ length: N * N }).map((_, idx) => {
                    const r = Math.floor(idx / N);
                    const c = idx % N;
                    const isCenter = isCenterCrownCoord({ r, c }, N);
                    const showSingleCrown =
                      !isEvenBoard &&
                      isCenter &&
                      (goalMode === 'crown' || goalMode === 'crown_then_opposite');
                    const spawn = spawnCoords.find((s) => s.r === r && s.c === c);
                    const { background } = getTileGoalVisual(
                      r,
                      c,
                      N,
                      goalMode,
                      ALL_FOUR_SIDES_SET
                    );

                    return (
                      <div
                        key={`c-tile-${r}-${c}`}
                        style={{
                          gridRow: r * 2 + 1,
                          gridColumn: c * 2 + 1,
                          background,
                        }}
                        className="board-tile relative flex items-center justify-center rounded-[16%]"
                      >
                        {showSingleCrown && (
                          <div className="w-[70%] h-[70%] flex items-center justify-center pointer-events-none">
                            <CrownIcon className="w-full h-full" />
                          </div>
                        )}
                        {spawn && (
                          <div className="w-[78%] h-[78%] flex items-center justify-center opacity-85 pointer-events-none">
                            <PawnToken side={spawn.side} sizeClass="w-full h-full" />
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Centered Crown for even 10x10 designer board */}
                  {isEvenBoard && (goalMode === 'crown' || goalMode === 'crown_then_opposite') && (
                    <div
                      style={{
                        gridRow: `${evenLo * 2 + 1} / span 3`,
                        gridColumn: `${evenLo * 2 + 1} / span 3`,
                      }}
                      className="pointer-events-none z-15 flex items-center justify-center"
                    >
                      <div className="w-[38%] h-[38%] flex items-center justify-center">
                        <CrownIcon className="w-full h-full" />
                      </div>
                    </div>
                  )}

                  {/* Interactive Grooves for Stone Stick Placement */}
                  {Array.from({ length: (N - 1) * (N - 1) }).map((_, idx) => {
                    const r = Math.floor(idx / (N - 1));
                    const c = idx % (N - 1);
                    return (
                      <button
                        key={`designer-slot-${orientation}-${r}-${c}`}
                        type="button"
                        data-designer-slot={`${orientation}-${r}-${c}`}
                        aria-label={`Toggle ${orientation === 'H' ? 'horizontal' : 'vertical'} stone stick at row ${r + 1}, column ${c + 1}`}
                        onClick={() => toggleWallAt(r, c, orientation)}
                        style={
                          orientation === 'H'
                            ? { gridRow: r * 2 + 2, gridColumn: `${c * 2 + 1} / span 3` }
                            : { gridColumn: c * 2 + 2, gridRow: `${r * 2 + 1} / span 3` }
                        }
                        className="z-20 cursor-pointer rounded-full bg-transparent hover:bg-[#44403c]/25 focus-visible:outline-2 focus-visible:outline-[#e33429]"
                      />
                    );
                  })}

                  {/* Placed Stone Sticks */}
                  {walls.map((w, idx) => {
                    const isHorizontal = w.orientation === 'H';
                    return (
                      <div
                        key={`c-wall-${w.orientation}-${w.r}-${w.c}-${idx}`}
                        style={{
                          gridRow: isHorizontal ? w.r * 2 + 2 : `${w.r * 2 + 1} / span 3`,
                          gridColumn: isHorizontal ? `${w.c * 2 + 1} / span 3` : w.c * 2 + 2,
                        }}
                        className="pointer-events-none z-25 flex items-center justify-center animate-wall-snap"
                      >
                        <div
                          className={`rounded-full border border-[#292524] bg-[#44403c] shadow-[0_2px_4px_rgba(0,0,0,0.32)] ${
                            isHorizontal ? 'w-[96%] h-[76%]' : 'h-[96%] w-[76%]'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <p className="mt-5 text-center text-xs text-[#9cb8a8] max-w-[400px]">
              {t.customBoard.tapGrooveHint}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
