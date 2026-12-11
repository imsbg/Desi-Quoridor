import React from 'react';
import { X, RotateCcw, ArrowRight, Home, Play, Trophy, Vote, Sparkles, Crown, AlertTriangle } from 'lucide-react';
import { MatchState, PLAYER_PALETTES } from '../game/types';
import { isCustomSelectionId, makeCustomSelectionId, SavedCustomBoard } from '../game/customBoards';
import { LEVELS, getLevelById } from '../game/levels';
import { NetworkRole, RoomLobbySnapshot, computeMostVotedBoardId } from '../game/webrtc';
import { useI18n } from '../i18n';
import { formatNum } from '../i18n/digits';
import { getBoardDimensions } from '../game/engine';
import { CrownIcon, PawnToken } from './Icons';

export function RulesModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
    >
      <div className="w-full max-w-[540px] rounded-xl bg-[#11281e] border border-[#2a503f] text-[#f4efe6] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#224334]">
          <h2 id="rules-modal-title" className="font-display text-xl font-bold tracking-tight">
            {t.modals.rulesTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modals.closeRules}
            className="p-2 rounded-lg text-[#a8c3b4] hover:text-white hover:bg-[#1a3c2d] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm text-[#d4e3da] leading-relaxed max-h-[75vh] overflow-y-auto">
          <div>
            <h3 className="font-display text-base font-bold text-[#f7f2e8]">
              {t.modals.rule1Title}
            </h3>
            <p className="mt-1">{t.modals.rule1Body}</p>
          </div>

          <div>
            <h3 className="font-display text-base font-bold text-[#f7f2e8]">
              {t.modals.rule2Title}
            </h3>
            <p className="mt-1">{t.modals.rule2Body}</p>
          </div>

          <div>
            <h3 className="font-display text-base font-bold text-[#f7f2e8]">
              {t.modals.rule3Title}
            </h3>
            <p className="mt-1">{t.modals.rule3Body}</p>
          </div>

          <div>
            <h3 className="font-display text-base font-bold text-[#f7f2e8]">
              {t.modals.rule4Title}
            </h3>
            <p className="mt-1">{t.modals.rule4Body}</p>
          </div>

          <div>
            <h3 className="font-display text-base font-bold text-[#f7f2e8]">
              {t.modals.rule5Title}
            </h3>
            <p className="mt-1">{t.modals.rule5Body}</p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-lg bg-[#f3ede2] hover:bg-[#e5dccb] text-[#11261c] font-display font-bold text-sm cursor-pointer"
            >
              {t.modals.gotIt}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PauseModal({
  open,
  levelName,
  onResume,
  onRestart,
  onQuitToTitle,
}: {
  open: boolean;
  levelName: string;
  onResume: () => void;
  onRestart: () => void;
  onQuitToTitle: () => void;
}) {
  const { t } = useI18n();
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
    >
      <div className="w-full max-w-[380px] rounded-xl bg-[#11281e] border border-[#2a503f] text-[#f4efe6] p-6 shadow-2xl space-y-5">
        <div>
          <div className="text-xs font-medium text-[#95b3a2]">{t.modals.pausedLabel}</div>
          <h2 id="pause-modal-title" className="font-display text-2xl font-bold tracking-tight mt-0.5">
            {levelName}
          </h2>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-[#e33429] hover:bg-[#cc2b21] text-white font-display font-bold text-base cursor-pointer"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            {t.modals.resumeMatch}
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#f3ede2] hover:bg-[#e5dccb] text-[#11261c] font-display font-bold text-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            {t.modals.restartLevel}
          </button>
          <button
            type="button"
            onClick={onQuitToTitle}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg border border-[#315847] text-[#d5e4dc] hover:bg-[#19392a] text-sm font-semibold cursor-pointer"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            {t.modals.backToTitle}
          </button>
        </div>
      </div>
    </div>
  );
}

export function VictoryModal({
  state,
  networkRole = 'none',
  lobby = null,
  localPeerId = '',
  savedBoards = [],
  onVoteRound2Board,
  onStartRound2Voted,
  onPlayAgain,
  onNextLevel,
  onQuitToTitle,
}: {
  state: MatchState;
  networkRole?: NetworkRole;
  lobby?: RoomLobbySnapshot | null;
  localPeerId?: string;
  savedBoards?: SavedCustomBoard[];
  onVoteRound2Board?: (boardId: string) => void;
  onStartRound2Voted?: (boardId: string) => void;
  onPlayAgain: () => void;
  onNextLevel: () => void;
  onQuitToTitle: () => void;
}) {
  const { lang, t } = useI18n();
  if (!state.winnerId) return null;
  const winner = state.players.find((p) => p.id === state.winnerId)!;
  const isCustom = isCustomSelectionId(state.levelId);
  const level = getLevelById(state.levelId);
  const displayLevelName = isCustom
    ? state.customBoardName || t.title.customBoardBadge
    : t.levels[level.id]?.name ?? level.name;
  const hasNextLevel = !isCustom && level.index < LEVELS.length;
  const sticksPlaced = state.walls.filter((w) => w.owner !== 'stone').length;

  const rankLabels = [t.hud.rank1, t.hud.rank2, t.hud.rank3, t.hud.rank4];
  const rankBadgeColors = [
    'bg-[#f59e0b]/20 text-[#fbbf24] border-[#f59e0b]/50',
    'bg-[#cbd5e1]/15 text-[#e2e8f0] border-[#cbd5e1]/40',
    'bg-[#d97706]/15 text-[#fdba74] border-[#d97706]/40',
    'bg-[#1e3a2f] text-[#9cb8a8] border-[#2d5744]',
  ];

  const podiumList =
    state.rankings.length > 0
      ? state.rankings.map((id) => state.players.find((p) => p.id === id)!).filter(Boolean)
      : [winner];

  const isOnlineRoom = networkRole !== 'none' && lobby !== null;
  const roomCustomList =
    lobby?.availableCustomBoards && lobby.availableCustomBoards.length > 0
      ? lobby.availableCustomBoards
      : savedBoards.length > 0
      ? savedBoards
      : lobby?.customBoard
      ? [lobby.customBoard]
      : [];

  const votableBoards = [
    ...LEVELS.map((l) => {
      const dims = getBoardDimensions(l);
      return {
        id: l.id,
        name: `${t.levels[l.id]?.name ?? l.name} (${formatNum(`${dims.cols}×${dims.rows}`, lang)})`,
        hasCrown: l.goalMode === 'crown' || l.goalMode === 'crown_then_opposite',
        isCustom: false,
      };
    }),
    ...roomCustomList.map((cb) => {
      const dims = getBoardDimensions(cb);
      return {
        id: cb.id ? makeCustomSelectionId(cb.id) : 'custom-board',
        name: `${cb.name} (${formatNum(`${dims.cols}×${dims.rows}`, lang)})`,
        hasCrown: cb.goalMode === 'crown' || cb.goalMode === 'crown_then_opposite',
        isCustom: true,
      };
    }),
  ];

  const boardVotesMap = lobby?.boardVotes ?? {};
  const voteCounts = new Map<string, number>();
  for (const bId of Object.values(boardVotesMap)) {
    voteCounts.set(bId, (voteCounts.get(bId) ?? 0) + 1);
  }
  const myVote = localPeerId ? boardVotesMap[localPeerId] : undefined;
  const mostVotedBoardId = computeMostVotedBoardId(boardVotesMap, state.levelId);
  const mostVotedBoardName =
    votableBoards.find((b) => b.id === mostVotedBoardId)?.name ?? displayLevelName;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-modal-title"
    >
      <div className="w-full max-w-[520px] rounded-xl bg-[#11281e] border border-[#315d49] text-[#f4efe6] p-5 sm:p-6 shadow-2xl space-y-4 max-h-[92dvh] overflow-y-auto">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 flex items-center justify-center">
            <PawnToken side={winner.id} hasCrown={true} sizeClass="w-14 h-14" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#fbbf24]">
              <CrownIcon className="w-4 h-4" />
              {t.modals.victoryPrefix} · {displayLevelName}
            </div>
            <h2
              id="victory-modal-title"
              className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white truncate"
            >
              {winner.name} {t.modals.winsSuffix}
            </h2>
            {state.winReason && (
              <p className="text-xs text-[#a9c4b5] mt-0.5">{state.winReason}</p>
            )}
          </div>
        </div>

        {/* Full Podium Rankings */}
        {podiumList.length > 1 && (
          <div className="space-y-1.5" data-testid="victory-podium">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9cb8a8]">
              <Trophy className="w-3.5 h-3.5 text-[#fbbf24]" aria-hidden="true" />
              {t.modals.podiumTitle}
            </div>
            <div className="space-y-1.5">
              {podiumList.map((p, idx) => {
                const pal = PLAYER_PALETTES[p.id];
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#0b1b14] border border-[#224334]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`px-2 py-0.5 rounded border text-xs font-mono-num font-bold ${
                          rankBadgeColors[idx] ?? rankBadgeColors[3]
                        }`}
                      >
                        {rankLabels[idx] ?? `#${formatNum(idx + 1, lang)}`}
                      </span>
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: pal.fill }}
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-white truncate">{p.name}</span>
                    </div>
                    <span className="text-xs text-[#8cab9a] font-mono-num">
                      {t.sides[p.id].shortName}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3 Mastery Stat Tiles */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="p-3 rounded-lg bg-[#0b1b14] border border-[#224334]">
            <div className="text-[11px] text-[#95b3a2]">{t.modals.statTurns}</div>
            <div className="mt-0.5 text-xl font-mono-num font-bold text-white">
              {formatNum(state.turnCount, lang)}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[#0b1b14] border border-[#224334]">
            <div className="text-[11px] text-[#95b3a2]">{t.modals.statSticksPlaced}</div>
            <div className="mt-0.5 text-xl font-mono-num font-bold text-white">
              {formatNum(sticksPlaced, lang)}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[#0b1b14] border border-[#224334]">
            <div className="text-[11px] text-[#95b3a2]">{t.modals.statPlayers}</div>
            <div className="mt-0.5 text-xl font-mono-num font-bold text-white">
              {formatNum(`${state.players.length}P`, lang)}
            </div>
          </div>
        </div>

        {/* Live / Online Round 2 Board Voting */}
        {isOnlineRoom && (
          <div
            data-testid="round2-board-voting"
            className="p-3.5 rounded-xl bg-[#0b1b14] border border-[#28503e] space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#fbbf24]">
              <span className="inline-flex items-center gap-1.5">
                <Vote className="w-4 h-4" aria-hidden="true" />
                {t.modals.voteRound2Title}
              </span>
              {myVote && <span className="text-[11px] text-[#6ee7b7]">{t.modals.yourVote}</span>}
            </div>
            <div className="grid grid-cols-2 gap-1.5 max-h-[168px] overflow-y-auto pr-0.5">
              {votableBoards.map((vb) => {
                const count = voteCounts.get(vb.id) ?? 0;
                const selectedByMe = myVote === vb.id;
                const isLeading = count > 0 && mostVotedBoardId === vb.id;
                return (
                  <button
                    key={vb.id}
                    type="button"
                    data-vote-board={vb.id}
                    onClick={() => onVoteRound2Board?.(vb.id)}
                    className={`flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                      selectedByMe
                        ? 'bg-[#f3ede2] text-[#11261c] border-[#f3ede2]'
                        : isLeading
                        ? 'bg-[#173a2a] text-white border-[#fbbf24]/70'
                        : 'bg-[#10251b] text-[#d5e4dc] border-[#214233] hover:border-[#4c7c65]'
                    }`}
                  >
                    <div className="min-w-0 flex items-center gap-1.5">
                      {vb.isCustom ? (
                        <Sparkles className="w-3 h-3 text-[#fbbf24] shrink-0" aria-hidden="true" />
                      ) : vb.hasCrown ? (
                        <Crown className="w-3 h-3 text-[#fbbf24] shrink-0" aria-hidden="true" />
                      ) : null}
                      <span className="font-semibold truncate">{vb.name}</span>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded font-mono-num text-[10px] font-bold shrink-0 ${
                        selectedByMe
                          ? 'bg-[#11261c] text-[#f3ede2]'
                          : 'bg-[#08150f] text-[#9cb8a8]'
                      }`}
                    >
                      {formatNum(count, lang)} {t.modals.votesCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2.5 pt-1">
          {isOnlineRoom ? (
            <>
              {networkRole === 'host' ? (
                <button
                  type="button"
                  data-start="true"
                  data-testid="start-round2-voted-btn"
                  onClick={() => onStartRound2Voted?.(mostVotedBoardId)}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#e33429] hover:bg-[#cc2b21] text-white font-display font-bold text-sm cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {t.modals.startRound2Voted.replace('{board}', mostVotedBoardName)}
                  </span>
                </button>
              ) : (
                <div className="flex-1 py-3 px-4 rounded-lg bg-[#0b1b14] border border-[#244536] text-xs font-medium text-[#b8cfc2] text-center">
                  {t.modals.waitingHostRound2}
                </div>
              )}
              <button
                type="button"
                onClick={onQuitToTitle}
                className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-lg border border-[#315847] text-[#d5e4dc] hover:bg-[#19392a] text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                {t.modals.titleBtn}
              </button>
            </>
          ) : (
            <>
              {hasNextLevel && (
                <button
                  type="button"
                  data-start="true"
                  onClick={onNextLevel}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#e33429] hover:bg-[#cc2b21] text-white font-display font-bold text-sm whitespace-nowrap cursor-pointer"
                >
                  {t.modals.nextLevel}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                data-start={!hasNextLevel ? 'true' : undefined}
                onClick={onPlayAgain}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-display font-bold text-sm whitespace-nowrap cursor-pointer ${
                  hasNextLevel
                    ? 'bg-[#f3ede2] hover:bg-[#e5dccb] text-[#11261c]'
                    : 'bg-[#e33429] hover:bg-[#cc2b21] text-white'
                }`}
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                {t.modals.playAgain}
              </button>
              <button
                type="button"
                onClick={onQuitToTitle}
                className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-lg border border-[#315847] text-[#d5e4dc] hover:bg-[#19392a] text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                {t.modals.titleBtn}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function LeaveConfirmModal({
  open,
  isOnlineRoom,
  onStay,
  onConfirmLeave,
}: {
  open: boolean;
  isOnlineRoom: boolean;
  onStay: () => void;
  onConfirmLeave: () => void;
}) {
  const { t } = useI18n();
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leave-confirm-title"
      data-testid="leave-confirm-modal"
    >
      <div className="w-full max-w-[390px] rounded-xl bg-[#11281e] border border-[#315d49] text-[#f4efe6] p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#e33429]/15 border border-[#e33429]/40 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-[#fca5a5]" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="leave-confirm-title"
              className="font-display text-lg font-bold tracking-tight text-white"
            >
              {t.modals.leaveConfirmTitle}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#c2d7cb] leading-relaxed">
              {isOnlineRoom ? t.modals.leaveConfirmOnlineBody : t.modals.leaveConfirmLocalBody}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 pt-1">
          <button
            type="button"
            data-testid="stay-in-match-btn"
            onClick={onStay}
            className="flex-1 py-2.5 px-3 rounded-lg bg-[#f3ede2] hover:bg-[#e5dccb] text-[#11261c] font-display font-bold text-sm cursor-pointer whitespace-nowrap"
          >
            {t.modals.stayInMatchBtn}
          </button>
          <button
            type="button"
            data-testid="confirm-leave-match-btn"
            onClick={onConfirmLeave}
            className="flex-1 py-2.5 px-3 rounded-lg bg-[#e33429] hover:bg-[#cc2b21] text-white font-display font-bold text-sm cursor-pointer whitespace-nowrap"
          >
            {t.modals.leaveMatchBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
