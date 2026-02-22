// ============================================================
// SengoCraft - エンティティ基底クラス
// ============================================================

import type { Point } from '../data/types.ts';
import type { Camera } from '../engine/camera.ts';

let nextEntityId = 0;

/** ゲーム内エンティティの基底クラス */
export abstract class GameEntity {
  readonly id: string;
  position: Point;

  constructor(position: Point, idPrefix = 'entity') {
    this.id = `${idPrefix}_${nextEntityId++}`;
    this.position = { x: position.x, y: position.y };
  }

  abstract update(dt: number): void;
  abstract render(ctx: CanvasRenderingContext2D, camera: Camera): void;
}
