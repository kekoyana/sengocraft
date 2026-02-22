// ============================================================
// SengoCraft - 昼夜サイクルシステム
// ============================================================

import type { TimeOfDay, DayNightState } from '../data/types.ts';
import { GAME_DAY_REAL_SECONDS, GAME_START_TIME } from '../data/constants.ts';

/** 昼夜オーバーレイの色 */
export interface OverlayColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

/** 昼夜サイクル管理 */
export class DayNightSystem {
  private gameTime: number;
  private dayCount: number;
  private prevTimeOfDay: TimeOfDay;

  constructor(gameTime = GAME_START_TIME, dayCount = 1) {
    this.gameTime = gameTime;
    this.dayCount = dayCount;
    this.prevTimeOfDay = this.getTimeOfDay();
  }

  /** 時間を進める */
  update(dt: number): boolean {
    const speed = 1.0 / GAME_DAY_REAL_SECONDS;
    this.gameTime += dt * speed;

    if (this.gameTime >= 1.0) {
      this.gameTime -= 1.0;
      this.dayCount++;
    }

    const current = this.getTimeOfDay();
    const changed = current !== this.prevTimeOfDay;
    this.prevTimeOfDay = current;
    return changed;
  }

  /** 夜に切り替わったかどうか */
  justBecameNight(): boolean {
    return this.prevTimeOfDay === 'night' && this.getTimeOfDay() === 'night';
  }

  /** 現在の時間帯を取得 */
  getTimeOfDay(): TimeOfDay {
    const t = this.gameTime;
    if (t < 0.20 || t >= 0.80) return 'night';
    if (t < 0.30) return 'dawn';
    if (t < 0.70) return 'day';
    return 'dusk';
  }

  /** 状態を取得 */
  getState(): DayNightState {
    return {
      gameTime: this.gameTime,
      dayCount: this.dayCount,
      timeOfDay: this.getTimeOfDay(),
    };
  }

  /** 状態を復元 (ロード用) */
  setState(gameTime: number, dayCount: number): void {
    this.gameTime = gameTime;
    this.dayCount = dayCount;
    this.prevTimeOfDay = this.getTimeOfDay();
  }

  /** 時間帯に応じたオーバーレイ色を返す */
  getOverlayColor(): OverlayColor {
    const t = this.gameTime;

    // 夜 (0.00-0.20, 0.80-1.00)
    const nightColor: OverlayColor = { r: 10, g: 10, b: 40, a: 0.55 };
    // 昼 (透明)
    const dayColor: OverlayColor = { r: 0, g: 0, b: 0, a: 0 };
    // 夕暮れピーク
    const duskColor: OverlayColor = { r: 180, g: 80, b: 20, a: 0.15 };

    if (t < 0.20) {
      // 夜
      return nightColor;
    } else if (t < 0.30) {
      // 夜明け: 夜→昼へ補間
      const ratio = (t - 0.20) / 0.10;
      return lerpColor(nightColor, dayColor, ratio);
    } else if (t < 0.70) {
      // 昼
      return dayColor;
    } else if (t < 0.75) {
      // 夕暮れ前半: 昼→夕暮れピーク
      const ratio = (t - 0.70) / 0.05;
      return lerpColor(dayColor, duskColor, ratio);
    } else if (t < 0.80) {
      // 夕暮れ後半: 夕暮れピーク→夜
      const ratio = (t - 0.75) / 0.05;
      return lerpColor(duskColor, nightColor, ratio);
    } else {
      // 夜
      return nightColor;
    }
  }

  /** 時刻の表示文字列を取得 (HH:MM風) */
  getTimeString(): string {
    // gameTime 0.0 = 0:00, 0.5 = 12:00 として24時間表示
    const totalMinutes = Math.floor(this.gameTime * 24 * 60);
    const hours = Math.floor(totalMinutes / 60) % 24;
    const minutes = totalMinutes % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  }

  /** 時間帯の日本語名 */
  getTimeOfDayLabel(): string {
    switch (this.getTimeOfDay()) {
      case 'night': return '夜';
      case 'dawn': return '夜明け';
      case 'day': return '昼';
      case 'dusk': return '夕暮れ';
    }
  }
}

/** 2色間の線形補間 */
function lerpColor(a: OverlayColor, b: OverlayColor, t: number): OverlayColor {
  return {
    r: Math.round(a.r + (b.r - a.r) * t),
    g: Math.round(a.g + (b.g - a.g) * t),
    b: Math.round(a.b + (b.b - a.b) * t),
    a: a.a + (b.a - a.a) * t,
  };
}
