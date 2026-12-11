import Peer, { DataConnection } from 'peerjs';
import {
  BotDifficulty,
  CustomBoardConfig,
  GameAction,
  MatchState,
  PlayerCount,
  PlayerSide,
  StartingSideSetting,
  StickLimitSetting,
} from './types';
import { isCustomSelectionId } from './customBoards';
import { getActiveSides } from './engine';
import { LEVELS, getLevelById } from './levels';
import { liveMatchRegistry } from './liveLobby';

export type NetworkRole = 'none' | 'host' | 'guest' | 'spectator';

export type RoomConnectionStatus =
  | 'idle'
  | 'creating'
  | 'connecting'
  | 'lobby'
  | 'playing'
  | 'error';

export const ROOM_INACTIVITY_CLOSE_MS = 2 * 60 * 1000;

export interface EmojiReaction {
  id: string;
  emoji: string;
  senderName: string;
  senderSide: PlayerSide | 'spectator';
  timestamp: number;
}

export interface LobbySeat {
  side: PlayerSide;
  name: string;
  kind: 'host' | 'guest' | 'bot' | 'open';
  peerId?: string;
}

export interface RoomLobbySnapshot {
  code: string;
  levelId: string;
  customBoard?: CustomBoardConfig | null;
  availableCustomBoards?: CustomBoardConfig[];
  playerCount: PlayerCount;
  stickLimit: StickLimitSetting;
  botDifficulty?: BotDifficulty;
  startingSide?: StartingSideSetting;
  isPublicLive: boolean;
  seats: LobbySeat[];
  spectators: Array<{ peerId: string; name: string }>;
  started: boolean;
  boardVotes?: Record<string, string>;
  creatorLeft?: boolean;
  lastActivityAt?: number;
}

type WireMessage =
  | { type: 'hello'; peerId: string; name: string; requestedRole: 'guest' | 'spectator' }
  | {
      type: 'welcome';
      role: 'guest' | 'spectator';
      assignedSide: PlayerSide | null;
      lobby: RoomLobbySnapshot;
      state: MatchState | null;
    }
  | { type: 'lobby_update'; lobby: RoomLobbySnapshot }
  | { type: 'start_match'; lobby: RoomLobbySnapshot; state: MatchState }
  | { type: 'state_sync'; state: MatchState }
  | { type: 'action_request'; action: GameAction; fromPeerId: string }
  | { type: 'vote_board'; peerId: string; boardId: string }
  | { type: 'emoji_reaction'; reaction: EmojiReaction; fromPeerId: string }
  | {
      type: 'host_handoff';
      newHostPeerId: string;
      lobby: RoomLobbySnapshot;
      state: MatchState | null;
    }
  | { type: 'room_closed'; reason: string }
  | { type: 'room_full'; reason: string }
  | { type: 'leave'; peerId: string };

const ROOM_CODE_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const PEER_PREFIX = 'sb-desigali-v1-';

/**
 * Generates an SBXXXX room code (SB + 4 random uppercase alphanumeric characters, e.g. SB1A2B).
 */
export function generateRoomCode(): string {
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += ROOM_CODE_CHARS[Math.floor(Math.random() * ROOM_CODE_CHARS.length)];
  }
  return `SB${suffix}`;
}

export function normalizeRoomCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}

export function isValidRoomCode(code: string): boolean {
  return /^SB[A-Z0-9]{4}$/.test(normalizeRoomCode(code));
}

/**
 * Returns the board ID with the highest vote count (ties favor the first reached leader or fallback).
 */
export function computeMostVotedBoardId(
  boardVotes: Record<string, string> | undefined,
  fallbackBoardId: string
): string {
  if (!boardVotes) return fallbackBoardId;
  const counts = new Map<string, number>();
  for (const vote of Object.values(boardVotes)) {
    if (!vote) continue;
    counts.set(vote, (counts.get(vote) ?? 0) + 1);
  }
  if (counts.size === 0) return fallbackBoardId;
  let bestId = fallbackBoardId;
  let bestCount = -1;
  for (const [boardId, count] of counts.entries()) {
    if (count > bestCount) {
      bestCount = count;
      bestId = boardId;
    }
  }
  return bestId;
}

/**
 * Pure state transition for when a room creator leaves mid-match:
 * converts the creator's seat to an AI bot and promotes an online guest so gameplay continues.
 */
