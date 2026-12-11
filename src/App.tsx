import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Copy,
  Check,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Move,
  BrickWall,
  RotateCw,
  Wifi,
  Eye,
  Share2,
  ArrowLeft,
} from 'lucide-react';
import {
  applyGameAction,
  createMatchState,
  getBoardDimensions,
  getCurrentPlayer,
  getPlayerObjectiveDistance,
  validateWallPlacement,
} from './game/engine';
import { chooseBotAction } from './game/bot';
import {
  SavedCustomBoard,
  deleteSavedCustomBoard,
  extractCustomBoardId,
  isCustomSelectionId,
  loadSavedCustomBoards,
  makeCustomSelectionId,
  upsertSavedCustomBoard,
} from './game/customBoards';
import { LEVELS, getLevelById } from './game/levels';
import { LiveMatchListing, liveMatchRegistry } from './game/liveLobby';
import { buildRoomInviteUrl, buildShareText, shareOrCopyRoomInvite } from './game/shareRoom';
import { soundEngine } from './game/sound';
import { loadProgress, saveProgress } from './game/storage';
import {
  BotDifficulty,
  Coord,
  CustomBoardConfig,
  GameAction,
  MatchState,
  Orientation,
  PLAYER_PALETTES,
  PlayerCount,
  PlayerSide,
  SeatSetup,
  StartingSideSetting,
  StickLimitSetting,
  Wall,
} from './game/types';
import {
  EmojiReaction,
  NetworkRole,
  RoomConnectionStatus,
  RoomLobbySnapshot,
  WebRTCRoomManager,
  isValidRoomCode,
  normalizeRoomCode,
} from './game/webrtc';
import { useI18n } from './i18n';
import { formatNum } from './i18n/digits';
import { isGitHubPagesEnvironment, shouldStartOnLandingHome } from './i18n/router';
import { GameBoard } from './components/GameBoard';
import { CrownIcon, DesiGaliLogo, PawnToken } from './components/Icons';
import { HomeScreen } from './components/HomeScreen';
import { TitleScreen } from './components/TitleScreen';
import { WebRTCLobbyModal } from './components/WebRTCLobbyModal';
import { CustomBoardModal } from './components/CustomBoardModal';
import { LeaveConfirmModal, PauseModal, RulesModal, VictoryModal } from './components/GameModals';

type ScreenState = 'home' | 'title' | 'playing' | 'paused' | 'gameover';

const ONLINE_EMOJIS = ['👏', '🔥', '😂', '😮', '🧠', '👑', '🧱', '🙏'] as const;

