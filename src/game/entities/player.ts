// ============================================================
// SengoCraft - プレイヤーエンティティ
// ============================================================

import type { Point, Player as PlayerData } from '../data/types.ts';
import { EntityType, Direction } from '../data/types.ts';
import {
  PLAYER_SPEED,
  PLAYER_MAX_STAMINA,
  STAMINA_REGEN_RATE,
  WORLD_WIDTH_TILES,
  WORLD_HEIGHT_TILES,
  TILE_SIZE,
} from '../data/constants.ts';
import { createPlayerSprite } from '../engine/sprite.ts';
import { resolveCollision, getSpeedModifierAt } from '../../utils/collision.ts';
import { clamp } from '../../utils/math.ts';
import type { InputState } from '../../input/input-manager.ts';
import type { WorldManager } from '../world/world-manager.ts';
import type { Camera } from '../engine/camera.ts';

/** プレイヤークラス: 移動・当たり判定・スタミナを管理 */
export class PlayerEntity {
  data: PlayerData;

  constructor(position: Point) {
    this.data = {
      id: 'player',
      type: EntityType.PLAYER,
      position: { x: position.x, y: position.y },
      speed: PLAYER_SPEED,
      direction: Direction.DOWN,
      stamina: PLAYER_MAX_STAMINA,
      maxStamina: PLAYER_MAX_STAMINA,
      sprite: createPlayerSprite(),
    };
  }

  /** 入力に基づいて移動 (当たり判定・速度補正付き) */
  move(dt: number, input: InputState, worldManager: WorldManager): boolean {
    const { moveX, moveY } = input;
    if (moveX === 0 && moveY === 0) return false;

    // 斜め移動の正規化
    const len = Math.sqrt(moveX * moveX + moveY * moveY);
    const nx = moveX / len;
    const ny = moveY / len;

    // バイオーム別速度補正
    const speedMod = getSpeedModifierAt(
      this.data.position.x,
      this.data.position.y,
      worldManager
    );

    const speed = this.data.speed * speedMod;
    const newX = this.data.position.x + nx * speed * dt;
    const newY = this.data.position.y + ny * speed * dt;

    // ワールド境界クランプ
    const clampedX = clamp(newX, 0, WORLD_WIDTH_TILES * TILE_SIZE);
    const clampedY = clamp(newY, 0, WORLD_HEIGHT_TILES * TILE_SIZE);

    // 衝突解決
    const resolved = resolveCollision(
      this.data.position,
      { x: clampedX, y: clampedY },
      worldManager
    );

    const moved =
      resolved.x !== this.data.position.x ||
      resolved.y !== this.data.position.y;

    this.data.position.x = resolved.x;
    this.data.position.y = resolved.y;

    // 方向の更新
    if (Math.abs(moveX) >= Math.abs(moveY)) {
      this.data.direction = moveX > 0 ? Direction.RIGHT : Direction.LEFT;
    } else {
      this.data.direction = moveY > 0 ? Direction.DOWN : Direction.UP;
    }

    return moved;
  }

  /** スタミナの自然回復 */
  update(dt: number): void {
    if (this.data.stamina < this.data.maxStamina) {
      this.data.stamina = Math.min(
        this.data.maxStamina,
        this.data.stamina + STAMINA_REGEN_RATE * dt
      );
    }
  }

  /** スタミナを消費する (不足時は false) */
  consumeStamina(amount: number): boolean {
    if (this.data.stamina < amount) return false;
    this.data.stamina -= amount;
    return true;
  }

  /** Canvas に描画 (Renderer が使用) */
  render(ctx: CanvasRenderingContext2D, camera: Camera): void {
    const screen = camera.worldToScreen(this.data.position.x, this.data.position.y);
    const sprite = this.data.sprite;

    ctx.fillStyle = sprite?.color ?? '#FF4444';
    const size = sprite?.width ?? 24;
    ctx.fillRect(
      screen.x - size / 2,
      screen.y - size / 2,
      size,
      size
    );

    // 方向インジケーター
    ctx.fillStyle = '#FFFFFF';
    const indicatorSize = 6;
    let ix = screen.x;
    let iy = screen.y;
    switch (this.data.direction) {
      case Direction.UP:
        iy -= size / 2 - 2;
        break;
      case Direction.DOWN:
        iy += size / 2 - 2;
        break;
      case Direction.LEFT:
        ix -= size / 2 - 2;
        break;
      case Direction.RIGHT:
        ix += size / 2 - 2;
        break;
    }
    ctx.fillRect(
      ix - indicatorSize / 2,
      iy - indicatorSize / 2,
      indicatorSize,
      indicatorSize
    );
  }
}
