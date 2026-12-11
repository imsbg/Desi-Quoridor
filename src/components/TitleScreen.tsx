import React, { useMemo, useRef, useState } from 'react';
import {
  Crown,
  Compass,
  Flag,
  Users,
  Wifi,
  BookOpen,
  Check,
  Radio,
  Eye,
  Sparkles,
  Globe,
  Upload,
  Shuffle,
  LayoutGrid,
  Play,
} from 'lucide-react';
import {
  SavedCustomBoard,
  extractCustomBoardId,
  isCustomSelectionId,
  makeCustomSelectionId,
  parseAndValidateCustomBoardJson,
} from '../game/customBoards';
import { LEVELS, getLevelById } from '../game/levels';
import {
  createMatchState,
  getActiveSides,
  getBoardDimensions,
  getDefaultWallsForBoard,
} from '../game/engine';
import { LiveMatchListing } from '../game/liveLobby';
import {
  BotDifficulty,
  PLAYER_PALETTES,
  PlayerCount,
  StartingSideSetting,
  StickLimitSetting,
} from '../game/types';
import { useI18n } from '../i18n';
import { formatNum } from '../i18n/digits';
import { GameBoard } from './GameBoard';
import { DesiGaliLogo } from './Icons';
import { SponsoredFooter } from './SponsoredFooter';

export interface TitleScreenProps {
  selectedLevelId: string;
  savedBoards: SavedCustomBoard[];
  playerCount: PlayerCount;
  localOpponentMode: 'bots' | 'pass';
  botDifficulty: BotDifficulty;
  startingSide: StartingSideSetting;
  stickLimit: StickLimitSetting;
  clearedLevels: string[];
  liveMatches: LiveMatchListing[];
  statusBanner?: string | null;
  onSelectLevel: (id: string) => void;
  onSelectPlayerCount: (count: PlayerCount) => void;
  onSelectLocalMode: (mode: 'bots' | 'pass') => void;
  onSelectBotDifficulty: (diff: BotDifficulty) => void;
  onSelectStartingSide: (side: StartingSideSetting) => void;
  onSelectStickLimit: (limit: StickLimitSetting) => void;
  onOpenCustomDesigner: () => void;
  onUploadCustomBoardJson: (board: SavedCustomBoard) => void;
  onJsonFeedback?: (msg: string) => void;
  onStartLocal: () => void;
  onOpenOnline: (tab?: 'host' | 'join' | 'live') => void;
  onQuickJoinLive: (roomCode: string, role: 'guest' | 'spectator') => void;
  onOpenRules: () => void;
  onBackToHome?: () => void;
}

type BoardFilterKey = 'all' | 'corners' | 'tall' | 'square' | 'race' | 'corner' | 'custom';

const TITLE_STICK_PRESETS: Array<{ value: StickLimitSetting; key: string }> = [
  { value: 'default', key: 'default' },
  { value: 5, key: '5' },
  { value: 10, key: '10' },
  { value: 'unlimited', key: 'unlimited' },
];

const BOT_DIFFICULTIES: BotDifficulty[] = ['easy', 'smart', 'master'];