export function applyCreatorDepartureHandoff(
  lobby: RoomLobbySnapshot,
  currentMatch: MatchState | null,
  departedPeerId: string
): {
  nextLobby: RoomLobbySnapshot;
  nextMatch: MatchState | null;
  newHostPeerId: string | null;
  shouldCloseRoom: boolean;
} {
  if (!lobby.started || currentMatch?.winnerId) {
    return {
      nextLobby: lobby,
      nextMatch: currentMatch,
      newHostPeerId: null,
      shouldCloseRoom: true,
    };
  }

  const nextHostSeat = lobby.seats.find(
    (s) => s.kind === 'guest' && s.peerId && s.peerId !== departedPeerId
  );

  if (!nextHostSeat || !nextHostSeat.peerId) {
    // No other human guests playing; close if no spectators either
    return {
      nextLobby: lobby,
      nextMatch: currentMatch,
      newHostPeerId: null,
      shouldCloseRoom: lobby.spectators.length === 0,
    };
  }

  const newHostPeerId = nextHostSeat.peerId;
  const departedSeat = lobby.seats.find(
    (s) => s.peerId === departedPeerId || s.kind === 'host'
  );

  const nextSeats: LobbySeat[] = lobby.seats.map((s) => {
    if (s.peerId === newHostPeerId) {
      return { ...s, kind: 'host' };
    }
    if (departedSeat && s.side === departedSeat.side) {
      return {
        ...s,
        kind: 'bot',
        name: `Bot (${s.side})`,
        peerId: undefined,
      };
    }
    return s;
  });

  const nextLobby: RoomLobbySnapshot = {
    ...lobby,
    seats: nextSeats,
    creatorLeft: true,
    lastActivityAt: Date.now(),
  };

  let nextMatch = currentMatch;
  if (currentMatch && departedSeat) {
    nextMatch = {
      ...currentMatch,
      players: currentMatch.players.map((p) =>
        p.id === departedSeat.side
          ? { ...p, control: 'bot', name: `Bot (${p.id})` }
          : p.id === nextHostSeat.side
          ? { ...p, control: 'human' }
          : p
      ),
    };
  }

  return {
    nextLobby,
    nextMatch,
    newHostPeerId,
    shouldCloseRoom: false,
  };
}

export interface RoomCallbacks {
  onStatusChange: (status: RoomConnectionStatus, message?: string) => void;
  onLobbyChange: (lobby: RoomLobbySnapshot) => void;
  onRoleAssigned: (role: NetworkRole, side: PlayerSide | null) => void;
  onMatchState: (state: MatchState) => void;
  onGuestActionRequest?: (action: GameAction) => void;
  onEmojiReaction?: (reaction: EmojiReaction) => void;
  onHostLeftContinued?: () => void;
  onRoomClosed?: (code: string, reason: 'inactivity' | 'closed') => void;
}

/**
 * Serverless Online Room Manager for SBXXXX Desi Quoridor rooms.
 * Supports PeerJS DataChannels, BroadcastChannel multi-tab sync,
 * real-time emoji reactions, Round 2 board voting, creator-leave handoff,
 * 2-minute inactivity auto-close, and Live Match directory listing.
 */
export class WebRTCRoomManager {
  private peer: Peer | null = null;
  private hostConnections = new Map<string, DataConnection>();
  private guestConnection: DataConnection | null = null;
  private broadcastChannel: BroadcastChannel | null = null;

  private role: NetworkRole = 'none';
  private localPeerId: string = `p-${Math.random().toString(36).slice(2, 9)}`;
  private roomCode = '';
  private lobby: RoomLobbySnapshot | null = null;
  private currentMatch: MatchState | null = null;
  private seenReactionIds = new Set<string>();
  private callbacks: RoomCallbacks;

  private lastActivityAt: number = Date.now();
  private watchdogTimer: number | null = null;

  constructor(callbacks: RoomCallbacks) {
    this.callbacks = callbacks;
  }

  public getRole(): NetworkRole {
    return this.role;
  }

  public getRoomCode(): string {
    return this.roomCode;
  }

  public getLobby(): RoomLobbySnapshot | null {
    return this.lobby;
  }

  public getLocalPeerId(): string {
    return this.localPeerId;
  }

  private markActivity(): void {
    this.lastActivityAt = Date.now();
    if (this.lobby) {
      this.lobby = { ...this.lobby, lastActivityAt: this.lastActivityAt };
    }
  }

