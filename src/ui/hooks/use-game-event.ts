// ============================================================
// SengoCraft - useGameEvent フック
// ============================================================
// EventBus のイベントを React ライフサイクルに合わせて購読する。

import { useEffect } from 'react';
import type { EventBus } from '../../game/engine/event-bus.ts';
import type { GameEventMap } from '../../game/data/types.ts';

/**
 * ゲームイベントを購読するフック。
 * コンポーネントのマウント中だけリスナーが有効になり、
 * アンマウント時に自動で解除される。
 */
export function useGameEvent<K extends keyof GameEventMap>(
  eventBus: EventBus | null,
  event: K,
  callback: (data: GameEventMap[K]) => void
): void {
  useEffect(() => {
    if (!eventBus) return;
    eventBus.on(event, callback);
    return () => {
      eventBus.off(event, callback);
    };
  }, [eventBus, event, callback]);
}
