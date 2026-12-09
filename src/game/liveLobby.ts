import { PlayerCount, StickLimitSetting } from './types';

export const LIVE_ROOM_TTL_MS = 10 * 60 * 1000;

export interface LiveMatchListing {
  roomCode: string;
  hostName: string;
  levelId: string;
  levelName: string;
  isCustomBoard?: boolean;
  playerCount: PlayerCount;
  joinedPlayers: number;
  spectatorCount: number;
  stickLimit: StickLimitSetting;
  status: 'waiting' | 'playing' | 'finished';
  updatedAt: number;
}

const STORAGE_KEY = 'sb_desigali_live_rooms_v1';
const CHANNEL_NAME = 'sb-desigali-live-lobby-v1';

class LiveMatchRegistry {
  private matches = new Map<string, LiveMatchListing>();
  private listeners = new Set<(matches: LiveMatchListing[]) => void>();
  private channel: BroadcastChannel | null = null;

  constructor() {
    this.loadFromStorage();
    if (typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined') {
      try {
        this.channel = new BroadcastChannel(CHANNEL_NAME);
        this.channel.onmessage = (event: MessageEvent) => {
          const data = event.data as
            | { type: 'UPSERT'; listing: LiveMatchListing }
            | { type: 'REMOVE'; roomCode: string }
            | undefined;
          if (!data) return;
          if (data.type === 'UPSERT' && data.listing) {
            this.matches.set(data.listing.roomCode, data.listing);
            this.saveToStorage();
            this.notify();
          } else if (data.type === 'REMOVE' && data.roomCode) {
            this.matches.delete(data.roomCode);
            this.saveToStorage();
            this.notify();
          }
        };
      } catch {
        this.channel = null;
      }
    }
  }

  private loadFromStorage(): void {
    try {
      if (typeof localStorage === 'undefined') return;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const list = JSON.parse(raw) as LiveMatchListing[];
      const now = Date.now();
      for (const item of list) {
        if (item && now - item.updatedAt < LIVE_ROOM_TTL_MS) {
          this.matches.set(item.roomCode, item);
        }
      }
    } catch {
      // ignore storage errors
    }
  }

  private saveToStorage(): void {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.getLiveMatches()));
    } catch {
      // ignore storage errors
    }
  }

  private notify(): void {
    const active = this.getLiveMatches();
    this.listeners.forEach((cb) => cb(active));
  }

  public getLiveMatches(): LiveMatchListing[] {
    const now = Date.now();
    const list: LiveMatchListing[] = [];
    for (const [code, item] of this.matches.entries()) {
      if (now - item.updatedAt >= LIVE_ROOM_TTL_MS) {
        this.matches.delete(code);
      } else {
        list.push(item);
      }
    }
    return list.sort((a, b) => b.updatedAt - a.updatedAt);
  }

  public upsertMatch(listing: LiveMatchListing): void {
    this.matches.set(listing.roomCode, listing);
    this.saveToStorage();
    this.channel?.postMessage({ type: 'UPSERT', listing });
    this.notify();
  }

  public removeMatch(roomCode: string): void {
    if (!roomCode) return;
    this.matches.delete(roomCode);
    this.saveToStorage();
    this.channel?.postMessage({ type: 'REMOVE', roomCode });
    this.notify();
  }

  public subscribe(cb: (matches: LiveMatchListing[]) => void): () => void {
    this.listeners.add(cb);
    cb(this.getLiveMatches());
    return () => {
      this.listeners.delete(cb);
    };
  }
}

export const liveMatchRegistry = new LiveMatchRegistry();
