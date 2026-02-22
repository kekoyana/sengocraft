// ============================================================
// SengoCraft - 入力マネージャー (アクションベース入力抽象化)
// ============================================================

/** 入力状態 */
export interface InputState {
  moveX: number;  // -1 to 1
  moveY: number;  // -1 to 1
  interact: boolean;
  menu: boolean;
  dash: boolean;
}

/** 入力プロバイダーインターフェース */
export interface InputProvider {
  update(): void;
  getState(): InputState;
  destroy(): void;
}

/** デフォルトの空入力状態 */
function emptyState(): InputState {
  return { moveX: 0, moveY: 0, interact: false, menu: false, dash: false };
}

/**
 * 複数のInputProviderからの入力をマージして統一された入力状態を提供する。
 * キーボードとタッチの同時入力に対応。
 */
export class InputManager {
  private providers: InputProvider[] = [];

  addProvider(provider: InputProvider): void {
    this.providers.push(provider);
  }

  update(): void {
    for (const provider of this.providers) {
      provider.update();
    }
  }

  /** 全プロバイダーの入力をマージして返す */
  getState(): InputState {
    const merged = emptyState();

    for (const provider of this.providers) {
      const state = provider.getState();
      // 移動は加算 (先にマージして後でクランプ)
      merged.moveX += state.moveX;
      merged.moveY += state.moveY;
      // ボタンは OR
      merged.interact = merged.interact || state.interact;
      merged.menu = merged.menu || state.menu;
      merged.dash = merged.dash || state.dash;
    }

    // クランプ
    merged.moveX = Math.max(-1, Math.min(1, merged.moveX));
    merged.moveY = Math.max(-1, Math.min(1, merged.moveY));

    return merged;
  }

  destroy(): void {
    for (const provider of this.providers) {
      provider.destroy();
    }
    this.providers = [];
  }
}