export function TitleScreen({
  selectedLevelId,
  savedBoards,
  playerCount,
  localOpponentMode,
  botDifficulty,
  startingSide,
  stickLimit,
  clearedLevels,
  liveMatches,
  statusBanner,
  onSelectLevel,
  onSelectPlayerCount,
  onSelectLocalMode,
  onSelectBotDifficulty,
  onSelectStartingSide,
  onSelectStickLimit,
  onOpenCustomDesigner,
  onUploadCustomBoardJson,
  onJsonFeedback,
  onStartLocal,
  onOpenOnline,
  onQuickJoinLive,
  onOpenRules,
  onBackToHome,
}: TitleScreenProps) {
  const { lang, t, setLanguage } = useI18n();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [boardFilter, setBoardFilter] = useState<BoardFilterKey>('all');
  const jsonInputRef = useRef<HTMLInputElement | null>(null);
  const boardSectionRef = useRef<HTMLDivElement | null>(null);

  const selectedCustomId = extractCustomBoardId(selectedLevelId);
  const activeCustomBoard = useMemo(() => {
    if (!isCustomSelectionId(selectedLevelId)) return null;
    if (selectedCustomId) {
      return savedBoards.find((b) => b.id === selectedCustomId) ?? savedBoards[0] ?? null;
    }
    return savedBoards[0] ?? null;
  }, [selectedLevelId, selectedCustomId, savedBoards]);

  const isCustomSelected = isCustomSelectionId(selectedLevelId) && !!activeCustomBoard;
  const activeLevel = getLevelById(selectedLevelId);

  const goalLabel = (goalMode: string): string => {
    if (goalMode === 'crown') return t.goal.crown;
    if (goalMode === 'crown_then_opposite') return t.goal.crownThenOpposite;
    if (goalMode === 'corner') return t.goal.corner;
    if (goalMode === 'bottom_to_top') return t.goal.bottomToTop;
    return t.goal.opposite;
  };

  const previewState = useMemo(() => {
    const previewStart = startingSide === 'random' ? 'south' : startingSide;
    const base = createMatchState(
      selectedLevelId,
      playerCount,
      undefined,
      stickLimit,
      activeCustomBoard,
      previewStart
    );
    if (selectedLevelId === 'classic-bazaar') {
      base.walls.push({ r: 4, c: 4, orientation: 'H', owner: 'north' });
      base.players[0].pos = { r: 6, c: 4 };
      base.players[1].pos = { r: 1, c: 4 };
    }
    return base;
  }, [selectedLevelId, playerCount, stickLimit, activeCustomBoard, startingSide]);

  const previewDims = getBoardDimensions(previewState);

  const activeBoardSticksText = useMemo(() => {
    if (stickLimit === 'unlimited') return t.title.unlimitedSticksLabel;
    const count =
      typeof stickLimit === 'number'
        ? stickLimit
        : isCustomSelected
        ? getDefaultWallsForBoard(activeCustomBoard!, playerCount)
        : activeLevel.wallsPerPlayer[playerCount];
    return `${formatNum(count, lang)} ${t.title.sticksEach}`;
  }, [stickLimit, isCustomSelected, activeCustomBoard, playerCount, activeLevel, t, lang]);

  const activeGoalMode = isCustomSelected ? activeCustomBoard!.goalMode : activeLevel.goalMode;
  const activeSpawnMode = isCustomSelected
    ? activeCustomBoard!.spawnMode ?? 'edges'
    : activeLevel.spawnMode ?? 'edges';
  const activeDims = isCustomSelected
    ? getBoardDimensions(activeCustomBoard!)
    : getBoardDimensions(activeLevel);
  const activeSubtitle = isCustomSelected
    ? `${activeCustomBoard!.name} · ${formatNum(
        `${activeDims.cols}×${activeDims.rows}`,
        lang
      )} · ${formatNum(activeCustomBoard!.presetWalls.length, lang)} ${
        t.customBoard.stoneSticksCount
      }`
    : t.levels[activeLevel.id]?.subtitle ?? activeLevel.subtitle;

  const filteredLevels = useMemo(() => {
    return LEVELS.filter((lvl) => {
      const dims = getBoardDimensions(lvl);
      if (boardFilter === 'all') return true;
      if (boardFilter === 'corners') return lvl.spawnMode === 'corners';
      if (boardFilter === 'tall') return dims.rows > dims.cols;
      if (boardFilter === 'square') return dims.rows === dims.cols;
      if (boardFilter === 'race') return lvl.goalMode === 'bottom_to_top';
      if (boardFilter === 'corner') return lvl.goalMode === 'corner';
      return false;
    });
  }, [boardFilter]);

  const filteredCustomBoards = useMemo(() => {
    return savedBoards.filter((cb) => {
      const dims = getBoardDimensions(cb);
      if (boardFilter === 'all' || boardFilter === 'custom') return true;
      if (boardFilter === 'corners') return cb.spawnMode === 'corners';
      if (boardFilter === 'tall') return dims.rows > dims.cols;
      if (boardFilter === 'square') return dims.rows === dims.cols;
      if (boardFilter === 'race') return cb.goalMode === 'bottom_to_top';
      if (boardFilter === 'corner') return cb.goalMode === 'corner';
      return false;
    });
  }, [savedBoards, boardFilter]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 5, ry: nx * 5 });
  };

  const handleJsonUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseAndValidateCustomBoardJson(content);
      if (!parsed.valid) {
        onJsonFeedback?.(t.customBoard.importError);
        return;
      }
      onUploadCustomBoardJson(parsed.board);
      onJsonFeedback?.(t.customBoard.importSuccess);
    };
    reader.readAsText(file);
  };

  const activeSides = getActiveSides(playerCount);

  return (
    <main
      className="cutting-mat-surface min-h-[100dvh] w-full flex flex-col justify-between gap-4 sm:gap-5 px-3.5 py-3.5 sm:px-8 sm:py-6 lg:px-14"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
    >
      {/* Top Global Navigation Strip */}
      <header className="w-full max-w-[1220px] mx-auto flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          {onBackToHome && (
            <button
              type="button"
              data-testid="back-to-rules-home-btn"
              onClick={onBackToHome}
              aria-label={t.home.backToRulesHomeAria}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#0b1b14]/95 border border-[#284f3d] hover:border-[#4b856a] hover:bg-[#132f22] text-xs sm:text-sm font-semibold text-[#fde68a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#fbbf24]" aria-hidden="true" />
              <span>{t.home.backToRulesHome}</span>
            </button>
          )}
        </div>

        <div
          className="inline-flex items-center gap-0.5 p-1 rounded-lg bg-[#0b1b14] border border-[#244536] shrink-0"
          role="group"
          aria-label={t.lang.switcherAria}
        >
          <Globe
            className="w-3.5 h-3.5 text-[#8cab9a] ml-1.5 mr-0.5 hidden sm:inline"
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={() => setLanguage('en')}
            aria-pressed={lang === 'en'}
            className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              lang === 'en' ? 'bg-[#f3ede2] text-[#11261c]' : 'text-[#b7cec0] hover:text-white'
            }`}
          >
            {t.lang.english}
          </button>
          <button
            type="button"
            onClick={() => setLanguage('odia')}
            aria-pressed={lang === 'odia'}
            className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              lang === 'odia' ? 'bg-[#f3ede2] text-[#11261c]' : 'text-[#b7cec0] hover:text-white'
            }`}
          >
            {t.lang.odia}
          </button>
        </div>
      </header>

      {/* Main 2-column compositional stage */}
      <div className="my-auto mx-auto w-full max-w-[1220px] grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-12 items-center">
        {/* Left Calm Negative-Space Column: Emblem, Mobile Quick-Nav, Setup & CTAs */}
        <section className="lg:col-span-6 flex flex-col gap-3 sm:gap-4.5">
          <DesiGaliLogo />

          {/* Mobile Quick Navigation Row (Start / Boards / Online) — zero scroll struggle on phones */}
          <nav
            aria-label={t.title.chooseBoard}
            className="lg:hidden grid grid-cols-3 gap-1.5"
            data-testid="mobile-title-quicknav"
          >
            <button
              type="button"
              onClick={onStartLocal}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-lg bg-[#e33429] hover:bg-[#cc2b21] text-white font-display text-xs font-bold whitespace-nowrap cursor-pointer shadow-sm"
            >
              <Play className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
              <span className="truncate">{t.home.playNavBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => boardSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-lg bg-[#112b20] border border-[#2d5844] text-[#e7f0eb] text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#fbbf24] shrink-0" aria-hidden="true" />
              <span className="truncate">
                {t.title.boardsBtn} ({formatNum(LEVELS.length, lang)})
              </span>
            </button>
            <button
              type="button"
              onClick={() => onOpenOnline('host')}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-lg bg-[#f3ede2] text-[#11261c] font-display text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              <Wifi className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.title.onlineRoom}</span>
            </button>
          </nav>

          {statusBanner && (
            <div
              role="status"
              data-testid="title-status-banner"
              className="px-3.5 py-2 rounded-lg bg-[#143325] border border-[#3a7056] text-xs sm:text-sm font-medium text-[#fde68a]"
            >
              {statusBanner}
            </div>
          )}

          {/* Players, Local Seats, Bot Level, 1st Move & Stick Limit Controls */}
          <div className="flex flex-wrap items-end gap-2 sm:gap-3 pt-0.5">
            <div>
              <div className="text-xs font-medium text-[#9cb8a8] mb-1.5">{t.title.players}</div>
              <div
                className="inline-flex items-center p-1 rounded-lg bg-[#0b1b14] border border-[#244536]"
                role="group"
                aria-label={t.title.players}
              >
                {([2, 3, 4] as PlayerCount[]).map((cnt) => {
                  const selected = playerCount === cnt;
                  return (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => onSelectPlayerCount(cnt)}
                      aria-pressed={selected}
                      className={`px-3 py-1.5 min-h-[36px] text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'bg-[#f3ede2] text-[#11261c]'
                          : 'text-[#c2d7cb] hover:text-white'
                      }`}
                    >
                      {formatNum(`${cnt}P`, lang)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-[#9cb8a8] mb-1.5">{t.title.localSeats}</div>
              <div
                className="inline-flex items-center p-1 rounded-lg bg-[#0b1b14] border border-[#244536]"
                role="group"
                aria-label={t.title.localSeats}
              >
                <button
                  type="button"
                  onClick={() => onSelectLocalMode('bots')}
                  aria-pressed={localOpponentMode === 'bots'}
                  className={`px-3 py-1.5 min-h-[36px] text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    localOpponentMode === 'bots'
                      ? 'bg-[#f3ede2] text-[#11261c]'
                      : 'text-[#c2d7cb] hover:text-white'
                  }`}
                >
                  {t.title.vsBots}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectLocalMode('pass')}
                  aria-pressed={localOpponentMode === 'pass'}
                  className={`px-3 py-1.5 min-h-[36px] text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    localOpponentMode === 'pass'
                      ? 'bg-[#f3ede2] text-[#11261c]'
                      : 'text-[#c2d7cb] hover:text-white'
                  }`}
                >
                  {t.title.passAndPlay}
                </button>
              </div>
            </div>

            {localOpponentMode === 'bots' && (
              <div>
                <div className="text-xs font-medium text-[#9cb8a8] mb-1.5">
                  {t.title.botDifficulty}
                </div>
                <div
                  className="inline-flex items-center p-1 rounded-lg bg-[#0b1b14] border border-[#244536]"
                  role="group"
                  aria-label={t.title.botDifficulty}
                >
                  {BOT_DIFFICULTIES.map((diff) => {
                    const selected = botDifficulty === diff;
                    return (
                      <button
                        key={diff}
                        type="button"
                        data-bot-difficulty={diff}
                        onClick={() => onSelectBotDifficulty(diff)}
                        aria-pressed={selected}
                        className={`px-2.5 py-1.5 min-h-[36px] text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          selected
                            ? 'bg-[#f3ede2] text-[#11261c]'
                            : 'text-[#c2d7cb] hover:text-white'
                        }`}
                      >
                        {t.botLevel[diff]}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <div className="text-xs font-medium text-[#9cb8a8] mb-1.5">{t.title.stickLimit}</div>
              <div
                className="inline-flex items-center p-1 rounded-lg bg-[#0b1b14] border border-[#244536]"
                role="group"
                aria-label={t.title.stickLimit}
              >
                {TITLE_STICK_PRESETS.map((opt) => {
                  const selected = stickLimit === opt.value;
                  const label =
                    opt.value === 'default'
                      ? t.sticks.defaultShort
                      : opt.value === 'unlimited'
                      ? '∞'
                      : formatNum(opt.value, lang);
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => onSelectStickLimit(opt.value)}
                      aria-pressed={selected}
                      className={`px-2.5 py-1.5 min-h-[36px] text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'bg-[#f3ede2] text-[#11261c]'
                          : 'text-[#c2d7cb] hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 1st Move Selector */}
            <div>
              <div className="text-xs font-medium text-[#9cb8a8] mb-1.5">{t.title.firstMove}</div>
              <div
                className="inline-flex flex-wrap items-center p-1 rounded-lg bg-[#0b1b14] border border-[#244536]"
                role="group"
                aria-label={t.title.firstMove}
              >
                <button
                  type="button"
                  data-first-move="random"
                  onClick={() => onSelectStartingSide('random')}
                  aria-pressed={startingSide === 'random'}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    startingSide === 'random'
                      ? 'bg-[#f3ede2] text-[#11261c]'
                      : 'text-[#c2d7cb] hover:text-white'
                  }`}
                >
                  <Shuffle className="w-3 h-3" aria-hidden="true" />
                  {t.title.firstMoveRandom}
                </button>
                {activeSides.map((side) => {
                  const selected = startingSide === side;
                  const pal = PLAYER_PALETTES[side];
                  return (
                    <button
                      key={side}
                      type="button"
                      data-first-move={side}
                      onClick={() => onSelectStartingSide(side)}
                      aria-pressed={selected}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'bg-[#f3ede2] text-[#11261c]'
                          : 'text-[#c2d7cb] hover:text-white'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: pal.fill }}
                        aria-hidden="true"
                      />
                      {t.sides[side].shortName}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 14-Level Selector Grid with Filter Tabs + Custom Boards + JSON Upload */}
          <div ref={boardSectionRef} id="board-selector">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-xs font-medium text-[#9cb8a8]">{t.title.chooseBoard}</span>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={jsonInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleJsonUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  data-testid="title-upload-json-btn"
                  onClick={() => jsonInputRef.current?.click()}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#9dd6b8] hover:text-white hover:underline whitespace-nowrap cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  {t.title.uploadJsonShort}
                </button>
                <button
                  type="button"
                  data-testid="open-custom-designer-btn"
                  onClick={onOpenCustomDesigner}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#fbbf24] hover:underline whitespace-nowrap cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  {savedBoards.length > 0 ? t.title.editCustomBoard : t.title.designCustomBoard}
                </button>
                <span className="text-xs text-[#9cb8a8] font-mono-num">
                  {formatNum(clearedLevels.length, lang)}/{formatNum(LEVELS.length, lang)}{' '}
                  {t.title.cleared}
                </span>
              </div>
            </div>

            {/* Compact Filter Bar */}
            <div
              className="flex flex-wrap items-center gap-1.5 mb-2"
              role="tablist"
              aria-label={t.title.chooseBoard}
            >
              {(
                [
                  { id: 'all', label: `${t.title.filterAll} (${formatNum(LEVELS.length + savedBoards.length, lang)})` },
                  { id: 'corners', label: t.title.filterCorners },
                  { id: 'tall', label: t.title.filterTall },
                  { id: 'square', label: t.title.filterSquare },
                  { id: 'race', label: t.title.filterRace },
                  { id: 'corner', label: t.title.filterCorner },
                  ...(savedBoards.length > 0
                    ? [{ id: 'custom' as const, label: `${t.title.filterCustom} (${formatNum(savedBoards.length, lang)})` }]
                    : []),
                ] as Array<{ id: BoardFilterKey; label: string }>
              ).map((tab) => {
                const active = boardFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-board-filter={tab.id}
                    onClick={() => setBoardFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#f3ede2] text-[#11261c] border-[#f3ede2]'
                        : 'bg-[#0b1b14] text-[#b7cec0] border-[#234535] hover:border-[#4b7c65] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div
              className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-2.5 max-h-[245px] sm:max-h-[295px] overflow-y-auto pr-0.5"
              role="radiogroup"
              aria-label={t.title.chooseBoard}
            >
              {filteredLevels.map((lvl) => {
                const selected = lvl.id === selectedLevelId;
                const cleared = clearedLevels.includes(lvl.id);
                const hasCrown = lvl.goalMode === 'crown' || lvl.goalMode === 'crown_then_opposite';
                const isCornerOnly = lvl.goalMode === 'corner';
                const isRaceTop = lvl.goalMode === 'bottom_to_top';
                const loc = t.levels[lvl.id];
                const dims = getBoardDimensions(lvl);
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    role="radio"
                    data-level-id={lvl.id}
                    aria-checked={selected}
                    onClick={() => onSelectLevel(lvl.id)}
                    className={`text-left px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#f3ede2] text-[#11261c] border-[#f3ede2]'
                        : 'bg-[#112b20]/90 text-[#e7f0eb] border-[#244737] hover:border-[#4b7c65]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-xs font-mono-num font-semibold ${
                          selected ? 'text-[#285741]' : 'text-[#9cb8a8]'
                        }`}
                      >
                        L{formatNum(lvl.index, lang)}
                      </span>
                      <div className="flex items-center gap-1">
                        {hasCrown && (
                          <Crown
                            className={`w-3.5 h-3.5 ${
                              selected ? 'text-[#b45309]' : 'text-[#fbbf24]'
                            }`}
                            aria-hidden="true"
                          />
                        )}
                        {isRaceTop && (
                          <Flag
                            className={`w-3.5 h-3.5 ${
                              selected ? 'text-[#15803d]' : 'text-[#4ade80]'
                            }`}
                            aria-hidden="true"
                          />
                        )}
                        {isCornerOnly && (
                          <Compass
                            className={`w-3.5 h-3.5 ${
                              selected ? 'text-[#047857]' : 'text-[#34d399]'
                            }`}
                            aria-hidden="true"
                          />
                        )}
                        {cleared && (
                          <Check
                            className={`w-3.5 h-3.5 ${
                              selected ? 'text-[#15803d]' : 'text-[#4ade80]'
                            }`}
                            aria-label={t.title.cleared}
                          />
                        )}
                      </div>
                    </div>
                    <div className="mt-0.5 text-sm font-bold leading-snug truncate">
                      {loc?.name ?? lvl.name}
                    </div>
                    <div
                      className={`text-[11px] mt-0.5 truncate ${
                        selected ? 'text-[#395547]' : 'text-[#9ab4a5]'
                      }`}
                    >
                      {goalLabel(lvl.goalMode)} · {formatNum(`${dims.cols}×${dims.rows}`, lang)}
                      {lvl.spawnMode === 'corners' ? ` · ${t.title.cornerStartsTag}` : ''}
                    </div>
                  </button>
                );
              })}

              {filteredCustomBoards.map((cb) => {
                const cbSelId = makeCustomSelectionId(cb.id);
                const selected =
                  selectedLevelId === cbSelId ||
                  (selectedLevelId === 'custom-board' && savedBoards[0]?.id === cb.id);
                const dims = getBoardDimensions(cb);
                return (
                  <button
                    key={cb.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onSelectLevel(cbSelId)}
                    className={`text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#f3ede2] text-[#11261c] border-[#f3ede2]'
                        : 'bg-[#112b20]/90 text-[#e7f0eb] border-[#3d6f57] hover:border-[#62a584]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold ${
                          selected ? 'text-[#b45309]' : 'text-[#fbbf24]'
                        }`}
                      >
                        <Sparkles className="w-3 h-3" aria-hidden="true" />
                        {t.title.customBoardBadge}
                      </span>
                      <span
                        className={`text-[11px] font-mono-num font-semibold ${
                          selected ? 'text-[#395547]' : 'text-[#9cb8a8]'
                        }`}
                      >
                        {formatNum(cb.presetWalls.length, lang)} {t.sticks.sticksShort}
                      </span>
                    </div>
                    <div className="mt-0.5 text-sm font-bold leading-snug truncate">{cb.name}</div>
                    <div
                      className={`text-[11px] mt-0.5 truncate ${
                        selected ? 'text-[#395547]' : 'text-[#9ab4a5]'
                      }`}
                    >
                      {goalLabel(cb.goalMode)} · {formatNum(`${dims.cols}×${dims.rows}`, lang)}
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 sm:mt-2.5 text-xs sm:text-sm text-[#c8dbd0] leading-relaxed">
              {activeSubtitle}
            </p>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-0.5">
            <button
              type="button"
              data-start="true"
              onClick={onStartLocal}
              className="flex-1 sm:flex-none px-6 py-3 min-h-[44px] rounded-lg bg-[#e33429] hover:bg-[#cc2b21] active:translate-y-[1px] text-white font-display text-base font-bold tracking-tight transition-colors shadow-[0_6px_18px_rgba(227,52,41,0.35)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.title.startMatch}
            </button>

            <button
              type="button"
              onClick={() => onOpenOnline('host')}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#f3ede2] hover:bg-[#e8dfcf] text-[#11261c] font-display text-base font-bold tracking-tight transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Wifi className="w-4 h-4" aria-hidden="true" />
              {t.title.onlineRoom}
            </button>

            <button
              type="button"
              onClick={onOpenRules}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-lg text-[#d7e5dc] hover:text-white hover:bg-[#173629] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              {t.title.rules}
            </button>
          </div>

          {/* Compact Live Matches Strip */}
          <div
            data-testid="live-matches-strip"
            className="rounded-xl bg-[#0b1c14]/90 border border-[#234535] px-4 py-3 space-y-2"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#e6f0ea]">
                <Radio className="w-3.5 h-3.5 text-[#34d399]" aria-hidden="true" />
                {t.title.liveMatches} ({formatNum(liveMatches.length, lang)})
              </span>
              <button
                type="button"
                onClick={() => onOpenOnline(liveMatches.length > 0 ? 'live' : 'host')}
                className="text-xs font-semibold text-[#fbbf24] hover:underline whitespace-nowrap cursor-pointer"
              >
                {liveMatches.length > 0 ? t.title.viewAll : t.title.hostSbRoom}
              </button>
            </div>

            {liveMatches.length === 0 ? (
              <p className="text-xs text-[#8cab9a]">{t.title.noLiveRooms}</p>
            ) : (
              <div className="space-y-1.5">
                {liveMatches.slice(0, 2).map((m) => (
                  <div
                    key={m.roomCode}
                    className="flex items-center justify-between gap-2 text-xs py-1.5 border-t border-[#1b382b] first:border-t-0 first:pt-0"
                  >
                    <div className="min-w-0 flex items-center gap-2 font-mono-num">
                      <span className="font-bold text-white">{m.roomCode}</span>
                      <span className="text-[#567c68]" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-sans text-[#c7ddd1] truncate">{m.levelName}</span>
                      <span className="text-[#567c68] hidden sm:inline" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[#9cb8a8] hidden sm:inline">
                        {formatNum(`${m.joinedPlayers}/${m.playerCount}P`, lang)} ·{' '}
                        {m.stickLimit === 'unlimited'
                          ? '∞'
                          : m.stickLimit === 'default'
                          ? t.sticks.defaultShort
                          : `${formatNum(m.stickLimit, lang)}${t.sticks.sticksShort}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {m.status === 'waiting' && m.joinedPlayers < m.playerCount && (
                        <button
                          type="button"
                          onClick={() => onQuickJoinLive(m.roomCode, 'guest')}
                          className="px-2.5 py-1 rounded bg-[#f3ede2] text-[#11261c] font-bold hover:bg-[#e5dccb] cursor-pointer"
                        >
                          {t.title.join}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onQuickJoinLive(m.roomCode, 'spectator')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#183b2c] text-[#e6f0ea] font-semibold hover:bg-[#22503c] cursor-pointer"
                      >
                        <Eye className="w-3 h-3" aria-hidden="true" />
                        {t.title.watch}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Right Hero Showcase: Live Interactive Taped Board Preview */}
        <section className="lg:col-span-6 flex flex-col items-center px-2 sm:px-0">
          <div
            className="w-full transition-transform duration-200 ease-out"
            style={{
              maxWidth:
                previewDims.rows > previewDims.cols
                  ? 'min(78vw, 325px)'
                  : 'min(92vw, 480px)',
              transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            <GameBoard
              state={previewState}
              interactionMode="move"
              canLocalAct={false}
              previewOnly
            />
          </div>

          <div className="mt-8 sm:mt-9 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 text-xs text-[#a5c0b1] font-mono-num relative z-10">
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              {formatNum(playerCount, lang)} {t.title.sidesActive}
            </span>
            <span aria-hidden="true">·</span>
            <span>{activeBoardSticksText}</span>
            <span aria-hidden="true">·</span>
            <span>{goalLabel(activeGoalMode)}</span>
            {activeSpawnMode === 'corners' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#fde68a] font-semibold">{t.title.cornerStartsTag}</span>
              </>
            )}
          </div>
        </section>
      </div>

      {/* Quiet Control Hint + Sticky Sponsored Footer Card */}
      <div className="w-full space-y-2.5">
        <div className="text-center text-xs text-[#89a796]">{t.title.footerHint}</div>
      </div>
      <SponsoredFooter />
    </main>
  );
}
