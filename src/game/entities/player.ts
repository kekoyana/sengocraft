// ============================================================
// SengoCraft - プレイヤーエンティティ
// ============================================================

import type { Point, Player as PlayerData } from '../data/types.ts';
import { EntityType, Direction } from '../data/types.ts';
import {
  PLAYER_SPEED,
  PLAYER_MAX_STAMINA,
  STAMINA_REGEN_RATE,
  DASH_SPEED_MULTIPLIER,
  DASH_STAMINA_COST,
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

    // ダッシュ判定: 移動中かつスタミナが残っている場合
    const isDashing = input.dash && this.data.stamina > 0;
    const dashMod = isDashing ? DASH_SPEED_MULTIPLIER : 1.0;

    if (isDashing) {
      this.data.stamina = Math.max(0, this.data.stamina - DASH_STAMINA_COST * dt);
    }

    const speed = this.data.speed * speedMod * dashMod;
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

    // 歩行アニメーション
    this.updateWalkAnimation(dt, moved);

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

  /** 歩行アニメーション用カウンター */
  private walkTimer = 0;

  /** Canvas に描画 - 戦国商人風キャラクター */
  render(ctx: CanvasRenderingContext2D, camera: Camera): void {
    const screen = camera.worldToScreen(this.data.position.x, this.data.position.y);
    const x = screen.x;
    const y = screen.y;
    const dir = this.data.direction;

    // 歩行ボブ
    const bob = Math.sin(this.walkTimer * 8) * 1.5;
    const isMoving = this.walkTimer > 0;

    ctx.save();
    ctx.translate(x, y + bob);

    // ── 影 ──
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 9, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // ── 足 (歩行アニメーション) ──
    const legSwing = isMoving ? Math.sin(this.walkTimer * 10) * 3 : 0;
    ctx.fillStyle = '#3A3A3A';
    // 左足
    ctx.fillRect(-5 + legSwing, 6, 3, 6);
    // 右足
    ctx.fillRect(2 - legSwing, 6, 3, 6);

    // ── 着物 (胴体) ──
    // 外套 (羽織) - 紺色
    ctx.fillStyle = '#1B3A5C';
    ctx.beginPath();
    ctx.moveTo(-9, -4);
    ctx.lineTo(-10, 8);
    ctx.lineTo(10, 8);
    ctx.lineTo(9, -4);
    ctx.closePath();
    ctx.fill();

    // 着物の内側 (えんじ色)
    ctx.fillStyle = '#8B2252';
    ctx.beginPath();
    ctx.moveTo(-2, -3);
    ctx.lineTo(-3, 7);
    ctx.lineTo(3, 7);
    ctx.lineTo(2, -3);
    ctx.closePath();
    ctx.fill();

    // 帯 (金色)
    ctx.fillStyle = '#C8A030';
    ctx.fillRect(-9, 1, 18, 3);

    // ── 腕 ──
    const armSwing = isMoving ? Math.sin(this.walkTimer * 10) * 2 : 0;
    ctx.fillStyle = '#1B3A5C';
    // 左腕
    ctx.fillRect(-12, -2 + armSwing, 4, 8);
    // 右腕
    ctx.fillRect(8, -2 - armSwing, 4, 8);

    // 袖口
    ctx.fillStyle = '#E8D8C0';
    ctx.fillRect(-12, 4 + armSwing, 4, 2);
    ctx.fillRect(8, 4 - armSwing, 4, 2);

    // ── 荷物 (風呂敷包み) - 背中に ──
    if (dir === Direction.UP || dir === Direction.LEFT) {
      ctx.fillStyle = '#D4523A';
      ctx.beginPath();
      ctx.arc(4, -2, 5, 0, Math.PI * 2);
      ctx.fill();
      // 結び目
      ctx.fillStyle = '#A03020';
      ctx.beginPath();
      ctx.moveTo(2, -6);
      ctx.lineTo(4, -7);
      ctx.lineTo(6, -6);
      ctx.fill();
    }

    // ── 顔 ──
    // 肌色
    ctx.fillStyle = '#F0D0A0';
    ctx.beginPath();
    ctx.arc(0, -9, 6, 0, Math.PI * 2);
    ctx.fill();

    // 顔の向き別ディテール
    switch (dir) {
      case Direction.DOWN:
        // 目
        ctx.fillStyle = '#2A2A2A';
        ctx.fillRect(-3, -10, 2, 2);
        ctx.fillRect(1, -10, 2, 2);
        // 口
        ctx.fillStyle = '#C07060';
        ctx.fillRect(-1, -7, 2, 1);
        break;
      case Direction.UP:
        // 後頭部の髪
        ctx.fillStyle = '#2A1A0A';
        ctx.beginPath();
        ctx.arc(0, -10, 5, Math.PI, Math.PI * 2);
        ctx.fill();
        break;
      case Direction.LEFT:
        // 横顔
        ctx.fillStyle = '#2A2A2A';
        ctx.fillRect(-3, -10, 2, 2);
        ctx.fillStyle = '#C07060';
        ctx.fillRect(-2, -7, 1, 1);
        // 髪
        ctx.fillStyle = '#2A1A0A';
        ctx.beginPath();
        ctx.arc(1, -10, 4, -0.5, Math.PI * 0.5);
        ctx.fill();
        break;
      case Direction.RIGHT:
        ctx.fillStyle = '#2A2A2A';
        ctx.fillRect(1, -10, 2, 2);
        ctx.fillStyle = '#C07060';
        ctx.fillRect(1, -7, 1, 1);
        ctx.fillStyle = '#2A1A0A';
        ctx.beginPath();
        ctx.arc(-1, -10, 4, Math.PI * 0.5, Math.PI + 0.5);
        ctx.fill();
        break;
    }

    // ── 笠 (菅笠) ──
    ctx.fillStyle = '#C8B070';
    ctx.beginPath();
    ctx.ellipse(0, -14, 9, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    // 笠の上部
    ctx.fillStyle = '#B8A060';
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(-7, -14);
    ctx.lineTo(7, -14);
    ctx.closePath();
    ctx.fill();
    // 笠の縁取り
    ctx.strokeStyle = '#8A7040';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, -14, 9, 3, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  /** 歩行タイマー更新 (move から呼ぶ) */
  updateWalkAnimation(dt: number, isMoving: boolean): void {
    if (isMoving) {
      this.walkTimer += dt;
    } else {
      this.walkTimer = 0;
    }
  }
}
