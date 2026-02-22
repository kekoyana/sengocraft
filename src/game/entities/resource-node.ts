// ============================================================
// SengoCraft - 資源ノードエンティティ
// ============================================================

import type { ResourceNodeData } from '../data/types.ts';
import type { ItemDefinition } from '../data/types.ts';
import { RESOURCE_NODE_RADIUS } from '../data/constants.ts';
import { ITEM_MAP } from '../data/items.ts';
import type { Camera } from '../engine/camera.ts';

/** 資源ノード: 枯渇・再生の状態を管理する */
export class ResourceNode {
  data: ResourceNodeData;

  constructor(data: ResourceNodeData) {
    this.data = data;
  }

  /** アイテム定義を取得 */
  getItemDef(): ItemDefinition | undefined {
    return ITEM_MAP.get(this.data.itemId);
  }

  /** 枯渇させる */
  deplete(): void {
    this.data.depleted = true;
    this.data.regenTimer = this.data.regenTime;
  }

  /** 毎フレーム更新: 枯渇中なら再生タイマーをカウントダウン */
  update(dt: number): void {
    if (!this.data.depleted) return;

    this.data.regenTimer -= dt;
    if (this.data.regenTimer <= 0) {
      this.data.depleted = false;
      this.data.regenTimer = 0;
    }
  }

  /** Canvas に描画 */
  render(ctx: CanvasRenderingContext2D, camera: Camera): void {
    const screen = camera.worldToScreen(this.data.position.x, this.data.position.y);
    const itemDef = this.getItemDef();
    const radius = RESOURCE_NODE_RADIUS;

    if (this.data.depleted) {
      // 枯渇中: グレーアウト
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#808080';
    } else {
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = itemDef?.color ?? '#FFFFFF';
    }

    // 円形で描画
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, radius, 0, Math.PI * 2);
    ctx.fill();

    // 外枠
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.globalAlpha = 1.0;
  }
}
