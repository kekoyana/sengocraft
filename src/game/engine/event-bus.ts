// ============================================================
// SengoCraft - イベントバス (Pub/Sub)
// ============================================================

import type { GameEventMap } from '../data/types.ts';

type EventCallback<T> = (data: T) => void;

export class EventBus {
  private listeners = new Map<string, Set<EventCallback<unknown>>>();

  on<K extends keyof GameEventMap>(
    event: K,
    callback: EventCallback<GameEventMap[K]>
  ): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback as EventCallback<unknown>);
  }

  off<K extends keyof GameEventMap>(
    event: K,
    callback: EventCallback<GameEventMap[K]>
  ): void {
    const set = this.listeners.get(event);
    if (set) {
      set.delete(callback as EventCallback<unknown>);
    }
  }

  emit<K extends keyof GameEventMap>(event: K, data: GameEventMap[K]): void {
    const set = this.listeners.get(event);
    if (set) {
      for (const cb of set) {
        cb(data);
      }
    }
  }

  clear(): void {
    this.listeners.clear();
  }
}