export default function App() {
  const { lang, t, setLanguage } = useI18n();
  const initialProgress = useMemo(() => loadProgress(), []);

  const hasLandingHome = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('home') === '1') return true;
    return isGitHubPagesEnvironment({
      hostname: window.location.hostname,
      pathname: window.location.pathname,
      baseUrl: import.meta.env.BASE_URL,
    });
  }, []);

  const [screen, setScreen] = useState<ScreenState>(() => {
    if (typeof window === 'undefined') return 'title';
    return shouldStartOnLandingHome({
      hostname: window.location.hostname,
      pathname: window.location.pathname,
      search: window.location.search,
      baseUrl: import.meta.env.BASE_URL,
    })
      ? 'home'
      : 'title';
  });
  const [selectedLevelId, setSelectedLevelId] = useState<string>(LEVELS[0].id);
  const [savedCustomBoards, setSavedCustomBoards] = useState<SavedCustomBoard[]>(() =>
    loadSavedCustomBoards()
  );
  const [playerCount, setPlayerCount] = useState<PlayerCount>(2);
  const [localOpponentMode, setLocalOpponentMode] = useState<'bots' | 'pass'>('bots');
  const [botDifficulty, setBotDifficulty] = useState<BotDifficulty>('smart');
  const [startingSide, setStartingSide] = useState<StartingSideSetting>('random');
  const [stickLimit, setStickLimit] = useState<StickLimitSetting>('default');
  const [titleStatusBanner, setTitleStatusBanner] = useState<string | null>(null);

  const resolveCustomBoardForSelection = useCallback(
    (
      levelId: string,
      boards: SavedCustomBoard[] = savedCustomBoards,
      roomLobby: RoomLobbySnapshot | null = null
    ): CustomBoardConfig | null => {
      if (!isCustomSelectionId(levelId)) return null;
      const targetId = extractCustomBoardId(levelId);
      if (targetId) {
        const localFound = boards.find((b) => b.id === targetId);
        if (localFound) return localFound;
        const lobbyFound = roomLobby?.availableCustomBoards?.find((b) => b.id === targetId);
        if (lobbyFound) return lobbyFound;
        if (roomLobby?.customBoard?.id === targetId) return roomLobby.customBoard;
      }
      return roomLobby?.customBoard ?? boards[0] ?? null;
    },
    [savedCustomBoards]
  );

  const activeCustomBoard = useMemo(
    () => resolveCustomBoardForSelection(selectedLevelId, savedCustomBoards),
    [selectedLevelId, savedCustomBoards, resolveCustomBoardForSelection]
  );

  const [progress, setProgress] = useState(initialProgress);
  const [matchState, setMatchState] = useState<MatchState>(() =>
    createMatchState(LEVELS[0].id, 2)
  );

  // Tactile input state
  const [interactionMode, setInteractionMode] = useState<'auto' | 'move' | 'wall'>('auto');
  const [stagedWall, setStagedWall] = useState<Omit<Wall, 'owner'> | null>(null);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
  const [hoverWallReason, setHoverWallReason] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);

  // Modals
  const [rulesOpen, setRulesOpen] = useState(false);
  const [onlineModalOpen, setOnlineModalOpen] = useState(false);
  const [customDesignerOpen, setCustomDesignerOpen] = useState(false);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const [onlineModalTab, setOnlineModalTab] = useState<'host' | 'join' | 'live'>('host');
  const [initialJoinCode, setInitialJoinCode] = useState('');
  const [copiedHeaderCode, setCopiedHeaderCode] = useState(false);

  // Online Room, Emojis & Live Matches state
  const [onlinePublicLive, setOnlinePublicLive] = useState(true);
  const [liveMatches, setLiveMatches] = useState<LiveMatchListing[]>(() =>
    liveMatchRegistry.getLiveMatches()
  );
  const [networkRole, setNetworkRole] = useState<NetworkRole>('none');
  const [roomStatus, setRoomStatus] = useState<RoomConnectionStatus>('idle');
  const [roomMessage, setRoomMessage] = useState('');
  const [lobby, setLobby] = useState<RoomLobbySnapshot | null>(null);
  const [assignedSide, setAssignedSide] = useState<PlayerSide | null>('south');
  const [activeReactions, setActiveReactions] = useState<EmojiReaction[]>([]);
  const [reactionCooldownUntil, setReactionCooldownUntil] = useState<number>(0);

  const roomRef = useRef<WebRTCRoomManager | null>(null);
  const matchRef = useRef<MatchState>(matchState);
  matchRef.current = matchState;

  const botDifficultyRef = useRef<BotDifficulty>(botDifficulty);
  botDifficultyRef.current = botDifficulty;

  const tRef = useRef(t);
  tRef.current = t;

  const feedbackTimerRef = useRef<number | null>(null);
  const titleBannerTimerRef = useRef<number | null>(null);

  const showNotice = useCallback((msg: string) => {
    setFeedbackNotice(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedbackNotice(null), 4200);
  }, []);

  const showTitleBanner = useCallback((msg: string) => {
    setTitleStatusBanner(msg);
    if (titleBannerTimerRef.current) window.clearTimeout(titleBannerTimerRef.current);
    titleBannerTimerRef.current = window.setTimeout(() => setTitleStatusBanner(null), 5500);
  }, []);

  useEffect(() => {
    document.body.dataset.state = screen === 'home' ? 'title' : screen;
    window.scrollTo({ top: 0 });
  }, [screen]);

  const recordMatchWinIfNeeded = useCallback((next: MatchState) => {
    if (!next.winnerId) return;
    soundEngine.playVictory();
    setScreen('gameover');
    setProgress((prev) => {
      const isStandardLevel = !isCustomSelectionId(next.levelId);
      const cleared =
        !isStandardLevel || prev.clearedLevels.includes(next.levelId)
          ? prev.clearedLevels
          : [...prev.clearedLevels, next.levelId];
      const updated = {
        ...prev,
        clearedLevels: cleared,
        wins: prev.wins + 1,
        matchesPlayed: prev.matchesPlayed + 1,
      };
      saveProgress(updated);
      return updated;
    });
  }, []);

  const commitActionAuthoritatively = useCallback(
    (action: GameAction) => {
      const current = matchRef.current;
      const next = applyGameAction(current, action);
      if (!next) {
        soundEngine.playInvalid();
        return;
      }

      const dict = tRef.current;
      const actorName =
        next.players.find((p) => p.id === action.playerId)?.name ?? action.playerId;

      if (next.lastAction?.finishedRank && !next.winnerId) {
        // Player finished 1st / 2nd while match continues for remaining players!
        soundEngine.playCrown();
        const rankMap = [dict.hud.rank1, dict.hud.rank2, dict.hud.rank3, dict.hud.rank4];
        const rankLabel = rankMap[next.lastAction.finishedRank - 1] ?? `#${next.lastAction.finishedRank}`;
        showNotice(
          `${actorName} ${dict.hud.finishedContinueNotice.replace('{rank}', rankLabel)}`
        );
      } else if (next.lastAction?.claimedCrown || next.lastAction?.stoleCrown) {
        soundEngine.playCrown();
        const tpl = next.lastAction.stoleCrown
          ? dict.hud.stoleCrownNotice
          : dict.hud.claimedCrownNotice;
        showNotice(tpl.replace('{name}', actorName));
      } else if (action.type === 'wall') {
        soundEngine.playWallPlace();
      } else {
        soundEngine.playMove();
      }

      setMatchState(next);
      setStagedWall(null);
      if (roomRef.current?.getRole() === 'host') {
        roomRef.current.hostBroadcastState(next);
      }

      if (next.winnerId) {
        recordMatchWinIfNeeded(next);
      }
    },
    [recordMatchWinIfNeeded, showNotice]
  );

  // Subscribe to serverless Live Matches registry
  useEffect(() => {
    const unsub = liveMatchRegistry.subscribe(setLiveMatches);
    const interval = window.setInterval(() => {
      setLiveMatches(liveMatchRegistry.getLiveMatches());
    }, 2500);
    return () => {
      unsub();
      window.clearInterval(interval);
    };
  }, []);

  // Initialize Online Room Manager once
  useEffect(() => {
    const manager = new WebRTCRoomManager({
      onStatusChange: (status, msg) => {
        setRoomStatus(status);
        setRoomMessage(msg || '');
      },
      onLobbyChange: (nextLobby) => {
        setLobby(nextLobby);
      },
      onRoleAssigned: (role, side) => {
        setNetworkRole(role);
        setAssignedSide(side);
      },
      onMatchState: (remoteState) => {
        setMatchState(remoteState);
        setOnlineModalOpen(false);
        if (remoteState.winnerId) {
          soundEngine.playVictory();
          setScreen('gameover');
        } else {
          setScreen('playing');
          if (remoteState.lastAction?.finishedRank) {
            soundEngine.playCrown();
          } else if (remoteState.lastAction?.type === 'wall') {
            soundEngine.playWallPlace();
          } else if (remoteState.lastAction?.type === 'move') {
            soundEngine.playMove();
          }
        }
      },
      onGuestActionRequest: (action) => {
        commitActionAuthoritatively(action);
      },
      onEmojiReaction: (reaction) => {
        setActiveReactions((prev) => [...prev.slice(-3), reaction]);
        window.setTimeout(() => {
          setActiveReactions((prev) => prev.filter((item) => item.id !== reaction.id));
        }, 2650);
      },
      onHostLeftContinued: () => {
        showNotice(tRef.current.online.hostLeftContinued);
      },
      onRoomClosed: (closedCode, reason) => {
        setNetworkRole('none');
        setAssignedSide('south');
        setLobby(null);
        setRoomStatus('idle');
        setRoomMessage('');
        setScreen('title');
        if (reason === 'inactivity') {
          showTitleBanner(tRef.current.online.roomClosedInactivity.replace('{code}', closedCode));
        }
      },
    });
    roomRef.current = manager;
    return () => {
      manager.destroy();
    };
  }, [commitActionAuthoritatively, showNotice, showTitleBanner]);

  const startLocalMatch = useCallback(
    (
      levelId = selectedLevelId,
      count = playerCount,
      oppMode = localOpponentMode,
      limit = stickLimit,
      boardCfg = activeCustomBoard,
      firstMove = startingSide
    ) => {
      if (roomRef.current && roomRef.current.getRole() !== 'none') {
        roomRef.current.destroy();
        setNetworkRole('none');
        setLobby(null);
        setRoomStatus('idle');
      }

      const overrides: Partial<Record<PlayerSide, Partial<SeatSetup>>> = {
        south: { name: progress.playerName || t.hud.roleYou, control: 'human' },
        west: {
          name: oppMode === 'bots' ? `${t.sides.west.shortName} ${t.hud.roleBot}` : t.sides.west.shortName,
          control: oppMode === 'bots' ? 'bot' : 'human',
        },
        north: {
          name: oppMode === 'bots' ? `${t.sides.north.shortName} ${t.hud.roleBot}` : t.sides.north.shortName,
          control: oppMode === 'bots' ? 'bot' : 'human',
        },
        east: {
          name: oppMode === 'bots' ? `${t.sides.east.shortName} ${t.hud.roleBot}` : t.sides.east.shortName,
          control: oppMode === 'bots' ? 'bot' : 'human',
        },
      };

      const fresh = createMatchState(levelId, count, overrides, limit, boardCfg, firstMove);
      setMatchState(fresh);
      setInteractionMode('auto');
      setStagedWall(null);
      setFeedbackNotice(null);
      setScreen('playing');
      (document.activeElement as HTMLElement | null)?.blur?.();
    },
    [
      selectedLevelId,
      playerCount,
      localOpponentMode,
      stickLimit,
      activeCustomBoard,
      startingSide,
      progress.playerName,
      t,
    ]
  );

  // Support ?autostart=1, ?level=, ?players=, and ?room=SBXXXX query params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      const clean = normalizeRoomCode(roomParam);
      if (isValidRoomCode(clean)) {
        setScreen('title');
        setInitialJoinCode(clean);
        setOnlineModalTab('join');
        setOnlineModalOpen(true);
        return;
      }
    }

    const levelParam = params.get('level');
    const playersParam = Number(params.get('players'));
    const hasValidPlayers = playersParam === 2 || playersParam === 3 || playersParam === 4;
    const validCount: PlayerCount = hasValidPlayers ? (playersParam as PlayerCount) : 2;
    const hasValidLevel = !!(levelParam && LEVELS.some((l) => l.id === levelParam));
    const lvl = hasValidLevel ? levelParam! : LEVELS[0].id;

    if (hasValidLevel) {
      setSelectedLevelId(lvl);
    }
    if (hasValidPlayers) {
      setPlayerCount(validCount);
    }

    if (params.get('autostart') === '1') {
      startLocalMatch(lvl, validCount, 'bots', stickLimit, activeCustomBoard, 'south');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Automatic Bot turn driver (local or online host)
  useEffect(() => {
    if (screen !== 'playing' || matchState.winnerId !== null) return;
    if (networkRole === 'guest' || networkRole === 'spectator') return;

    const active = getCurrentPlayer(matchState);
    if (!active || active.finished || active.control !== 'bot') return;

    const timer = window.setTimeout(() => {
      const botAction = chooseBotAction(matchRef.current, botDifficultyRef.current);
      if (botAction) {
        commitActionAuthoritatively(botAction);
      }
    }, botDifficultyRef.current === 'master' ? 420 : 520);

    return () => window.clearTimeout(timer);
  }, [screen, matchState, networkRole, commitActionAuthoritatively]);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }

      if ((screen === 'home' || screen === 'title') && !onlineModalOpen && !rulesOpen && !customDesignerOpen) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startLocalMatch();
        }
        return;
      }

      if (screen === 'playing') {
        if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
          e.preventDefault();
          setScreen('paused');
        } else if (e.key.toLowerCase() === 'w') {
          e.preventDefault();
          setStagedWall(null);
          setInteractionMode((m) => (m === 'wall' ? 'auto' : 'wall'));
        } else if (e.key.toLowerCase() === 'm') {
          e.preventDefault();
          setMuted((prev) => {
            soundEngine.setMuted(!prev);
            return !prev;
          });
        }
        return;
      }

      if (screen === 'paused') {
        if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
          e.preventDefault();
          setScreen('playing');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [screen, onlineModalOpen, rulesOpen, customDesignerOpen, startLocalMatch]);

  // Active turn permission check
  const activePlayer = getCurrentPlayer(matchState);
  const canLocalAct = useMemo(() => {
    if (screen !== 'playing' || matchState.winnerId !== null || activePlayer.finished) return false;
    if (networkRole === 'spectator') return false;
    if (networkRole === 'none') {
      return activePlayer.control === 'human';
    }
    return assignedSide !== null && activePlayer.id === assignedSide;
  }, [
    screen,
    matchState.winnerId,
    networkRole,
    activePlayer.control,
    activePlayer.id,
    activePlayer.finished,
    assignedSide,
  ]);

  const dispatchLocalPlayerAction = (action: GameAction) => {
    if (!canLocalAct) return;
    if (networkRole === 'guest') {
      roomRef.current?.sendGuestAction(action);
      return;
    }
    commitActionAuthoritatively(action);
  };

  const handleMovePawn = (to: Coord) => {
    setStagedWall(null);
    dispatchLocalPlayerAction({ type: 'move', playerId: activePlayer.id, to });
  };

  const handlePlaceWall = (wall: Omit<Wall, 'owner'>) => {
    setStagedWall(null);
    dispatchLocalPlayerAction({ type: 'wall', playerId: activePlayer.id, wall });
  };

  const handleConfirmStagedWall = () => {
    if (!stagedWall) return;
    const check = validateWallPlacement(matchState, activePlayer.id, stagedWall);
    if (!check.valid) {
      soundEngine.playInvalid();
      showNotice(check.reason || 'Illegal wall placement.');
      setStagedWall(null);
      return;
    }
    handlePlaceWall(stagedWall);
  };

  const handleRotateStagedWall = () => {
    if (!stagedWall) return;
    const dims = getBoardDimensions(matchState);
    const nextO: Orientation = stagedWall.orientation === 'H' ? 'V' : 'H';
    const nextWall: Omit<Wall, 'owner'> = {
      r: Math.min(stagedWall.r, dims.rows - 2),
      c: Math.min(stagedWall.c, dims.cols - 2),
      orientation: nextO,
    };
    setStagedWall(nextWall);
  };

  // Save / Import / Delete Custom Board helpers
  const persistCustomBoard = (board: CustomBoardConfig): SavedCustomBoard => {
    const { list, saved } = upsertSavedCustomBoard(savedCustomBoards, board);
    const selId = makeCustomSelectionId(saved.id);
    setSavedCustomBoards(list);
    setSelectedLevelId(selId);
    if (networkRole === 'host') {
      roomRef.current?.updateHostConfig(
        selId,
        playerCount,
        stickLimit,
        onlinePublicLive,
        saved,
        startingSide,
        botDifficulty,
        list
      );
    }
    return saved;
  };

  // Online Room actions
  const handleOpenOnline = (tab: 'host' | 'join' | 'live' = 'host') => {
    setOnlineModalTab(tab);
    setOnlineModalOpen(true);
  };

  const handleCreateRoom = () => {
    if (!roomRef.current) return;
    roomRef.current.createHostRoom(
      progress.playerName,
      selectedLevelId,
      playerCount,
      stickLimit,
      onlinePublicLive,
      isCustomSelectionId(selectedLevelId) ? activeCustomBoard : null,
      startingSide,
      botDifficulty,
      savedCustomBoards
    );
    setNetworkRole('host');
  };

  const handleJoinRoom = (code: string, requestedRole: 'guest' | 'spectator' = 'guest') => {
    if (!roomRef.current) return;
    roomRef.current.joinRoomByCode(code, progress.playerName, requestedRole);
    setNetworkRole(requestedRole);
  };

  const handleQuickJoinLive = (roomCode: string, requestedRole: 'guest' | 'spectator') => {
    setInitialJoinCode(roomCode);
    setOnlineModalTab('join');
    setOnlineModalOpen(true);
    handleJoinRoom(roomCode, requestedRole);
  };

  const buildOnlineSeatOverrides = (
    roomLobby: RoomLobbySnapshot
  ): Partial<Record<PlayerSide, Partial<SeatSetup>>> => {
    const overrides: Partial<Record<PlayerSide, Partial<SeatSetup>>> = {};
    for (const s of roomLobby.seats) {
      overrides[s.side] = {
        name: s.kind === 'open' ? `${t.sides[s.side].shortName} ${t.hud.roleBot}` : s.name,
        control: s.kind === 'host' ? 'human' : s.kind === 'guest' ? 'remote' : 'bot',
      };
    }
    return overrides;
  };

  const handleHostStartMatch = () => {
    if (!roomRef.current || !lobby) return;
    const overrides = buildOnlineSeatOverrides(lobby);
    const fresh = createMatchState(
      lobby.levelId,
      lobby.playerCount,
      overrides,
      lobby.stickLimit,
      lobby.customBoard,
      lobby.startingSide ?? startingSide
    );
    setMatchState(fresh);
    setSelectedLevelId(lobby.levelId);
    setPlayerCount(lobby.playerCount);
    setOnlineModalOpen(false);
    setScreen('playing');
    roomRef.current.hostStartMatch(fresh);
  };

  const handleStartRound2Voted = (votedBoardId: string) => {
    if (!roomRef.current || !lobby || networkRole !== 'host') return;
    const votedCustom = resolveCustomBoardForSelection(votedBoardId, savedCustomBoards, lobby);
    setSelectedLevelId(votedBoardId);
    roomRef.current.updateHostConfig(
      votedBoardId,
      lobby.playerCount,
      lobby.stickLimit,
      lobby.isPublicLive,
      votedCustom,
      lobby.startingSide ?? startingSide,
      botDifficulty,
      savedCustomBoards
    );
    const overrides = buildOnlineSeatOverrides(lobby);
    const fresh = createMatchState(
      votedBoardId,
      lobby.playerCount,
      overrides,
      lobby.stickLimit,
      votedCustom,
      lobby.startingSide ?? startingSide
    );
    setMatchState(fresh);
    setInteractionMode('auto');
    setFeedbackNotice(null);
    setScreen('playing');
    roomRef.current.hostStartMatch(fresh);
  };

  const handleDisconnectRoom = () => {
    roomRef.current?.destroy({ skipHandoff: true });
    setNetworkRole('none');
    setAssignedSide('south');
    setLobby(null);
    setRoomStatus('idle');
    setRoomMessage('');
  };

  const requestExitMatch = () => {
    if (matchState.winnerId === null || networkRole !== 'none') {
      setLeaveConfirmOpen(true);
      return;
    }
    setStagedWall(null);
    setScreen('title');
  };

  const confirmExitMatch = () => {
    setLeaveConfirmOpen(false);
    setStagedWall(null);
    if (networkRole !== 'none') {
      roomRef.current?.destroy();
      setNetworkRole('none');
      setAssignedSide('south');
      setLobby(null);
      setRoomStatus('idle');
      setRoomMessage('');
    }
    setScreen('title');
  };

  const handleUpdatePlayerName = (name: string) => {
    setProgress((prev) => {
      const updated = { ...prev, playerName: name };
      saveProgress(updated);
      return updated;
    });
  };

  const handleNextLevel = () => {
    const curr = getLevelById(matchState.levelId);
    const next = LEVELS.find((l) => l.index === curr.index + 1) ?? LEVELS[0];
    setSelectedLevelId(next.id);
    if (networkRole === 'host' && lobby) {
      roomRef.current?.updateHostConfig(
        next.id,
        lobby.playerCount,
        lobby.stickLimit,
        lobby.isPublicLive,
        null,
        lobby.startingSide ?? startingSide,
        botDifficulty,
        savedCustomBoards
      );
      const overrides = buildOnlineSeatOverrides(lobby);
      const fresh = createMatchState(
        next.id,
        lobby.playerCount,
        overrides,
        lobby.stickLimit,
        null,
        lobby.startingSide ?? startingSide
      );
      setMatchState(fresh);
      setScreen('playing');
      roomRef.current?.hostStartMatch(fresh);
    } else {
      startLocalMatch(next.id, playerCount, localOpponentMode, stickLimit, null, startingSide);
    }
  };

  const handleRestartMatch = () => {
    if (networkRole === 'host' && lobby) {
      handleHostStartMatch();
    } else {
      startLocalMatch(
        matchState.levelId,
        matchState.players.length as PlayerCount,
        localOpponentMode,
        matchState.stickLimit,
        resolveCustomBoardForSelection(matchState.levelId, savedCustomBoards, lobby),
        startingSide
      );
    }
  };

  const isCustomMatch = isCustomSelectionId(matchState.levelId);
  const currentLevel = getLevelById(matchState.levelId);
  const activeMatchDims = getBoardDimensions(matchState);
  const isTallMatchBoard = activeMatchDims.rows > activeMatchDims.cols;
  const currentBoardTitle = isCustomMatch
    ? matchState.customBoardName || t.title.customBoardBadge
    : `L${formatNum(currentLevel.index, lang)} · ${t.levels[currentLevel.id]?.name ?? currentLevel.name}`;

  const objectiveSummary = useMemo(() => {
    const isCornerSpawn = (matchState.spawnMode ?? 'edges') === 'corners';
    if (matchState.goalMode === 'opposite') return t.hud.objectiveOpposite;
    if (matchState.goalMode === 'bottom_to_top') return t.hud.objectiveBottomToTop;
    if (matchState.goalMode === 'corner') {
      return isCornerSpawn ? t.hud.objectiveCornerDiagonal : t.hud.objectiveCorner;
    }
    if (matchState.goalMode === 'crown') return t.hud.objectiveCrown;
    if (matchState.crownHolderId) {
      const holder = matchState.players.find((p) => p.id === matchState.crownHolderId);
      return `${holder?.name ?? ''} ${t.hud.objectiveCarrierAlert}`;
    }
    return isCornerSpawn ? t.hud.objectiveCrownCornerEscape : t.hud.objectiveCrownEscape;
  }, [matchState.goalMode, matchState.spawnMode, matchState.crownHolderId, matchState.players, t]);

  const copyRoomHeader = () => {
    if (!lobby?.code) return;
    navigator.clipboard?.writeText(lobby.code).catch(() => {});
    setCopiedHeaderCode(true);
    window.setTimeout(() => setCopiedHeaderCode(false), 1600);
  };

  const handleShareActiveRoom = async () => {
    if (!lobby?.code) return;
    const url = buildRoomInviteUrl(lobby.code);
    const text = buildShareText(t.online.shareMessageTemplate, lobby.code, currentBoardTitle);
    await shareOrCopyRoomInvite({
      title: `${t.brand.name} — ${lobby.code}`,
      text,
      url,
    });
    showNotice(t.hud.sharedNotice);
  };

  const handleSendEmoji = (emoji: string) => {
    if (networkRole === 'none' || !roomRef.current) return;
    const now = Date.now();
    if (now < reactionCooldownUntil) return;
    setReactionCooldownUntil(now + 700);
    const senderSide: PlayerSide | 'spectator' =
      networkRole === 'spectator' || !assignedSide ? 'spectator' : assignedSide;
    const senderName =
      progress.playerName ||
      (senderSide === 'spectator' ? t.hud.liveTag : t.sides[senderSide].shortName);
    roomRef.current.sendEmojiReaction(emoji, senderName, senderSide);
  };

  const rankLabels = [t.hud.rank1, t.hud.rank2, t.hud.rank3, t.hud.rank4];
  const canUseStickTool = matchState.unlimitedSticks || activePlayer.wallsLeft > 0;

  return (
    <>
      {screen === 'home' ? (
        <HomeScreen
          onOpenSetup={() => setScreen('title')}
          onQuickPlay={() => startLocalMatch()}
          onOpenOnline={(tab) => {
            setScreen('title');
            handleOpenOnline(tab);
          }}
          onOpenCustomDesigner={() => setCustomDesignerOpen(true)}
        />
      ) : screen === 'title' ? (
        <TitleScreen
          selectedLevelId={selectedLevelId}
          savedBoards={savedCustomBoards}
          playerCount={playerCount}
          localOpponentMode={localOpponentMode}
          botDifficulty={botDifficulty}
          startingSide={startingSide}
          stickLimit={stickLimit}
          clearedLevels={progress.clearedLevels}
          liveMatches={liveMatches}
          statusBanner={titleStatusBanner}
          onSelectLevel={(id) => {
            setSelectedLevelId(id);
            if (networkRole === 'host') {
              const cfg = resolveCustomBoardForSelection(id, savedCustomBoards);
              roomRef.current?.updateHostConfig(
                id,
                playerCount,
                stickLimit,
                onlinePublicLive,
                cfg,
                startingSide,
                botDifficulty,
                savedCustomBoards
              );
            }
          }}
          onSelectPlayerCount={(cnt) => {
            setPlayerCount(cnt);
            if (networkRole === 'host') {
              roomRef.current?.updateHostConfig(
                selectedLevelId,
                cnt,
                stickLimit,
                onlinePublicLive,
                isCustomSelectionId(selectedLevelId) ? activeCustomBoard : null,
                startingSide,
                botDifficulty,
                savedCustomBoards
              );
            }
          }}
          onSelectLocalMode={setLocalOpponentMode}
          onSelectBotDifficulty={(diff) => {
            setBotDifficulty(diff);
            if (networkRole === 'host') {
              roomRef.current?.updateHostConfig(
                selectedLevelId,
                playerCount,
                stickLimit,
                onlinePublicLive,
                isCustomSelectionId(selectedLevelId) ? activeCustomBoard : null,
                startingSide,
                diff,
                savedCustomBoards
              );
            }
          }}
          onSelectStartingSide={(side) => {
            setStartingSide(side);
            if (networkRole === 'host') {
              roomRef.current?.updateHostConfig(
                selectedLevelId,
                playerCount,
                stickLimit,
                onlinePublicLive,
                isCustomSelectionId(selectedLevelId) ? activeCustomBoard : null,
                side,
                botDifficulty,
                savedCustomBoards
              );
            }
          }}
          onSelectStickLimit={(limit) => {
            setStickLimit(limit);
            if (networkRole === 'host') {
              roomRef.current?.updateHostConfig(
                selectedLevelId,
                playerCount,
                limit,
                onlinePublicLive,
                isCustomSelectionId(selectedLevelId) ? activeCustomBoard : null,
                startingSide,
                botDifficulty,
                savedCustomBoards
              );
            }
          }}
          onOpenCustomDesigner={() => setCustomDesignerOpen(true)}
          onUploadCustomBoardJson={(board) => {
            persistCustomBoard(board);
          }}
          onJsonFeedback={showTitleBanner}
          onStartLocal={() => startLocalMatch()}
          onOpenOnline={handleOpenOnline}
          onQuickJoinLive={handleQuickJoinLive}
          onOpenRules={() => setRulesOpen(true)}
          onBackToHome={hasLandingHome ? () => setScreen('home') : undefined}
        />
      ) : (
        <div className="cutting-mat-surface min-h-[100dvh] w-full flex flex-col">
          {/* Compact World-Matched Top Utility Strip */}
          <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 pt-3 pb-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                type="button"
                data-testid="hud-back-logo-btn"
                onClick={requestExitMatch}
                className="hover:opacity-90 transition-opacity cursor-pointer"
                aria-label={t.hud.returnToTitle}
              >
                <DesiGaliLogo compact />
              </button>
              <button
                type="button"
                data-testid="mobile-hud-boards-btn"
                onClick={requestExitMatch}
                className="sm:hidden inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0d2017] border border-[#274b3a] text-[11px] font-semibold text-[#fde68a] hover:bg-[#163628] whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                {t.title.boardsBtn}
              </button>
              <span className="hidden sm:inline text-[#4e7361]" aria-hidden="true">
                /
              </span>
              <div className="hidden sm:flex items-center gap-2 text-sm text-[#d4e3da] truncate">
                <span className="font-semibold text-[#f7f2e8] whitespace-nowrap">
                  {currentBoardTitle}
                </span>
                {(matchState.goalMode === 'crown' ||
                  matchState.goalMode === 'crown_then_opposite') && (
                  <CrownIcon className="w-4 h-4 shrink-0" />
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {lobby && networkRole !== 'none' && (
                <>
                  <button
                    type="button"
                    onClick={copyRoomHeader}
                    className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 h-9 rounded-lg bg-[#0b1b14] border border-[#2c5442] text-xs font-mono-num font-bold text-[#f4efe6] hover:bg-[#143023] cursor-pointer"
                    title={t.hud.copyRoomCode}
                  >
                    {networkRole === 'spectator' ? (
                      <Eye className="w-3.5 h-3.5 text-[#fbbf24]" aria-hidden="true" />
                    ) : (
                      <Wifi className="w-3.5 h-3.5 text-[#34d399]" aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">
                      {networkRole === 'spectator' ? `${t.hud.liveTag} · ${lobby.code}` : lobby.code}
                    </span>
                    <span className="sm:hidden">{lobby.code}</span>
                    {copiedHeaderCode ? (
                      <Check className="w-3.5 h-3.5 text-[#34d399]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 opacity-70 hidden sm:inline" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleShareActiveRoom}
                    data-testid="hud-share-room-btn"
                    aria-label={t.hud.shareRoom}
                    title={t.hud.shareRoom}
                    className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#0b1b14] border border-[#2c5442] text-[#fde68a] hover:bg-[#143023] cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </>
              )}

              {/* Compact EN / Odia switcher */}
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setLanguage(lang === 'en' ? 'odia' : 'en');
                }}
                aria-label={t.lang.switcherAria}
                className="px-2 sm:px-2.5 h-9 rounded-lg bg-[#0d2017] border border-[#274b3a] text-xs font-bold text-[#f3ede2] hover:bg-[#163628] cursor-pointer whitespace-nowrap"
              >
                {lang === 'en' ? t.lang.odia : t.lang.english}
              </button>

              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setMuted((prev) => {
                    soundEngine.setMuted(!prev);
                    return !prev;
                  });
                }}
                aria-label={muted ? t.hud.unmuteSound : t.hud.muteSound}
                className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#0d2017] border border-[#274b3a] text-[#d8e7de] hover:bg-[#163628] cursor-pointer"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setRulesOpen(true);
                }}
                aria-label={t.hud.openRules}
                className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#0d2017] border border-[#274b3a] text-[#d8e7de] hover:bg-[#163628] cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
              </button>

              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleRestartMatch();
                }}
                aria-label={t.hud.restartLevel}
                className="hidden sm:flex w-9 h-9 items-center justify-center rounded-lg bg-[#0d2017] border border-[#274b3a] text-[#d8e7de] hover:bg-[#163628] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setScreen('paused');
                }}
                aria-label={t.hud.pauseMatch}
                className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#0d2017] border border-[#274b3a] text-[#d8e7de] hover:bg-[#163628] cursor-pointer"
              >
                <Pause className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Active Play Arena: Dominant Taped Board + Unified Side/Bottom Perimeter Dock */}
          <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 pb-5 pt-2 sm:pt-1 flex flex-col lg:flex-row items-center justify-center gap-4 lg:gap-10">
            {/* Compact mobile level indicator */}
            <div className="sm:hidden w-full flex items-center justify-between text-xs text-[#b7cec0] px-1">
              <span className="font-semibold text-[#f7f2e8] inline-flex items-center gap-1.5 truncate">
                {currentBoardTitle}
                {(matchState.goalMode === 'crown' ||
                  matchState.goalMode === 'crown_then_opposite') && (
                  <CrownIcon className="w-3.5 h-3.5 shrink-0" />
                )}
              </span>
              <span className="font-mono-num shrink-0">
                {t.hud.turnLabel} {formatNum(matchState.turnCount + 1, lang)}
              </span>
            </div>

            {/* Focal Board Stage */}
            <div
              className={`relative w-full px-2 sm:px-0 mt-1 sm:mt-0 flex flex-col items-center ${
                isTallMatchBoard
                  ? 'max-w-[min(86vw,calc(54dvh*9/13))] sm:max-w-[min(88vw,calc(68dvh*9/13))] lg:max-w-[min(56dvh,420px)]'
                  : 'max-w-[min(94vw,580px)] lg:max-w-[min(74vh,640px)]'
              }`}
            >
              {/* Floating Online Emoji Reaction Toasts (non-blocking, auto-fade) */}
              {activeReactions.length > 0 && (
                <div
                  aria-live="polite"
                  data-testid="emoji-reaction-overlay"
                  className="pointer-events-none absolute -top-3 sm:top-2 inset-x-0 z-40 flex flex-wrap items-center justify-center gap-2 px-3"
                >
                  {activeReactions.map((rx) => {
                    const color =
                      rx.senderSide === 'spectator'
                        ? '#fbbf24'
                        : PLAYER_PALETTES[rx.senderSide].fill;
                    return (
                      <div
                        key={rx.id}
                        className="animate-emoji-pop inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0b1b14]/95 border border-[#32614b] shadow-lg text-sm"
                      >
                        <span className="text-lg leading-none" aria-hidden="true">
                          {rx.emoji}
                        </span>
                        <span className="text-xs font-semibold text-[#f3ede2] max-w-[110px] truncate">
                          {rx.senderName}
                        </span>
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="w-full shrink-0 relative z-10">
                <GameBoard
                  state={matchState}
                  interactionMode={interactionMode}
                  stagedWall={stagedWall}
                  canLocalAct={canLocalAct}
                  onMovePawn={handleMovePawn}
                  onPlaceWall={handlePlaceWall}
                  onStageWall={setStagedWall}
                  onHoverWallReason={setHoverWallReason}
                  onInvalidFeedback={(reason) => {
                    soundEngine.playInvalid();
                    showNotice(reason);
                  }}
                />
              </div>

              {/* Mobile / Touch Stick Confirmation Bar — docked above board/viewport so it never hides behind the board */}
              {stagedWall && canLocalAct && (
                <div
                  data-testid="staged-stick-controls"
                  className="fixed bottom-3 inset-x-3 z-50 lg:static lg:z-40 lg:mt-3.5 max-w-[420px] mx-auto px-2.5 py-2 rounded-xl bg-[#0b1d15]/95 border border-[#3a6b54] shadow-[0_10px_28px_rgba(0,0,0,0.65)] flex items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    data-testid="confirm-staged-stick-btn"
                    onClick={handleConfirmStagedWall}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#e33429] hover:bg-[#cc2b21] text-white text-xs font-bold shadow-md whitespace-nowrap cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {t.hud.confirmStick}
                  </button>
                  <button
                    type="button"
                    data-testid="rotate-staged-stick-btn"
                    onClick={handleRotateStagedWall}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#153628] hover:bg-[#1e4a37] border border-[#2f5e48] text-[#e6f0ea] text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {t.hud.rotateStick}
                  </button>
                  <button
                    type="button"
                    data-testid="cancel-staged-stick-btn"
                    onClick={() => setStagedWall(null)}
                    className="px-3 py-2 rounded-lg bg-[#0d2017] hover:bg-[#173527] border border-[#274b3a] text-[#b8cfc2] text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    {t.hud.cancelStick}
                  </button>
                </div>
              )}

              {/* Subtle status / podium / illegal-stick feedback line */}
              <div className="mt-3 sm:mt-4 min-h-[22px] text-center text-xs sm:text-sm font-medium">
                {feedbackNotice || hoverWallReason ? (
                  <span className="text-[#fde68a]" role="status">
                    {feedbackNotice || hoverWallReason}
                  </span>
                ) : (
                  <span className="text-[#b2ccbd]">{objectiveSummary}</span>
                )}
              </div>
            </div>

            {/* Unified Perimeter Tactical Dock */}
            <aside className="w-full max-w-[540px] lg:w-[320px] shrink-0 flex flex-col gap-3 sm:gap-4">
              {/* Active Turn Banner */}
              <div className="p-3 sm:p-4 rounded-xl bg-[#0d2118] border border-[#254938]">
                <div className="hidden sm:flex items-center justify-between text-xs text-[#95b3a2]">
                  <span>{t.hud.activeTurn}</span>
                  <span className="font-mono-num">
                    {t.hud.turnLabel} {formatNum(matchState.turnCount + 1, lang)}
                  </span>
                </div>

                <div className="sm:mt-2 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 flex items-center justify-center">
                      <PawnToken
                        side={activePlayer.id}
                        hasCrown={activePlayer.hasCrown}
                        sizeClass="w-8 h-8 sm:w-9 sm:h-9"
                      />
                    </div>
                    <div className="min-w-0">
                      <div
                        className="font-display text-base sm:text-lg font-bold text-white leading-tight truncate"
                        data-testid="active-turn-name"
                      >
                        {activePlayer.name}
                      </div>
                      <div className="text-xs text-[#a5c4b3] mt-0.5 truncate">
                        {networkRole === 'spectator'
                          ? t.hud.watchingLive
                          : canLocalAct
                          ? t.hud.yourTurnHint
                          : activePlayer.control === 'bot'
                          ? t.hud.botThinking
                          : t.hud.waitingOnline}
                      </div>
                    </div>
                  </div>
                  <div className="sm:hidden text-right font-mono-num shrink-0">
                    <span className="text-xs font-bold text-[#f4efe6]">
                      {matchState.unlimitedSticks
                        ? '∞'
                        : `${formatNum(activePlayer.wallsLeft, lang)}${t.sticks.sticksShort}`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Tactile Action Controls (Move vs Stick + Rotate) or Spectator Banner */}
              {networkRole === 'spectator' ? (
                <div className="p-3 sm:p-4 rounded-xl bg-[#0d2118] border border-[#254938] flex items-center gap-2.5 text-xs text-[#fde68a]">
                  <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.hud.spectatorBanner}</span>
                </div>
              ) : (
                <div className="p-3 sm:p-4 rounded-xl bg-[#0d2118] border border-[#254938] space-y-2.5">
                  <div className="hidden sm:flex items-center justify-between text-xs text-[#95b3a2]">
                    <span>{t.hud.actionTool}</span>
                    <span className="font-mono-num">
                      {matchState.unlimitedSticks
                        ? t.hud.unlimitedSticks
                        : `${formatNum(activePlayer.wallsLeft, lang)} ${t.hud.sticksLeft}`}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setStagedWall(null);
                        setInteractionMode('auto');
                      }}
                      aria-pressed={interactionMode !== 'wall'}
                      className={`inline-flex items-center justify-center gap-2 py-2 sm:py-2.5 px-3 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        interactionMode !== 'wall'
                          ? 'bg-[#f3ede2] text-[#11261c]'
                          : 'bg-[#143023] text-[#c4dacd] hover:bg-[#1a3e2e]'
                      }`}
                    >
                      <Move className="w-4 h-4" aria-hidden="true" />
                      {t.hud.moveAuto}
                    </button>

                    <button
                      type="button"
                      disabled={!canUseStickTool}
                      onClick={() => {
                        setStagedWall(null);
                        setInteractionMode((m) => (m === 'wall' ? 'auto' : 'wall'));
                      }}
                      aria-pressed={interactionMode === 'wall'}
                      className={`inline-flex items-center justify-center gap-2 py-2 sm:py-2.5 px-3 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                        !canUseStickTool
                          ? 'bg-[#13251d] text-[#5e786a] cursor-not-allowed'
                          : interactionMode === 'wall'
                          ? 'bg-[#e33429] text-white cursor-pointer'
                          : 'bg-[#143023] text-[#c4dacd] hover:bg-[#1a3e2e] cursor-pointer'
                      }`}
                    >
                      <BrickWall className="w-4 h-4" aria-hidden="true" />
                      {t.hud.stickTool}
                    </button>
                  </div>

                  {interactionMode === 'wall' && (
                    <p
                      data-testid="direct-groove-hint"
                      className="text-[11px] text-[#fde68a] bg-[#143023]/90 border border-[#2a5240] rounded-lg px-2.5 py-2 text-center leading-snug"
                    >
                      {t.hud.stickGrooveHint}
                    </p>
                  )}
                </div>
              )}

              {/* Player Roster with Visual Stick Pips, Shortest Path & Continuous Podium Rank Badges */}
              <div className="p-3 sm:p-4 rounded-xl bg-[#0d2118] border border-[#254938] space-y-2">
                <div className="flex items-center justify-between text-xs text-[#95b3a2]">
                  <span>
                    {t.hud.playersHeader} ({formatNum(`${matchState.players.length}P`, lang)})
                  </span>
                  <span>{t.hud.sticksSteps}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                  {matchState.players.map((p) => {
                    const isTurn =
                      p.id === activePlayer.id && !p.finished && matchState.winnerId === null;
                    const dist = getPlayerObjectiveDistance(
                      p,
                      matchState.goalMode,
                      matchState,
                      matchState.walls,
                      matchState.crownHolderId,
                      matchState.spawnMode ?? 'edges'
                    );
                    const pal = PLAYER_PALETTES[p.id];
                    const rankText = p.finishRank ? rankLabels[p.finishRank - 1] : null;

                    return (
                      <div
                        key={p.id}
                        data-player-row={p.id}
                        className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg border transition-colors ${
                          p.finished
                            ? 'bg-[#122a1e] border-[#ca8a04]/55'
                            : isTurn
                            ? 'bg-[#17392a] border-[#5aa07d]'
                            : 'bg-[#0a1a13] border-[#1f3e30]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0"
                            style={{ backgroundColor: pal.fill }}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-semibold text-white truncate">
                                {p.name}
                              </span>
                              {p.hasCrown && <CrownIcon className="w-3.5 h-3.5 shrink-0" />}
                              {rankText && (
                                <span className="px-1.5 py-0.5 rounded bg-[#f59e0b]/20 border border-[#f59e0b]/50 text-[10px] font-mono-num font-bold text-[#fbbf24] shrink-0">
                                  {rankText}
                                </span>
                              )}
                            </div>
                            {/* Mini visual stick pips */}
                            {!p.finished && (
                              <div className="mt-1 flex items-center gap-0.5" aria-hidden="true">
                                {matchState.unlimitedSticks ? (
                                  <span className="text-[10px] font-mono-num text-[#fbbf24]">
                                    ∞ {t.sticks.sticksUnit}
                                  </span>
                                ) : (
                                  <>
                                    {Array.from({ length: Math.min(10, p.wallsLeft) }).map(
                                      (_, i) => (
                                        <span
                                          key={i}
                                          className="w-2.5 h-1 rounded-full"
                                          style={{ backgroundColor: pal.fill }}
                                        />
                                      )
                                    )}
                                    {p.wallsLeft === 0 && (
                                      <span className="text-[10px] text-[#7c9989]">
                                        {t.hud.zeroSticks}
                                      </span>
                                    )}
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="text-right font-mono-num shrink-0">
                          {p.finished ? (
                            <div className="text-xs font-bold text-[#fbbf24]">
                              {t.hud.finishedBadge}
                            </div>
                          ) : (
                            <div
                              className="text-sm font-bold text-[#f4efe6]"
                              data-walls-left={p.wallsLeft}
                            >
                              {matchState.unlimitedSticks
                                ? '∞'
                                : `${formatNum(p.wallsLeft, lang)}${t.sticks.sticksShort}`}{' '}
                              · {Number.isFinite(dist) ? `${formatNum(dist, lang)}s` : '—'}
                            </div>
                          )}
                          <div className="text-[10px] text-[#8cab9a]">
                            {p.control === 'bot'
                              ? t.hud.roleBot
                              : p.id === assignedSide &&
                                networkRole !== 'none' &&
                                networkRole !== 'spectator'
                              ? t.hud.roleYou
                              : p.control === 'remote'
                              ? t.hud.roleOnline
                              : t.hud.roleHuman}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              {/* Online Quick Emoji Reactions Bar (visible in Online Rooms & Live Spectating) */}
              {networkRole !== 'none' && (
                <div
                  data-testid="online-emoji-bar"
                  className="p-3 rounded-xl bg-[#0d2118] border border-[#254938] space-y-2"
                >
                  <div className="flex items-center justify-between text-xs text-[#95b3a2]">
                    <span>{t.hud.reactionsLabel}</span>
                    {lobby?.code && (
                      <span className="font-mono-num text-[11px] text-[#7ea18f]">{lobby.code}</span>
                    )}
                  </div>
                  <div className="grid grid-cols-8 lg:grid-cols-4 gap-1.5">
                    {ONLINE_EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        data-emoji-btn={emoji}
                        onClick={() => handleSendEmoji(emoji)}
                        aria-label={t.hud.sendReactionAria.replace('{emoji}', emoji)}
                        className="h-10 rounded-lg bg-[#091811] hover:bg-[#17392a] active:scale-95 border border-[#214233] text-lg flex items-center justify-center transition-transform cursor-pointer"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </main>
        </div>
      )}

      {/* Modals */}
      <WebRTCLobbyModal
        open={onlineModalOpen}
        initialTab={onlineModalTab}
        initialJoinCode={initialJoinCode}
        playerName={progress.playerName}
        selectedLevelId={selectedLevelId}
        customBoard={activeCustomBoard}
        savedBoards={savedCustomBoards}
        playerCount={playerCount}
        stickLimit={stickLimit}
        botDifficulty={botDifficulty}
        startingSide={startingSide}
        onlinePublicLive={onlinePublicLive}
        liveMatches={liveMatches}
        role={networkRole}
        status={roomStatus}
        statusMessage={roomMessage}
        lobby={lobby}
        assignedSide={assignedSide}
        onChangePlayerName={handleUpdatePlayerName}
        onSelectLevel={(id) => {
          setSelectedLevelId(id);
          if (networkRole === 'host') {
            const cfg = resolveCustomBoardForSelection(id, savedCustomBoards);
            roomRef.current?.updateHostConfig(
              id,
              playerCount,
              stickLimit,
              onlinePublicLive,
              cfg,
              startingSide,
              botDifficulty,
              savedCustomBoards
            );
          }
        }}
        onSelectPlayerCount={(cnt) => {
          setPlayerCount(cnt);
          if (networkRole === 'host') {
            roomRef.current?.updateHostConfig(
              selectedLevelId,
              cnt,
              stickLimit,
              onlinePublicLive,
              isCustomSelectionId(selectedLevelId) ? activeCustomBoard : null,
              startingSide,
              botDifficulty,
              savedCustomBoards
            );
          }
        }}
        onSelectStickLimit={(limit) => {
          setStickLimit(limit);
          if (networkRole === 'host') {
            roomRef.current?.updateHostConfig(
              selectedLevelId,
              playerCount,
              limit,
              onlinePublicLive,
              isCustomSelectionId(selectedLevelId) ? activeCustomBoard : null,
              startingSide,
              botDifficulty,
              savedCustomBoards
            );
          }
        }}
        onSelectBotDifficulty={(diff) => {
          setBotDifficulty(diff);
          if (networkRole === 'host') {
            roomRef.current?.updateHostConfig(
              selectedLevelId,
              playerCount,
              stickLimit,
              onlinePublicLive,
              isCustomSelectionId(selectedLevelId) ? activeCustomBoard : null,
              startingSide,
              diff,
              savedCustomBoards
            );
          }
        }}
        onSelectStartingSide={(side) => {
          setStartingSide(side);
          if (networkRole === 'host') {
            roomRef.current?.updateHostConfig(
              selectedLevelId,
              playerCount,
              stickLimit,
              onlinePublicLive,
              isCustomSelectionId(selectedLevelId) ? activeCustomBoard : null,
              side,
              botDifficulty,
              savedCustomBoards
            );
          }
        }}
        onOpenCustomDesigner={() => {
          setOnlineModalOpen(false);
          setCustomDesignerOpen(true);
        }}
        onTogglePublicLive={(val) => {
          setOnlinePublicLive(val);
          if (networkRole === 'host') {
            roomRef.current?.updateHostConfig(
              selectedLevelId,
              playerCount,
              stickLimit,
              val,
              isCustomSelectionId(selectedLevelId) ? activeCustomBoard : null,
              startingSide,
              botDifficulty,
              savedCustomBoards
            );
          }
        }}
        onCreateRoom={handleCreateRoom}
        onJoinRoom={handleJoinRoom}
        onToggleSeatBot={(side) => roomRef.current?.toggleSeatBot(side)}
        onHostStartMatch={handleHostStartMatch}
        onDisconnect={handleDisconnectRoom}
        onClose={() => setOnlineModalOpen(false)}
      />

      <CustomBoardModal
        open={customDesignerOpen}
        savedBoards={savedCustomBoards}
        activeBoardId={extractCustomBoardId(selectedLevelId) ?? savedCustomBoards[0]?.id ?? null}
        onSaveForLocal={(board) => {
          persistCustomBoard(board);
          setCustomDesignerOpen(false);
          setScreen('title');
        }}
        onSaveAndHostOnline={(board) => {
          persistCustomBoard(board);
          setCustomDesignerOpen(false);
          setScreen('title');
          setOnlineModalTab('host');
          setOnlineModalOpen(true);
        }}
        onImportBoard={(board) => {
          persistCustomBoard(board);
        }}
        onDeleteBoard={(boardId) => {
          const list = deleteSavedCustomBoard(savedCustomBoards, boardId);
          setSavedCustomBoards(list);
          if (extractCustomBoardId(selectedLevelId) === boardId) {
            setSelectedLevelId(list[0] ? makeCustomSelectionId(list[0].id) : LEVELS[0].id);
          }
        }}
        onClose={() => setCustomDesignerOpen(false)}
      />

      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />

      <PauseModal
        open={screen === 'paused'}
        levelName={currentBoardTitle}
        onResume={() => setScreen('playing')}
        onRestart={handleRestartMatch}
        onQuitToTitle={requestExitMatch}
      />

      <LeaveConfirmModal
        open={leaveConfirmOpen}
        isOnlineRoom={networkRole !== 'none'}
        onStay={() => setLeaveConfirmOpen(false)}
        onConfirmLeave={confirmExitMatch}
      />

      {screen === 'gameover' && (
        <VictoryModal
          state={matchState}
          networkRole={networkRole}
          lobby={lobby}
          localPeerId={roomRef.current?.getLocalPeerId() ?? ''}
          savedBoards={savedCustomBoards}
          onVoteRound2Board={(boardId) => roomRef.current?.sendBoardVote(boardId)}
          onStartRound2Voted={handleStartRound2Voted}
          onPlayAgain={handleRestartMatch}
          onNextLevel={handleNextLevel}
          onQuitToTitle={requestExitMatch}
        />
      )}
    </>
  );
}
