import React, { useEffect, useState } from 'react';
import {
  Copy,
  Check,
  Wifi,
  X,
  Bot,
  UserCheck,
  Link2,
  Crown,
  Eye,
  Radio,
  Infinity as InfinityIcon,
  Sparkles,
  Share2,
  MessageCircle,
} from 'lucide-react';
import { SavedCustomBoard, makeCustomSelectionId } from '../game/customBoards';
import { getActiveSides, getBoardDimensions } from '../game/engine';
import { LEVELS, getLevelById } from '../game/levels';
import { LiveMatchListing } from '../game/liveLobby';
import {
  buildRoomInviteUrl,
  buildShareText,
  buildWhatsAppShareUrl,
  shareOrCopyRoomInvite,
} from '../game/shareRoom';
import {
  BotDifficulty,
  CustomBoardConfig,
  PLAYER_PALETTES,
  PlayerCount,
  PlayerSide,
  StartingSideSetting,
  StickLimitSetting,
} from '../game/types';
import {
  NetworkRole,
  RoomConnectionStatus,
  RoomLobbySnapshot,
  isValidRoomCode,
  normalizeRoomCode,
} from '../game/webrtc';
import { useI18n } from '../i18n';
import { formatNum } from '../i18n/digits';

export const STICK_LIMIT_OPTIONS: Array<{ value: StickLimitSetting; key: string }> = [
  { value: 'default', key: 'default' },
  { value: 5, key: '5' },
  { value: 10, key: '10' },
  { value: 15, key: '15' },
  { value: 'unlimited', key: 'unlimited' },
];

const BOT_DIFFICULTIES: BotDifficulty[] = ['easy', 'smart', 'master'];

export interface WebRTCLobbyModalProps {
  open: boolean;
  initialTab?: 'host' | 'join' | 'live';
  initialJoinCode?: string;
  playerName: string;
  selectedLevelId: string;
  customBoard: CustomBoardConfig | null;
  savedBoards: SavedCustomBoard[];
  playerCount: PlayerCount;
  stickLimit: StickLimitSetting;
  botDifficulty: BotDifficulty;
  startingSide: StartingSideSetting;
  onlinePublicLive: boolean;
  liveMatches: LiveMatchListing[];
  role: NetworkRole;
  status: RoomConnectionStatus;
  statusMessage: string;
  lobby: RoomLobbySnapshot | null;
  assignedSide: PlayerSide | null;
  onChangePlayerName: (name: string) => void;
  onSelectLevel: (id: string) => void;
  onSelectPlayerCount: (count: PlayerCount) => void;
  onSelectStickLimit: (limit: StickLimitSetting) => void;
  onSelectBotDifficulty: (diff: BotDifficulty) => void;
  onSelectStartingSide: (side: StartingSideSetting) => void;
  onOpenCustomDesigner: () => void;
  onTogglePublicLive: (val: boolean) => void;
  onCreateRoom: () => void;
  onJoinRoom: (code: string, role: 'guest' | 'spectator') => void;
  onToggleSeatBot: (side: PlayerSide) => void;
  onHostStartMatch: () => void;
  onDisconnect: () => void;
  onClose: () => void;
}

