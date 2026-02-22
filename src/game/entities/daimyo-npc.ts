// ============================================================
// SengoCraft - 大名NPCエンティティ
// ============================================================

import type { DaimyoDefinition, Point } from '../data/types.ts';
import { TILE_SIZE } from '../data/constants.ts';
import type { Camera } from '../engine/camera.ts';

/** 大名NPCの表示・インタラクション管理 */
export class DaimyoNpc {
  readonly def: DaimyoDefinition;
  /** ワールドピクセル座標 */
  readonly worldPos: Point;
  /** インタラクション可能距離 (px) */
  static readonly INTERACT_RADIUS = 64;

  constructor(def: DaimyoDefinition) {
    this.def = def;
    this.worldPos = {
      x: def.position.x * TILE_SIZE + TILE_SIZE / 2,
      y: def.position.y * TILE_SIZE + TILE_SIZE / 2,
    };
  }

  /** プレイヤーがインタラクション範囲内か */
  isPlayerNearby(playerPos: Point): boolean {
    const dx = playerPos.x - this.worldPos.x;
    const dy = playerPos.y - this.worldPos.y;
    return Math.sqrt(dx * dx + dy * dy) <= DaimyoNpc.INTERACT_RADIUS;
  }

  /** Canvas に大名キャラクターを描画 */
  render(ctx: CanvasRenderingContext2D, camera: Camera): void {
    const screen = camera.worldToScreen(this.worldPos.x, this.worldPos.y);
    const x = screen.x;
    const y = screen.y;

    ctx.save();
    ctx.translate(x, y);

    // ── 影 ──
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // ── 袴 (足元) ──
    ctx.fillStyle = '#2B2B3D';
    ctx.beginPath();
    ctx.moveTo(-8, 6);
    ctx.lineTo(-10, 14);
    ctx.lineTo(10, 14);
    ctx.lineTo(8, 6);
    ctx.closePath();
    ctx.fill();

    // ── 鎧の胴 ──
    ctx.fillStyle = this.def.color;
    ctx.beginPath();
    ctx.moveTo(-10, -4);
    ctx.lineTo(-11, 8);
    ctx.lineTo(11, 8);
    ctx.lineTo(10, -4);
    ctx.closePath();
    ctx.fill();

    // 鎧のディテール
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(9, 0);
    ctx.moveTo(-9, 4);
    ctx.lineTo(9, 4);
    ctx.stroke();

    // ── 家紋 (中央に丸) ──
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(0, 2, 3, 0, Math.PI * 2);
    ctx.fill();

    // ── 肩当て ──
    ctx.fillStyle = shadeColor(this.def.color, -30);
    ctx.fillRect(-14, -4, 5, 7);
    ctx.fillRect(9, -4, 5, 7);

    // ── 顔 ──
    ctx.fillStyle = '#F0D0A0';
    ctx.beginPath();
    ctx.arc(0, -10, 7, 0, Math.PI * 2);
    ctx.fill();

    // 目
    ctx.fillStyle = '#2A2A2A';
    ctx.fillRect(-3, -11, 2, 2);
    ctx.fillRect(1, -11, 2, 2);

    // 口 (への字)
    ctx.strokeStyle = '#8A6040';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-2, -7);
    ctx.lineTo(0, -6);
    ctx.lineTo(2, -7);
    ctx.stroke();

    // ── 兜 ──
    ctx.fillStyle = '#4A4A5C';
    ctx.beginPath();
    ctx.ellipse(0, -14, 8, 4, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // 前立て (角)
    ctx.fillStyle = '#DAA520';
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(-3, -16);
    ctx.lineTo(3, -16);
    ctx.closePath();
    ctx.fill();

    // ── 名前ラベル (頭上) ──
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.font = '10px sans-serif';
    const nameWidth = ctx.measureText(this.def.name).width;
    ctx.fillRect(-nameWidth / 2 - 3, -32, nameWidth + 6, 12);
    ctx.fillStyle = '#FFD700';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.def.name, 0, -26);
    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';

    ctx.restore();
  }

  /** インタラクションヒントを描画 */
  renderInteractHint(ctx: CanvasRenderingContext2D, camera: Camera, isNight = false): void {
    const screen = camera.worldToScreen(this.worldPos.x, this.worldPos.y);

    // パルスする「話す」ヒント
    const pulse = Math.sin(Date.now() / 400) * 0.15 + 0.85;

    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.font = '11px sans-serif';
    const text = isNight ? '城門閉鎖中' : '[Space] 話す';
    const textColor = isNight ? '#FF9800' : '#FFC107';
    const tw = ctx.measureText(text).width;
    ctx.fillRect(screen.x - tw / 2 - 4, screen.y + 20, tw + 8, 16);
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, screen.x, screen.y + 28);
    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
  }
}

/** 色のシェード */
function shadeColor(hex: string, amount: number): string {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
  return `rgb(${r},${g},${b})`;
}
