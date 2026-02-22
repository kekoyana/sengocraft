// ============================================================
// SengoCraft - キーボード入力プロバイダー
// ============================================================

import type { InputProvider, InputState } from './input-manager.ts';

/**
 * WASD / 矢印キー → InputState 変換
 * Space で interact、Escape で menu
 */
export class KeyboardProvider implements InputProvider {
  private keysPressed = new Set<string>();
  private state: InputState = { moveX: 0, moveY: 0, interact: false, menu: false, dash: false };

  constructor() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    this.keysPressed.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keysPressed.delete(e.code);
  };

  update(): void {
    let moveX = 0;
    let moveY = 0;

    if (this.keysPressed.has('KeyW') || this.keysPressed.has('ArrowUp')) moveY -= 1;
    if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown')) moveY += 1;
    if (this.keysPressed.has('KeyA') || this.keysPressed.has('ArrowLeft')) moveX -= 1;
    if (this.keysPressed.has('KeyD') || this.keysPressed.has('ArrowRight')) moveX += 1;

    this.state.moveX = moveX;
    this.state.moveY = moveY;
    this.state.interact = this.keysPressed.has('Space');
    this.state.menu = this.keysPressed.has('Escape');
    this.state.dash = this.keysPressed.has('ShiftLeft') || this.keysPressed.has('ShiftRight');
  }

  getState(): InputState {
    return { ...this.state };
  }

  destroy(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.keysPressed.clear();
  }
}