export function WebRTCLobbyModal({
  open,
  initialTab = 'host',
  initialJoinCode = '',
  playerName,
  selectedLevelId,
  customBoard,
  savedBoards,
  playerCount,
  stickLimit,
  botDifficulty,
  startingSide,
  onlinePublicLive,
  liveMatches,
  role,
  status,
  statusMessage,
  lobby,
  assignedSide,
  onChangePlayerName,
  onSelectLevel,
  onSelectPlayerCount,
  onSelectStickLimit,
  onSelectBotDifficulty,
  onSelectStartingSide,
  onOpenCustomDesigner,
  onTogglePublicLive,
  onCreateRoom,
  onJoinRoom,
  onToggleSeatBot,
  onHostStartMatch,
  onDisconnect,
  onClose,
}: WebRTCLobbyModalProps) {
  const { lang, t } = useI18n();
  const [tab, setTab] = useState<'host' | 'join' | 'live'>(initialTab);
  const [joinCode, setJoinCode] = useState(initialJoinCode);
  const [joinError, setJoinError] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [sharedRoom, setSharedRoom] = useState(false);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      if (initialJoinCode) {
        setJoinCode(normalizeRoomCode(initialJoinCode));
      }
    }
  }, [open, initialTab, initialJoinCode]);

  if (!open) return null;

  const shortGoal = (mode: string): string => {
    if (mode === 'crown') return t.goal.crown;
    if (mode === 'crown_then_opposite') return t.goal.crownThenOpposite;
    if (mode === 'corner') return t.goal.corner;
    if (mode === 'bottom_to_top') return t.goal.bottomToTop;
    return t.goal.opposite;
  };

  const formatStickLimitBadge = (val: StickLimitSetting): string => {
    if (val === 'unlimited') return `${t.sticks.unlimitedLabel} ∞`;
    if (val === 'default') return `${t.sticks.defaultLabel} ${t.sticks.sticksUnit}`;
    return `${formatNum(val, lang)} ${t.sticks.sticksUnit}`;
  };

  const getBoardLabelForLobby = (snap: RoomLobbySnapshot): string => {
    if (snap.customBoard) {
      return snap.customBoard.name || t.title.customBoardBadge;
    }
    const lvl = getLevelById(snap.levelId);
    return t.levels[lvl.id]?.name ?? lvl.name;
  };

  const copyCode = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const copyInviteLink = (code: string) => {
    const url = buildRoomInviteUrl(code);
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  const handleShareRoom = async (snap: RoomLobbySnapshot) => {
    const url = buildRoomInviteUrl(snap.code);
    const text = buildShareText(
      t.online.shareMessageTemplate,
      snap.code,
      getBoardLabelForLobby(snap)
    );
    await shareOrCopyRoomInvite({
      title: `${t.brand.name} - ${snap.code}`,
      text,
      url,
    });
    setSharedRoom(true);
    window.setTimeout(() => setSharedRoom(false), 1800);
  };

  const submitJoin = (requestedRole: 'guest' | 'spectator') => {
    const clean = normalizeRoomCode(joinCode);
    if (!isValidRoomCode(clean)) {
      setJoinError(t.online.invalidCodeError);
      return;
    }
    setJoinError('');
    onJoinRoom(clean, requestedRole);
  };

  const activeLobbySeats = lobby?.seats ?? [];
  const canHostStart =
    role === 'host' &&
    lobby !== null &&
    activeLobbySeats.filter((s) => s.kind !== 'open').length >= 2;

  const lobbyShareUrl = lobby ? buildRoomInviteUrl(lobby.code) : '';
  const lobbyWhatsAppUrl = lobby
    ? buildWhatsAppShareUrl(
        buildShareText(t.online.shareMessageTemplate, lobby.code, getBoardLabelForLobby(lobby)),
        lobbyShareUrl
      )
    : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2.5 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="online-room-modal-title"
    >
      <div className="w-full max-w-[650px] rounded-xl bg-[#11281e] border border-[#2a503f] text-[#f4efe6] shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#224334] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Wifi className="w-5 h-5 text-[#f59e0b] shrink-0" aria-hidden="true" />
            <h2
              id="online-room-modal-title"
              className="font-display text-base sm:text-xl font-bold tracking-tight truncate"
            >
              {t.online.modalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.online.closeAria}
            className="p-2 rounded-lg text-[#a8c3b4] hover:text-white hover:bg-[#1a3c2d] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3 Clean Tabs */}
        <div className="px-4 sm:px-6 pt-3.5 shrink-0">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#0b1b14] border border-[#214032]">
            <button
              type="button"
              onClick={() => setTab('host')}
              className={`py-2 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'host' ? 'bg-[#f3ede2] text-[#11261c]' : 'text-[#b7cec0] hover:text-white'
              }`}
            >
              {t.online.tabCreate}
            </button>
            <button
              type="button"
              onClick={() => setTab('join')}
              className={`py-2 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'join' ? 'bg-[#f3ede2] text-[#11261c]' : 'text-[#b7cec0] hover:text-white'
              }`}
            >
              {t.online.tabJoin}
            </button>
            <button
              type="button"
              onClick={() => setTab('live')}
              className={`py-2 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'live' ? 'bg-[#f3ede2] text-[#11261c]' : 'text-[#b7cec0] hover:text-white'
              }`}
            >
              {t.online.tabLive} ({formatNum(liveMatches.length, lang)})
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto">
          {/* Display Name input */}
          <div>
            <label
              htmlFor="online-player-name"
              className="block text-xs font-medium text-[#a3bfb0] mb-1.5"
            >
              {t.online.displayName}
            </label>
            <input
              id="online-player-name"
              type="text"
              maxLength={18}
              value={playerName}
              onChange={(e) => onChangePlayerName(e.target.value)}
              placeholder={t.online.displayNamePlaceholder}
              className="w-full px-3.5 py-2 rounded-lg bg-[#0b1b14] border border-[#2a4f3e] text-sm text-white placeholder-[#688777] focus:outline-none focus:border-[#f3ede2]"
            />
          </div>

          {/* TAB 1: CREATE ROOM (Admin Settings: Players, Stick Limit, Bot Difficulty, Board, Public Live) */}
          {tab === 'host' && (
            <div className="space-y-4">
              {role !== 'host' || !lobby ? (
                <>
                  {/* Admin Row: Sides + Stick Limit */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-5">
                      <span className="block text-xs font-medium text-[#a3bfb0] mb-1.5">
                        {t.online.sidesPlayers}
                      </span>
                      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#0b1b14] border border-[#244536]">
                        {([2, 3, 4] as PlayerCount[]).map((cnt) => (
                          <button
                            key={cnt}
                            type="button"
                            onClick={() => onSelectPlayerCount(cnt)}
                            className={`py-1.5 text-xs sm:text-sm font-semibold rounded-md cursor-pointer ${
                              playerCount === cnt
                                ? 'bg-[#f3ede2] text-[#11261c]'
                                : 'text-[#b7cec0] hover:text-white'
                            }`}
                          >
                            {formatNum(`${cnt}P`, lang)}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="sm:col-span-7">
                      <span className="block text-xs font-medium text-[#a3bfb0] mb-1.5">
                        {t.online.adminStickLimit}
                      </span>
                      <div
                        className="grid grid-cols-5 gap-1 p-1 rounded-lg bg-[#0b1b14] border border-[#244536]"
                        role="group"
                        aria-label={t.online.adminStickLimit}
                      >
                        {STICK_LIMIT_OPTIONS.map((opt) => {
                          const selected = stickLimit === opt.value;
                          const label =
                            opt.value === 'default'
                              ? t.sticks.defaultShort
                              : opt.value === 'unlimited'
                              ? t.sticks.unlimitedShort
                              : formatNum(opt.value, lang);
                          return (
                            <button
                              key={opt.key}
                              type="button"
                              onClick={() => onSelectStickLimit(opt.value)}
                              aria-pressed={selected}
                              className={`py-1.5 px-1 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                                selected
                                  ? 'bg-[#f3ede2] text-[#11261c]'
                                  : 'text-[#b7cec0] hover:text-white'
                              }`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Admin Bot Difficulty + 1st Move Selector */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <span className="block text-xs font-medium text-[#a3bfb0] mb-1.5">
                        {t.online.botDifficultyLabel}
                      </span>
                      <div
                        className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#0b1b14] border border-[#244536]"
                        role="group"
                        aria-label={t.online.botDifficultyLabel}
                      >
                        {BOT_DIFFICULTIES.map((diff) => {
                          const selected = botDifficulty === diff;
                          return (
                            <button
                              key={diff}
                              type="button"
                              onClick={() => onSelectBotDifficulty(diff)}
                              aria-pressed={selected}
                              className={`py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                                selected
                                  ? 'bg-[#f3ede2] text-[#11261c]'
                                  : 'text-[#b7cec0] hover:text-white'
                              }`}
                            >
                              {t.botLevel[diff]}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-[#a3bfb0] mb-1.5">
                        {t.online.firstMoveLabel}
                      </span>
                      <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#0b1b14] border border-[#244536]">
                        {(['random', ...getActiveSides(playerCount)] as StartingSideSetting[]).map(
                          (sideOpt) => {
                            const selected = startingSide === sideOpt;
                            const label =
                              sideOpt === 'random'
                                ? t.title.firstMoveRandom
                                : t.sides[sideOpt].shortName;
                            return (
                              <button
                                key={sideOpt}
                                type="button"
                                onClick={() => onSelectStartingSide(sideOpt)}
                                className={`flex-1 py-1.5 px-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                                  selected
                                    ? 'bg-[#f3ede2] text-[#11261c]'
                                    : 'text-[#b7cec0] hover:text-white'
                                }`}
                              >
                                {label}
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Admin Board Chooser + Custom Boards */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-medium text-[#a3bfb0]">
                        {t.online.chooseOneBoard}
                      </span>
                      <button
                        type="button"
                        onClick={onOpenCustomDesigner}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#fbbf24] hover:underline cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        {t.online.designCustomBtn}
                      </button>
                    </div>

                    <div
                      className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[215px] overflow-y-auto pr-0.5"
                      role="radiogroup"
                      aria-label={t.online.chooseOneBoard}
                    >
                      {LEVELS.map((lvl) => {
                        const selected = lvl.id === selectedLevelId;
                        const loc = t.levels[lvl.id];
                        const dims = getBoardDimensions(lvl);
                        return (
                          <button
                            key={lvl.id}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => onSelectLevel(lvl.id)}
                            className={`text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#f3ede2] text-[#11261c] border-[#f3ede2]'
                                : 'bg-[#0b1b14] text-[#dce9e1] border-[#234535] hover:border-[#4b7c65]'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-mono-num font-bold opacity-80">
                                L{formatNum(lvl.index, lang)}
                              </span>
                              {(lvl.goalMode === 'crown' || lvl.goalMode === 'crown_then_opposite') && (
                                <Crown
                                  className={`w-3 h-3 ${selected ? 'text-[#b45309]' : 'text-[#fbbf24]'}`}
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                            <div className="text-xs font-bold truncate mt-0.5">
                              {loc?.name ?? lvl.name}
                            </div>
                            <div
                              className={`text-[10px] truncate ${
                                selected ? 'text-[#395547]' : 'text-[#8cab9a]'
                              }`}
                            >
                              {shortGoal(lvl.goalMode)} · {formatNum(`${dims.cols}×${dims.rows}`, lang)}
                            </div>
                          </button>
                        );
                      })}

                      {(savedBoards.length > 0 ? savedBoards : customBoard ? [customBoard] : []).map(
                        (cb) => {
                          const cbSelId = cb.id ? makeCustomSelectionId(cb.id) : 'custom-board';
                          const isSelected = selectedLevelId === cbSelId;
                          const dims = getBoardDimensions(cb);
                          return (
                            <button
                              key={cbSelId}
                              type="button"
                              role="radio"
                              aria-checked={isSelected}
                              onClick={() => onSelectLevel(cbSelId)}
                              className={`text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-[#f3ede2] text-[#11261c] border-[#f3ede2]'
                                  : 'bg-[#0b1b14] text-[#dce9e1] border-[#3d6f57] hover:border-[#62a584]'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <Sparkles
                                  className={`w-3 h-3 shrink-0 ${
                                    isSelected ? 'text-[#b45309]' : 'text-[#fbbf24]'
                                  }`}
                                  aria-hidden="true"
                                />
                                <span className="text-[10px] font-semibold">
                                  {t.online.customBoardReady}
                                </span>
                              </div>
                              <div className="text-xs font-bold truncate mt-0.5">{cb.name}</div>
                              <div
                                className={`text-[10px] truncate ${
                                  isSelected ? 'text-[#395547]' : 'text-[#8cab9a]'
                                }`}
                              >
                                {shortGoal(cb.goalMode)} · {formatNum(`${dims.cols}×${dims.rows}`, lang)} ·{' '}
                                {formatNum(cb.presetWalls.length, lang)} {t.sticks.sticksShort}
                              </div>
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>

                  {/* Public Live Matches toggle */}
                  <label className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[#0b1b14] border border-[#244536] cursor-pointer">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#e8f2ec]">
                        {t.online.listInLive}
                      </div>
                      <div className="text-[11px] text-[#8cab9a]">{t.online.listInLiveHint}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={onlinePublicLive}
                      onChange={(e) => onTogglePublicLive(e.target.checked)}
                      className="h-4 w-4 rounded accent-[#e33429] cursor-pointer shrink-0"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={onCreateRoom}
                    className="w-full py-3 rounded-lg bg-[#e33429] hover:bg-[#cc2b21] text-white font-display font-bold text-base transition-colors cursor-pointer"
                  >
                    {t.online.createSbCodeBtn}
                  </button>
                </>
              ) : (
                <div className="space-y-4">
                  {/* SBXXXX Room Code + Full Link Sharing Panel */}
                  <div className="p-4 rounded-lg bg-[#0b1b14] border border-[#2d5744] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs text-[#95b3a2]">
                          {t.online.shareRoomCode} · {formatStickLimitBadge(lobby.stickLimit)}
                        </div>
                        <div
                          className="mt-0.5 text-2xl sm:text-3xl font-mono-num font-bold tracking-[0.14em] text-[#f7f2e8]"
                          data-testid="room-code-value"
                        >
                          {lobby.code}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleShareRoom(lobby)}
                        data-testid="share-room-btn"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#e33429] hover:bg-[#cc2b21] text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                      >
                        {sharedRoom ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                        {sharedRoom ? t.online.shared : t.online.shareBtn}
                      </button>
                    </div>

                    {/* Direct Shareable Invite URL preview + Copy / WhatsApp actions */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#1d3b2d]">
                      <button
                        type="button"
                        onClick={() => copyCode(lobby.code)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#f3ede2] text-[#11261c] text-xs font-bold hover:bg-[#e5dccb] whitespace-nowrap cursor-pointer"
                      >
                        {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedCode ? t.online.copied : t.online.copyCode}
                      </button>
                      <button
                        type="button"
                        onClick={() => copyInviteLink(lobby.code)}
                        data-testid="copy-invite-link-btn"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#183b2c] text-[#e6f0ea] text-xs font-bold hover:bg-[#22503c] whitespace-nowrap cursor-pointer"
                      >
                        {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                        {copiedLink ? t.online.linkCopied : t.online.inviteLink}
                      </button>
                      <a
                        href={lobbyWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid="whatsapp-share-link"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#14532d] hover:bg-[#166534] text-[#ecfdf5] text-xs font-bold whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        {t.online.shareWhatsApp}
                      </a>
                    </div>
                  </div>

                  {statusMessage && <p className="text-xs text-[#a5c4b3]">{statusMessage}</p>}

                  {/* Seats List */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-medium text-[#9cb8a8]">
                      <span>
                        {t.online.tableSeats} ({formatNum(activeLobbySeats.length, lang)} {t.online.sidesWord})
                      </span>
                      <span>
                        {formatNum(lobby.spectators.length, lang)} {t.online.watchingWord}
                      </span>
                    </div>
                    {activeLobbySeats.map((seat) => {
                      const pal = PLAYER_PALETTES[seat.side];
                      const sideLabel = t.sides[seat.side].label;
                      return (
                        <div
                          key={seat.side}
                          className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[#0d2017] border border-[#224334]"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-3.5 h-3.5 rounded-full shrink-0"
                              style={{ backgroundColor: pal.fill }}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <div className="text-sm font-semibold truncate">{seat.name}</div>
                              <div className="text-xs text-[#8cab9a]">
                                {sideLabel} ·{' '}
                                {seat.kind === 'host'
                                  ? t.online.hostAdmin
                                  : seat.kind === 'guest'
                                  ? t.online.onlinePlayer
                                  : seat.kind === 'bot'
                                  ? `${t.online.aiBot} (${t.botLevel[botDifficulty]})`
                                  : t.online.waitingForPlayer}
                              </div>
                            </div>
                          </div>

                          {(seat.kind === 'open' || seat.kind === 'bot') && (
                            <button
                              type="button"
                              onClick={() => onToggleSeatBot(seat.side)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#1a3c2d] hover:bg-[#24513d] text-xs font-semibold text-[#e6f0ea] whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                              {seat.kind === 'open' ? t.online.fillWithBot : t.online.setOpen}
                            </button>
                          )}
                          {seat.kind === 'guest' && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6ee7b7]">
                              <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                              {t.online.joined}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-[11px] text-[#7ea18f] text-center">{t.online.inactivityNotice}</p>

                  <div className="flex items-center gap-2.5 sm:gap-3 pt-1">
                    <button
                      type="button"
                      disabled={!canHostStart}
                      onClick={onHostStartMatch}
                      className={`flex-1 py-3 rounded-lg font-display font-bold text-sm sm:text-base transition-colors ${
                        canHostStart
                          ? 'bg-[#e33429] hover:bg-[#cc2b21] text-white cursor-pointer'
                          : 'bg-[#2a3f34] text-[#7c9487] cursor-not-allowed'
                      }`}
                    >
                      {canHostStart ? t.online.startOnlineMatch : t.online.waitOrFillBot}
                    </button>
                    <button
                      type="button"
                      onClick={onDisconnect}
                      className="px-4 py-3 rounded-lg border border-[#315847] text-sm font-semibold text-[#cde0d5] hover:bg-[#19392a] whitespace-nowrap cursor-pointer"
                    >
                      {t.online.closeRoom}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: JOIN BY SB CODE */}
          {tab === 'join' && (
            <div className="space-y-4">
              {(role !== 'guest' && role !== 'spectator') || !lobby ? (
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="join-room-code"
                      className="block text-xs font-medium text-[#a3bfb0] mb-1.5"
                    >
                      {t.online.roomCodeLabel}
                    </label>
                    <input
                      id="join-room-code"
                      type="text"
                      value={joinCode}
                      onChange={(e) => {
                        setJoinCode(normalizeRoomCode(e.target.value));
                        if (joinError) setJoinError('');
                      }}
                      placeholder={t.online.roomCodePlaceholder}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0b1b14] border border-[#2a4f3e] text-lg font-mono-num font-bold tracking-[0.14em] uppercase text-white placeholder-[#547263] focus:outline-none focus:border-[#f3ede2]"
                    />
                    {joinError && (
                      <p className="mt-1.5 text-xs text-[#fca5a5]" role="alert">
                        {joinError}
                      </p>
                    )}
                  </div>

                  {status === 'error' && statusMessage && (
                    <p className="text-xs text-[#fca5a5]" role="alert">
                      {statusMessage}
                    </p>
                  )}

                  {status === 'connecting' && statusMessage && (
                    <p className="text-xs text-[#fde68a]">{statusMessage}</p>
                  )}

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => submitJoin('guest')}
                      className="py-3 rounded-lg bg-[#f3ede2] hover:bg-[#e5dccb] text-[#11261c] font-display font-bold text-sm transition-colors cursor-pointer"
                    >
                      {t.online.joinAsPlayer}
                    </button>
                    <button
                      type="button"
                      onClick={() => submitJoin('spectator')}
                      className="inline-flex items-center justify-center gap-1.5 py-3 rounded-lg bg-[#163829] hover:bg-[#1e4b37] border border-[#2f5e48] text-[#e6f0ea] font-display font-bold text-sm transition-colors cursor-pointer"
                    >
                      <Eye className="w-4 h-4" aria-hidden="true" />
                      {t.online.watchLive}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-4 rounded-lg bg-[#0b1b14] border border-[#2d5744] space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs text-[#95b3a2]">
                          {role === 'spectator' ? t.online.spectatingRoom : t.online.connectedToRoom}
                        </div>
                        <div className="text-2xl font-mono-num font-bold tracking-wider text-white">
                          {lobby.code}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleShareRoom(lobby)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#183b2c] hover:bg-[#22503c] text-[#e6f0ea] text-xs font-bold whitespace-nowrap cursor-pointer"
                      >
                        {sharedRoom ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                        {sharedRoom ? t.online.shared : t.online.shareBtn}
                      </button>
                    </div>
                    <div className="text-xs text-[#a5c4b3]">
                      {role === 'spectator'
                        ? t.online.spectatorWaiting
                        : t.online.yourSeatWaiting.replace(
                            '{seat}',
                            assignedSide ? t.sides[assignedSide].label : 'Seated'
                          )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onDisconnect}
                    className="w-full py-2.5 rounded-lg border border-[#315847] text-sm font-semibold text-[#cde0d5] hover:bg-[#19392a] cursor-pointer"
                  >
                    {t.online.leaveRoom}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: LIVE MATCHES DIRECTORY */}
          {tab === 'live' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-[#9cb8a8]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#e6f0ea]">
                  <Radio className="w-3.5 h-3.5 text-[#34d399]" aria-hidden="true" />
                  {t.online.liveDirectoryTitle}
                </span>
                <span>{t.online.liveDirectoryHint}</span>
              </div>

              {liveMatches.length === 0 ? (
                <div className="p-5 rounded-lg bg-[#0b1b14] border border-[#234535] text-center space-y-2">
                  <p className="text-sm font-semibold text-[#e5efe9]">
                    {t.online.noLiveRoomsTitle}
                  </p>
                  <p className="text-xs text-[#8cab9a]">{t.online.noLiveRoomsDesc}</p>
                  <button
                    type="button"
                    onClick={() => setTab('host')}
                    className="mt-1 px-4 py-2 rounded-lg bg-[#e33429] hover:bg-[#cc2b21] text-white text-xs font-bold cursor-pointer"
                  >
                    {t.online.createLiveRoomBtn}
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {liveMatches.map((m) => (
                    <div
                      key={m.roomCode}
                      className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-lg bg-[#0b1b14] border border-[#264b3a]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-num text-sm font-bold text-white tracking-wider">
                            {m.roomCode}
                          </span>
                          <span className="text-xs text-[#79a18d]" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-xs font-semibold text-[#fbbf24] truncate">
                            {m.levelName}
                          </span>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[#9cb8a8] font-mono-num">
                          <span>
                            {t.online.hostPrefix} {m.hostName}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {formatNum(`${m.joinedPlayers}/${m.playerCount}P`, lang)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5">
                            {m.stickLimit === 'unlimited' ? (
                              <>
                                <InfinityIcon className="w-3 h-3" aria-hidden="true" />
                                <span>{t.sticks.unlimitedLabel}</span>
                              </>
                            ) : m.stickLimit === 'default' ? (
                              t.sticks.defaultLabel
                            ) : (
                              `${formatNum(m.stickLimit, lang)} ${t.sticks.sticksUnit}`
                            )}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {m.status === 'playing'
                              ? t.online.statusLive
                              : m.status === 'waiting'
                              ? t.online.statusOpen
                              : t.online.statusEnded}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {m.status === 'waiting' && m.joinedPlayers < m.playerCount && (
                          <button
                            type="button"
                            onClick={() => onJoinRoom(m.roomCode, 'guest')}
                            className="px-3 py-1.5 rounded-md bg-[#f3ede2] hover:bg-[#e5dccb] text-[#11261c] text-xs font-bold cursor-pointer"
                          >
                            {t.title.join}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onJoinRoom(m.roomCode, 'spectator')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#183b2c] hover:bg-[#22503c] text-[#e6f0ea] text-xs font-bold cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          {t.online.watchLive}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