  private stopInactivityWatchdog(): void {
    if (this.watchdogTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.watchdogTimer);
      this.watchdogTimer = null;
    }
  }

  private startInactivityWatchdog(): void {
    this.stopInactivityWatchdog();
    if (typeof window === 'undefined') return;
    this.watchdogTimer = window.setInterval(() => {
      if (this.role !== 'host' || !this.lobby) return;
      if (Date.now() - this.lastActivityAt >= ROOM_INACTIVITY_CLOSE_MS) {
        const closedCode = this.roomCode;
        this.broadcastFromHost({
          type: 'room_closed',
          reason: 'inactivity',
        });
        liveMatchRegistry.removeMatch(closedCode);
        this.callbacks.onRoomClosed?.(closedCode, 'inactivity');
        this.destroy({ skipHandoff: true });
      }
    }, 5000);
  }

  private resolveBoardTitle(lobby: RoomLobbySnapshot): {
    isCustom: boolean;
    levelName: string;
  } {
    const isCustom = isCustomSelectionId(lobby.levelId) && !!lobby.customBoard;
    if (isCustom && lobby.customBoard) {
      return {
        isCustom: true,
        levelName: lobby.customBoard.name || 'Custom Board',
      };
    }
    const level = getLevelById(lobby.levelId);
    return {
      isCustom: false,
      levelName: level?.name ?? LEVELS[0].name,
    };
  }

  private publishLiveListing(): void {
    if (this.role !== 'host' || !this.lobby || !this.lobby.isPublicLive) return;
    if (!isValidRoomCode(this.lobby.code)) return;
    const { isCustom, levelName } = this.resolveBoardTitle(this.lobby);
    const hostSeat = this.lobby.seats.find((s) => s.kind === 'host');
    const joinedPlayers = this.lobby.seats.filter(
      (s) => s.kind === 'host' || s.kind === 'guest' || s.kind === 'bot'
    ).length;

    const status = this.currentMatch?.winnerId
      ? 'finished'
      : this.lobby.started
      ? 'playing'
      : 'waiting';

    liveMatchRegistry.upsertMatch({
      roomCode: this.lobby.code,
      hostName: hostSeat?.name || (this.lobby.creatorLeft ? 'Live Host' : 'Host'),
      levelId: this.lobby.levelId,
      levelName,
      isCustomBoard: isCustom,
      playerCount: this.lobby.playerCount,
      joinedPlayers,
      spectatorCount: this.lobby.spectators.length,
      stickLimit: this.lobby.stickLimit,
      status,
      updatedAt: Date.now(),
    });
  }

  public createHostRoom(
    hostName: string,
    levelId: string,
    playerCount: PlayerCount,
    stickLimit: StickLimitSetting = 'default',
    isPublicLive = true,
    customBoard: CustomBoardConfig | null = null,
    startingSide: StartingSideSetting = 'random',
    botDifficulty: BotDifficulty = 'smart',
    availableCustomBoards: CustomBoardConfig[] = []
  ): string {
    this.destroy({ skipHandoff: true });
    const code = generateRoomCode();
    this.roomCode = code;
    this.role = 'host';
    this.localPeerId = `${PEER_PREFIX}${code}`;
    this.markActivity();

    const sides = getActiveSides(playerCount);
    this.lobby = {
      code,
      levelId,
      customBoard,
      availableCustomBoards,
      playerCount,
      stickLimit,
      botDifficulty,
      startingSide,
      isPublicLive,
      started: false,
      spectators: [],
      boardVotes: {},
      lastActivityAt: this.lastActivityAt,
      seats: sides.map((side, idx) => ({
        side,
        name: idx === 0 ? hostName.trim() || 'Host' : 'Open Seat',
        kind: idx === 0 ? 'host' : 'open',
        peerId: idx === 0 ? this.localPeerId : undefined,
      })),
    };

    this.callbacks.onStatusChange('creating', 'Opening online room...');
    this.callbacks.onRoleAssigned('host', 'south');
    this.callbacks.onLobbyChange(this.lobby);
    this.publishLiveListing();
    this.startInactivityWatchdog();

    if (typeof BroadcastChannel !== 'undefined') {
      this.broadcastChannel = new BroadcastChannel(`sb-desigali-bc-${code}`);
      this.broadcastChannel.onmessage = (ev: MessageEvent) => {
        const msg = ev.data as WireMessage;
        if (!msg || typeof msg !== 'object') return;
        this.handleIncomingHostOrHandoffMessage(msg, (reply) =>
          this.broadcastChannel?.postMessage(reply)
        );
      };
    }

    try {
      const peer = new Peer(this.localPeerId, {
        config: {
          iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' },
          ],
        },
      });
      this.peer = peer;

      peer.on('open', () => {
        this.callbacks.onStatusChange('lobby', 'Room live - share your SB code');
      });

      peer.on('connection', (conn) => {
        conn.on('open', () => {
          this.hostConnections.set(conn.peer, conn);
        });
        conn.on('data', (raw) => {
          const msg = raw as WireMessage;
          this.handleIncomingHostOrHandoffMessage(msg, (reply) => {
            if (conn.open) conn.send(reply);
          });
        });
        conn.on('close', () => {
          this.hostConnections.delete(conn.peer);
          this.handlePeerDeparture(conn.peer);
        });
      });

      peer.on('error', () => {
        this.callbacks.onStatusChange('lobby', 'Room ready - share your SB code');
      });
    } catch {
      this.callbacks.onStatusChange('lobby', 'Room ready (Local Tab sync active)');
    }

    return code;
  }

  private handleIncomingHostOrHandoffMessage(
    msg: WireMessage,
    sendDirect: (reply: WireMessage) => void
  ): void {
    if (this.role === 'host') {
      this.handleHostMessage(msg, sendDirect);
    }
  }

  public updateHostConfig(
    levelId: string,
    playerCount: PlayerCount,
    stickLimit?: StickLimitSetting,
    isPublicLive?: boolean,
    customBoard?: CustomBoardConfig | null,
    startingSide?: StartingSideSetting,
    botDifficulty?: BotDifficulty,
    availableCustomBoards?: CustomBoardConfig[]
  ): void {
    if (this.role !== 'host' || !this.lobby) return;
    this.markActivity();
    const sides = getActiveSides(playerCount);
    const oldSeats = new Map(this.lobby.seats.map((s) => [s.side, s]));
    const newSeats: LobbySeat[] = sides.map((side, idx) => {
      const existing = oldSeats.get(side);
      if (existing) return existing;
      return {
        side,
        name: idx === 0 ? 'Host' : 'Open Seat',
        kind: idx === 0 ? 'host' : 'open',
      };
    });

    const nextPublic = isPublicLive !== undefined ? isPublicLive : this.lobby.isPublicLive;
    const nextStickLimit = stickLimit !== undefined ? stickLimit : this.lobby.stickLimit;
    const nextCustomBoard = customBoard !== undefined ? customBoard : this.lobby.customBoard;
    const nextStartingSide = startingSide !== undefined ? startingSide : this.lobby.startingSide;
    const nextBotDiff = botDifficulty !== undefined ? botDifficulty : this.lobby.botDifficulty;
    const nextAvailCustom =
      availableCustomBoards !== undefined
        ? availableCustomBoards
        : this.lobby.availableCustomBoards;

    this.lobby = {
      ...this.lobby,
      levelId,
      customBoard: nextCustomBoard,
      availableCustomBoards: nextAvailCustom,
      playerCount,
      stickLimit: nextStickLimit,
      botDifficulty: nextBotDiff,
      startingSide: nextStartingSide,
      isPublicLive: nextPublic,
      seats: newSeats,
    };

    if (!nextPublic) {
      liveMatchRegistry.removeMatch(this.lobby.code);
    } else {
      this.publishLiveListing();
    }

    this.callbacks.onLobbyChange(this.lobby);
    this.broadcastFromHost({ type: 'lobby_update', lobby: this.lobby });
  }

  public toggleSeatBot(side: PlayerSide): void {
    if (this.role !== 'host' || !this.lobby) return;
    this.markActivity();
    this.lobby = {
      ...this.lobby,
      seats: this.lobby.seats.map((s) => {
        if (s.side !== side || s.kind === 'host' || s.kind === 'guest') return s;
        if (s.kind === 'open') {
          return { ...s, kind: 'bot', name: `Desi Bot (${side})` };
        }
        return { ...s, kind: 'open', name: 'Open Seat' };
      }),
    };
    this.publishLiveListing();
    this.callbacks.onLobbyChange(this.lobby);
    this.broadcastFromHost({ type: 'lobby_update', lobby: this.lobby });
  }

  public hostStartMatch(initialState: MatchState): void {
    if (this.role !== 'host' || !this.lobby) return;
    this.markActivity();
    this.currentMatch = initialState;
    this.lobby = {
      ...this.lobby,
      started: true,
      boardVotes: {},
    };
    this.publishLiveListing();
    this.callbacks.onStatusChange('playing', 'Match live');
    this.callbacks.onLobbyChange(this.lobby);
    this.broadcastFromHost({
      type: 'start_match',
      lobby: this.lobby,
      state: initialState,
    });
  }

  public hostBroadcastState(state: MatchState): void {
    if (this.role !== 'host') return;
    this.markActivity();
    this.currentMatch = state;
    this.publishLiveListing();
    this.broadcastFromHost({ type: 'state_sync', state });
  }

  public sendBoardVote(boardId: string): void {
    if (this.role === 'none' || !this.lobby) return;
    this.markActivity();
    if (this.role === 'host') {
      this.lobby = {
        ...this.lobby,
        boardVotes: {
          ...(this.lobby.boardVotes ?? {}),
          [this.localPeerId]: boardId,
        },
      };
      this.callbacks.onLobbyChange(this.lobby);
      this.broadcastFromHost({ type: 'lobby_update', lobby: this.lobby });
      return;
    }

    // Optimistic local vote preview while sending to host
    this.lobby = {
      ...this.lobby,
      boardVotes: {
        ...(this.lobby.boardVotes ?? {}),
        [this.localPeerId]: boardId,
      },
    };
    this.callbacks.onLobbyChange(this.lobby);

    const msg: WireMessage = { type: 'vote_board', peerId: this.localPeerId, boardId };
    if (this.guestConnection?.open) {
      this.guestConnection.send(msg);
    } else if (this.broadcastChannel) {
      this.broadcastChannel.postMessage(msg);
    }
  }

  public joinRoomByCode(
    rawCode: string,
    guestName: string,
    requestedRole: 'guest' | 'spectator' = 'guest'
  ): void {
    const code = normalizeRoomCode(rawCode);
    if (!isValidRoomCode(code)) {
      this.callbacks.onStatusChange('error', 'Enter a valid SBXXXX code (for example SB1A2B).');
      return;
    }

    this.destroy({ skipHandoff: true });
    this.roomCode = code;
    this.role = requestedRole;
    this.localPeerId = `${requestedRole}-${Math.random().toString(36).slice(2, 9)}`;
    this.markActivity();
    this.callbacks.onStatusChange(
      'connecting',
      requestedRole === 'spectator'
        ? `Tuning in live to ${code}...`
        : `Connecting to room ${code}...`
    );

    let connected = false;
    const helloPayload: WireMessage = {
      type: 'hello',
      peerId: this.localPeerId,
      name: guestName.trim() || (requestedRole === 'spectator' ? 'Viewer' : 'Guest'),
      requestedRole,
    };

    if (typeof BroadcastChannel !== 'undefined') {
      this.broadcastChannel = new BroadcastChannel(`sb-desigali-bc-${code}`);
      this.broadcastChannel.onmessage = (ev: MessageEvent) => {
        const msg = ev.data as WireMessage;
        if (!msg || typeof msg !== 'object') return;
        if (this.role === 'host') {
          this.handleHostMessage(msg, (reply) => this.broadcastChannel?.postMessage(reply));
          return;
        }
        if (
          msg.type === 'welcome' ||
          msg.type === 'lobby_update' ||
          msg.type === 'start_match' ||
          msg.type === 'state_sync' ||
          msg.type === 'emoji_reaction' ||
          msg.type === 'host_handoff' ||
          msg.type === 'room_closed' ||
          msg.type === 'room_full'
        ) {
          connected = true;
          this.handleGuestMessage(msg);
        }
      };
      this.broadcastChannel.postMessage(helloPayload);
    }

    try {
      const peer = new Peer(this.localPeerId, {
        config: {
          iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' },
          ],
        },
      });
      this.peer = peer;

      peer.on('open', () => {
        if (connected) return;
        const conn = peer.connect(`${PEER_PREFIX}${code}`, { reliable: true });
        this.guestConnection = conn;

        conn.on('open', () => {
          connected = true;
          conn.send(helloPayload);
        });

        conn.on('data', (raw) => {
          this.handleGuestMessage(raw as WireMessage);
        });

        conn.on('close', () => {
          // If the host closed cleanly via handoff or room_closed, role/state is already updated.
          if (this.role !== 'host' && this.role !== 'none') {
            this.callbacks.onStatusChange('error', 'Disconnected from host.');
          }
        });

        conn.on('error', () => {
          if (!connected) {
            this.callbacks.onStatusChange(
              'error',
              `Could not reach room ${code}. Double-check the SB code and ensure the host is online.`
            );
          }
        });
      });

      peer.on('error', () => {
        if (!connected) {
          this.callbacks.onStatusChange(
            'error',
            `Room ${code} not found. Verify the SB code and try again.`
          );
        }
      });
    } catch {
      if (!connected) {
        this.callbacks.onStatusChange('error', 'Online room connection unavailable.');
      }
    }
  }

  public sendGuestAction(action: GameAction): void {
    if (this.role !== 'guest') return;
    this.markActivity();
    const payload: WireMessage = {
      type: 'action_request',
      action,
      fromPeerId: this.localPeerId,
    };
    if (this.guestConnection?.open) {
      this.guestConnection.send(payload);
    } else if (this.broadcastChannel) {
      this.broadcastChannel.postMessage(payload);
    }
  }

  private emitReactionOnce(reaction: EmojiReaction): void {
    if (this.seenReactionIds.has(reaction.id)) return;
    this.seenReactionIds.add(reaction.id);
    if (this.seenReactionIds.size > 120) {
      const oldest = this.seenReactionIds.values().next().value;
      if (oldest) this.seenReactionIds.delete(oldest);
    }
    this.callbacks.onEmojiReaction?.(reaction);
  }

  public sendEmojiReaction(
    emoji: string,
    senderName: string,
    senderSide: PlayerSide | 'spectator'
  ): EmojiReaction | null {
    if (this.role === 'none') return null;
    const reaction: EmojiReaction = {
      id: `rx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      emoji,
      senderName: senderName.trim() || 'Player',
      senderSide,
      timestamp: Date.now(),
    };
    const payload: WireMessage = {
      type: 'emoji_reaction',
      reaction,
      fromPeerId: this.localPeerId,
    };

    this.emitReactionOnce(reaction);

    if (this.role === 'host') {
      this.broadcastFromHost(payload);
    } else if (this.guestConnection?.open) {
      this.guestConnection.send(payload);
    } else if (this.broadcastChannel) {
      this.broadcastChannel.postMessage(payload);
    }
    return reaction;
  }

  private handleHostMessage(msg: WireMessage, sendDirect: (reply: WireMessage) => void): void {
    if (!this.lobby) return;

    if (msg.type === 'hello') {
      this.markActivity();
      if (msg.requestedRole === 'spectator' || this.lobby.started) {
        const already = this.lobby.spectators.some((sp) => sp.peerId === msg.peerId);
        if (!already) {
          this.lobby = {
            ...this.lobby,
            spectators: [...this.lobby.spectators, { peerId: msg.peerId, name: msg.name.slice(0, 18) }],
          };
        }
        this.publishLiveListing();
        this.callbacks.onLobbyChange(this.lobby);
        sendDirect({
          type: 'welcome',
          role: 'spectator',
          assignedSide: null,
          lobby: this.lobby,
          state: this.currentMatch,
        });
        this.broadcastFromHost({ type: 'lobby_update', lobby: this.lobby });
        return;
      }

      const existing = this.lobby.seats.find((s) => s.peerId === msg.peerId);
      if (existing) {
        sendDirect({
          type: 'welcome',
          role: 'guest',
          assignedSide: existing.side,
          lobby: this.lobby,
          state: this.currentMatch,
        });
        return;
      }

      const openSeat = this.lobby.seats.find((s) => s.kind === 'open');
      if (!openSeat) {
        const alreadySpec = this.lobby.spectators.some((sp) => sp.peerId === msg.peerId);
        if (!alreadySpec) {
          this.lobby = {
            ...this.lobby,
            spectators: [...this.lobby.spectators, { peerId: msg.peerId, name: msg.name.slice(0, 18) }],
          };
        }
        this.publishLiveListing();
        this.callbacks.onLobbyChange(this.lobby);
        sendDirect({
          type: 'welcome',
          role: 'spectator',
          assignedSide: null,
          lobby: this.lobby,
          state: this.currentMatch,
        });
        this.broadcastFromHost({ type: 'lobby_update', lobby: this.lobby });
        return;
      }

      this.lobby = {
        ...this.lobby,
        seats: this.lobby.seats.map((s) =>
          s.side === openSeat.side
            ? { ...s, kind: 'guest', name: msg.name.slice(0, 18), peerId: msg.peerId }
            : s
        ),
      };

      this.publishLiveListing();
      this.callbacks.onLobbyChange(this.lobby);
      sendDirect({
        type: 'welcome',
        role: 'guest',
        assignedSide: openSeat.side,
        lobby: this.lobby,
        state: this.currentMatch,
      });
      this.broadcastFromHost({ type: 'lobby_update', lobby: this.lobby });
      return;
    }

    if (msg.type === 'action_request') {
      this.markActivity();
      this.callbacks.onGuestActionRequest?.(msg.action);
      return;
    }

    if (msg.type === 'vote_board') {
      this.markActivity();
      this.lobby = {
        ...this.lobby,
        boardVotes: {
          ...(this.lobby.boardVotes ?? {}),
          [msg.peerId]: msg.boardId,
        },
      };
      this.callbacks.onLobbyChange(this.lobby);
      this.broadcastFromHost({ type: 'lobby_update', lobby: this.lobby });
      return;
    }

    if (msg.type === 'emoji_reaction') {
      if (this.seenReactionIds.has(msg.reaction.id)) return;
      this.emitReactionOnce(msg.reaction);
      this.broadcastFromHost(msg);
      return;
    }

    if (msg.type === 'leave') {
      this.handlePeerDeparture(msg.peerId);
    }
  }

  private handlePeerDeparture(peerId: string): void {
    if (!this.lobby) return;
    const hadSeat = this.lobby.seats.some((s) => s.peerId === peerId);
    const hadSpec = this.lobby.spectators.some((sp) => sp.peerId === peerId);
    if (!hadSeat && !hadSpec) return;

    const departingSeat = this.lobby.seats.find((s) => s.peerId === peerId);

    this.lobby = {
      ...this.lobby,
      spectators: this.lobby.spectators.filter((sp) => sp.peerId !== peerId),
      seats: this.lobby.seats.map((s) =>
        s.peerId === peerId
          ? {
              ...s,
              kind: this.lobby!.started ? 'bot' : 'open',
              name: this.lobby!.started ? `Bot (${s.side})` : 'Open Seat',
              peerId: undefined,
            }
          : s
      ),
    };

    if (this.lobby.started && this.currentMatch && departingSeat) {
      this.currentMatch = {
        ...this.currentMatch,
        players: this.currentMatch.players.map((p) =>
          p.id === departingSeat.side ? { ...p, control: 'bot', name: `Bot (${p.id})` } : p
        ),
      };
      this.callbacks.onMatchState(this.currentMatch);
      this.broadcastFromHost({ type: 'state_sync', state: this.currentMatch });
    }

    this.publishLiveListing();
    this.callbacks.onLobbyChange(this.lobby);
    this.broadcastFromHost({ type: 'lobby_update', lobby: this.lobby });
  }

  private handleGuestMessage(msg: WireMessage): void {
    if (msg.type === 'room_full') {
      this.callbacks.onStatusChange('error', msg.reason);
      return;
    }
    if (msg.type === 'room_closed') {
      const closedCode = this.roomCode;
      this.destroy({ skipHandoff: true });
      this.callbacks.onRoomClosed?.(
        closedCode,
        msg.reason === 'inactivity' ? 'inactivity' : 'closed'
      );
      return;
    }
    if (msg.type === 'host_handoff') {
      this.lobby = msg.lobby;
      this.currentMatch = msg.state;
      this.markActivity();
      this.callbacks.onLobbyChange(msg.lobby);
      if (msg.state) {
        this.callbacks.onMatchState(msg.state);
      }
      if (msg.newHostPeerId === this.localPeerId) {
        const mySeat = msg.lobby.seats.find((s) => s.peerId === this.localPeerId);
        this.role = 'host';
        this.callbacks.onRoleAssigned('host', mySeat?.side ?? null);
        this.callbacks.onStatusChange('playing', 'Host left - continuing match');
        this.publishLiveListing();
        this.startInactivityWatchdog();
      }
      this.callbacks.onHostLeftContinued?.();
      return;
    }
    if (msg.type === 'welcome') {
      this.role = msg.role;
      this.lobby = msg.lobby;
      this.currentMatch = msg.state;
      this.markActivity();
      this.callbacks.onRoleAssigned(msg.role, msg.assignedSide);
      this.callbacks.onLobbyChange(msg.lobby);
      if (msg.state) {
        this.callbacks.onStatusChange(
          'playing',
          msg.role === 'spectator' ? `Watching ${msg.lobby.code} live` : 'Joined active match'
        );
        this.callbacks.onMatchState(msg.state);
      } else {
        this.callbacks.onStatusChange('lobby', `Connected to room ${msg.lobby.code}`);
      }
      return;
    }
    if (msg.type === 'lobby_update') {
      this.lobby = msg.lobby;
      this.markActivity();
      this.callbacks.onLobbyChange(msg.lobby);
      return;
    }
    if (msg.type === 'start_match') {
      this.lobby = msg.lobby;
      this.currentMatch = msg.state;
      this.markActivity();
      this.callbacks.onLobbyChange(msg.lobby);
      this.callbacks.onStatusChange('playing', 'Match started');
      this.callbacks.onMatchState(msg.state);
      return;
    }
    if (msg.type === 'state_sync') {
      this.currentMatch = msg.state;
      this.markActivity();
      this.callbacks.onMatchState(msg.state);
      return;
    }
    if (msg.type === 'emoji_reaction') {
      this.emitReactionOnce(msg.reaction);
    }
  }

  private broadcastFromHost(msg: WireMessage): void {
    for (const conn of this.hostConnections.values()) {
      if (conn.open) {
        conn.send(msg);
      }
    }
    if (this.broadcastChannel) {
      this.broadcastChannel.postMessage(msg);
    }
  }

  public destroy(options?: { skipHandoff?: boolean }): void {
    this.stopInactivityWatchdog();

    if (this.role === 'host' && this.roomCode && this.lobby) {
      if (!options?.skipHandoff && this.lobby.started && !this.currentMatch?.winnerId) {
        const handoff = applyCreatorDepartureHandoff(
          this.lobby,
          this.currentMatch,
          this.localPeerId
        );
        if (!handoff.shouldCloseRoom && handoff.newHostPeerId) {
          this.broadcastFromHost({
            type: 'host_handoff',
            newHostPeerId: handoff.newHostPeerId,
            lobby: handoff.nextLobby,
            state: handoff.nextMatch,
          });
          liveMatchRegistry.upsertMatch({
            roomCode: handoff.nextLobby.code,
            hostName:
              handoff.nextLobby.seats.find((s) => s.kind === 'host')?.name || 'Live Host',
            levelId: handoff.nextLobby.levelId,
            levelName: this.resolveBoardTitle(handoff.nextLobby).levelName,
            isCustomBoard: this.resolveBoardTitle(handoff.nextLobby).isCustom,
            playerCount: handoff.nextLobby.playerCount,
            joinedPlayers: handoff.nextLobby.seats.filter((s) => s.kind !== 'open').length,
            spectatorCount: handoff.nextLobby.spectators.length,
            stickLimit: handoff.nextLobby.stickLimit,
            status: 'playing',
            updatedAt: Date.now(),
          });
        } else {
          this.broadcastFromHost({ type: 'room_closed', reason: 'closed' });
          liveMatchRegistry.removeMatch(this.roomCode);
        }
      } else {
        this.broadcastFromHost({ type: 'room_closed', reason: 'closed' });
        liveMatchRegistry.removeMatch(this.roomCode);
      }
    }

    if ((this.role === 'guest' || this.role === 'spectator') && this.broadcastChannel) {
      this.broadcastChannel.postMessage({
        type: 'leave',
        peerId: this.localPeerId,
      } satisfies WireMessage);
    }

    for (const conn of this.hostConnections.values()) {
      try {
        conn.close();
      } catch {
        // ignore
      }
    }
    this.hostConnections.clear();

    try {
      this.guestConnection?.close();
    } catch {
      // ignore
    }
    this.guestConnection = null;

    try {
      this.peer?.destroy();
    } catch {
      // ignore
    }
    this.peer = null;

    try {
      this.broadcastChannel?.close();
    } catch {
      // ignore
    }
    this.broadcastChannel = null;

    this.role = 'none';
    this.roomCode = '';
    this.lobby = null;
    this.currentMatch = null;
    this.seenReactionIds.clear();
  }
}
