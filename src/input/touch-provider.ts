// ============================================================
// SengoCraft - タッチ入力プロバイダー (仮想ジョイスティック + ボタン)
// ============================================================

import type { InputProvider, InputState } from './input-manager.ts';
import {
  JOYSTICK_MAX_RADIUS,
  JOYSTICK_OUTER_RADIUS,
  TOUCH_BUTTON_RADIUS,
} from '../game/data/constants.ts';

/** タッチデバイス判定 */
function isTouchDevice(): boolean {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

/**
 * 仮想ジョイスティック + インタラクトボタンを Canvas 上に描画し、
 * タッチイベントから InputState を生成する。
 */
export class TouchProvider implements InputProvider {
  private canvas: HTMLCanvasElement;
  private state: InputState = { moveX: 0, moveY: 0, interact: false, menu: false, dash: false };
  private active = false;

  // ジョイスティック
  private joystickOrigin = { x: 0, y: 0 };
  private joystickPos = { x: 0, y: 0 };
  private joystickTouchId: number | null = null;

  // ボタン
  private interactPressed = false;
  private interactTouchId: number | null = null;

  // ダッシュボタン (トグル式)
  private dashActive = false;
  private dashTouchId: number | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.active = isTouchDevice();

    if (this.active) {
      canvas.addEventListener('touchstart', this.onTouchStart, { passive: false });
      canvas.addEventListener('touchmove', this.onTouchMove, { passive: false });
      canvas.addEventListener('touchend', this.onTouchEnd, { passive: false });
      canvas.addEventListener('touchcancel', this.onTouchEnd, { passive: false });
    }
  }

  isActive(): boolean {
    return this.active;
  }

  /** ジョイスティックの描画データを返す (Renderer 用) */
  getJoystickRenderData() {
    if (!this.active || this.joystickTouchId === null) return null;
    return {
      originX: this.joystickOrigin.x,
      originY: this.joystickOrigin.y,
      posX: this.joystickPos.x,
      posY: this.joystickPos.y,
      outerRadius: JOYSTICK_OUTER_RADIUS,
    };
  }

  /** インタラクトボタンの描画データを返す */
  getButtonRenderData() {
    if (!this.active) return null;
    const w = this.canvas.width;
    const h = this.canvas.height;
    return {
      x: w - 80,
      y: h - 100,
      radius: TOUCH_BUTTON_RADIUS,
      pressed: this.interactPressed,
    };
  }

  /** ダッシュボタンの描画データを返す */
  getDashButtonRenderData() {
    if (!this.active) return null;
    const w = this.canvas.width;
    const h = this.canvas.height;
    return {
      x: w - 80,
      y: h - 170,
      radius: TOUCH_BUTTON_RADIUS,
      active: this.dashActive,
    };
  }

  private onTouchStart = (e: TouchEvent): void => {
    e.preventDefault();
    const rect = this.canvas.getBoundingClientRect();

    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;

      // ダッシュボタンのタッチ判定
      const dashBtn = this.getDashButtonRenderData();
      if (dashBtn) {
        const ddx = x - dashBtn.x;
        const ddy = y - dashBtn.y;
        if (ddx * ddx + ddy * ddy <= dashBtn.radius * dashBtn.radius * 1.5) {
          this.dashTouchId = touch.identifier;
          this.dashActive = !this.dashActive; // トグル
          continue;
        }
      }

      // インタラクトボタンのタッチ判定
      const btn = this.getButtonRenderData();
      if (btn) {
        const dx = x - btn.x;
        const dy = y - btn.y;
        if (dx * dx + dy * dy <= btn.radius * btn.radius * 1.5) {
          this.interactTouchId = touch.identifier;
          this.interactPressed = true;
          continue;
        }
      }

      // 画面左半分 → ジョイスティック開始
      if (x < this.canvas.width / 2 && this.joystickTouchId === null) {
        this.joystickTouchId = touch.identifier;
        this.joystickOrigin.x = x;
        this.joystickOrigin.y = y;
        this.joystickPos.x = x;
        this.joystickPos.y = y;
      }
    }
  };

  private onTouchMove = (e: TouchEvent): void => {
    e.preventDefault();
    const rect = this.canvas.getBoundingClientRect();

    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];

      if (touch.identifier === this.joystickTouchId) {
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;

        const dx = x - this.joystickOrigin.x;
        const dy = y - this.joystickOrigin.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > JOYSTICK_MAX_RADIUS) {
          // 最大半径にクランプ
          this.joystickPos.x = this.joystickOrigin.x + (dx / dist) * JOYSTICK_MAX_RADIUS;
          this.joystickPos.y = this.joystickOrigin.y + (dy / dist) * JOYSTICK_MAX_RADIUS;
        } else {
          this.joystickPos.x = x;
          this.joystickPos.y = y;
        }
      }
    }
  };

  private onTouchEnd = (e: TouchEvent): void => {
    e.preventDefault();

    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];

      if (touch.identifier === this.joystickTouchId) {
        this.joystickTouchId = null;
        this.joystickPos.x = this.joystickOrigin.x;
        this.joystickPos.y = this.joystickOrigin.y;
      }

      if (touch.identifier === this.interactTouchId) {
        this.interactTouchId = null;
        this.interactPressed = false;
      }

      if (touch.identifier === this.dashTouchId) {
        this.dashTouchId = null;
      }
    }
  };

  update(): void {
    if (!this.active) return;

    if (this.joystickTouchId !== null) {
      const dx = this.joystickPos.x - this.joystickOrigin.x;
      const dy = this.joystickPos.y - this.joystickOrigin.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > 5) {
        this.state.moveX = dx / JOYSTICK_MAX_RADIUS;
        this.state.moveY = dy / JOYSTICK_MAX_RADIUS;
      } else {
        this.state.moveX = 0;
        this.state.moveY = 0;
      }
    } else {
      this.state.moveX = 0;
      this.state.moveY = 0;
    }

    this.state.interact = this.interactPressed;
    this.state.dash = this.dashActive;
  }

  getState(): InputState {
    return { ...this.state };
  }

  destroy(): void {
    this.canvas.removeEventListener('touchstart', this.onTouchStart);
    this.canvas.removeEventListener('touchmove', this.onTouchMove);
    this.canvas.removeEventListener('touchend', this.onTouchEnd);
    this.canvas.removeEventListener('touchcancel', this.onTouchEnd);
  }
}
