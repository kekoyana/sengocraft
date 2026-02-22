// ============================================================
// SengoCraft - ゲームループ (固定タイムステップ)
// ============================================================

import { FIXED_TIMESTEP, MAX_FRAME_SKIP } from '../data/constants.ts';

export type UpdateCallback = (dt: number) => void;
export type RenderCallback = (interpolation: number) => void;

export class GameLoop {
  private updateFn: UpdateCallback;
  private renderFn: RenderCallback;
  private rafId: number | null = null;
  private accumulator = 0;
  private lastTime = 0;
  private running = false;

  constructor(updateFn: UpdateCallback, renderFn: RenderCallback) {
    this.updateFn = updateFn;
    this.renderFn = renderFn;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.accumulator = 0;
    this.rafId = requestAnimationFrame(this.tick);
  }

  stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private tick = (currentTime: number): void => {
    if (!this.running) return;

    const frameTime = Math.min(
      (currentTime - this.lastTime) / 1000,
      FIXED_TIMESTEP * MAX_FRAME_SKIP
    );
    this.lastTime = currentTime;
    this.accumulator += frameTime;

    let updates = 0;
    while (this.accumulator >= FIXED_TIMESTEP && updates < MAX_FRAME_SKIP) {
      this.updateFn(FIXED_TIMESTEP);
      this.accumulator -= FIXED_TIMESTEP;
      updates++;
    }

    const interpolation = this.accumulator / FIXED_TIMESTEP;
    this.renderFn(interpolation);

    this.rafId = requestAnimationFrame(this.tick);
  };
}
