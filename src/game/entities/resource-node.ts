// ============================================================
// SengoCraft - 資源ノードエンティティ
// ============================================================

import type { ResourceNodeData, TimeOfDay } from '../data/types.ts';
import type { ItemDefinition } from '../data/types.ts';
import { BiomeType, ToolType } from '../data/types.ts';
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

  /** Canvas にバイオーム別アイコンを描画 */
  render(ctx: CanvasRenderingContext2D, camera: Camera, currentTimeOfDay?: TimeOfDay): void {
    const screen = camera.worldToScreen(this.data.position.x, this.data.position.y);
    const itemDef = this.getItemDef();
    const x = screen.x;
    const y = screen.y;

    if (this.data.depleted) {
      ctx.globalAlpha = 0.3;
      this.drawDepletedNode(ctx, x, y);
      ctx.globalAlpha = 1.0;
      return;
    }

    // 時間帯制限: 対象外の時間帯は半透明 + 点線枠
    const isTimeRestricted = currentTimeOfDay && itemDef?.timeRestriction && itemDef.timeRestriction !== currentTimeOfDay;

    if (isTimeRestricted) {
      ctx.globalAlpha = 0.15;
    } else {
      ctx.globalAlpha = 0.95;
    }

    if (itemDef) {
      this.drawBiomeIcon(ctx, x, y, itemDef);
    } else {
      this.drawDefaultNode(ctx, x, y);
    }

    if (isTimeRestricted) {
      ctx.globalAlpha = 0.4;
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = '#AAAAAA';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, RESOURCE_NODE_RADIUS + 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.globalAlpha = 1.0;
  }

  /** 枯渇中の表示 */
  private drawDepletedNode(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const r = RESOURCE_NODE_RADIUS;
    ctx.fillStyle = '#606060';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
    // 枯渇マーク (×)
    ctx.strokeStyle = '#404040';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - 3, y - 3);
    ctx.lineTo(x + 3, y + 3);
    ctx.moveTo(x + 3, y - 3);
    ctx.lineTo(x - 3, y + 3);
    ctx.stroke();
  }

  /** デフォルトの丸表示 */
  private drawDefaultNode(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const r = RESOURCE_NODE_RADIUS;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  /** バイオーム別のアイコン描画 */
  private drawBiomeIcon(ctx: CanvasRenderingContext2D, x: number, y: number, item: ItemDefinition): void {
    switch (item.biome) {
      case BiomeType.MOUNTAIN:
        this.drawMountainIcon(ctx, x, y, item);
        break;
      case BiomeType.FOREST:
        this.drawForestIcon(ctx, x, y, item);
        break;
      case BiomeType.PLAIN:
        this.drawPlainIcon(ctx, x, y, item);
        break;
      case BiomeType.RIVER:
        this.drawRiverIcon(ctx, x, y, item);
        break;
      case BiomeType.COAST:
        this.drawCoastIcon(ctx, x, y, item);
        break;
      default:
        this.drawDefaultNode(ctx, x, y);
        break;
    }
  }

  /** 山岳: 鉱石/岩 アイコン */
  private drawMountainIcon(ctx: CanvasRenderingContext2D, x: number, y: number, item: ItemDefinition): void {
    if (item.tool === ToolType.PICKAXE) {
      // 鉱石: 多角形の結晶
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.moveTo(x, y - 7);
      ctx.lineTo(x + 5, y - 3);
      ctx.lineTo(x + 6, y + 4);
      ctx.lineTo(x - 1, y + 6);
      ctx.lineTo(x - 6, y + 2);
      ctx.lineTo(x - 4, y - 4);
      ctx.closePath();
      ctx.fill();
      // ハイライト
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.moveTo(x, y - 7);
      ctx.lineTo(x + 5, y - 3);
      ctx.lineTo(x + 1, y - 1);
      ctx.lineTo(x - 4, y - 4);
      ctx.closePath();
      ctx.fill();
      // 縁取り
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y - 7);
      ctx.lineTo(x + 5, y - 3);
      ctx.lineTo(x + 6, y + 4);
      ctx.lineTo(x - 1, y + 6);
      ctx.lineTo(x - 6, y + 2);
      ctx.lineTo(x - 4, y - 4);
      ctx.closePath();
      ctx.stroke();
    } else {
      // 高山植物: 小さな花
      ctx.fillStyle = '#228B22';
      ctx.beginPath();
      ctx.ellipse(x, y + 2, 3, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(x, y - 4, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFE44D';
      ctx.beginPath();
      ctx.arc(x, y - 4, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** 森林: 木/きのこ/草 アイコン */
  private drawForestIcon(ctx: CanvasRenderingContext2D, x: number, y: number, item: ItemDefinition): void {
    if (item.tool === ToolType.AXE) {
      // 木材: 切り株アイコン
      ctx.fillStyle = '#5C3A1E';
      ctx.fillRect(x - 3, y - 2, 6, 8);
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.ellipse(x, y - 2, 5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      // 年輪
      ctx.strokeStyle = 'rgba(0,0,0,0.2)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.ellipse(x, y - 2, 3, 1.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (item.id === 'mushroom' || item.id === 'night-mushroom') {
      // きのこ
      ctx.fillStyle = '#C8B890';
      ctx.fillRect(x - 1, y, 2, 5);
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.ellipse(x, y - 1, 5, 4, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.arc(x - 2, y - 2, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 2, y - 1, 0.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.id === 'honey') {
      // 蜂蜜: 蜜壺アイコン
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.ellipse(x, y + 1, 5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8B6914';
      ctx.fillRect(x - 3, y - 4, 6, 3);
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath();
      ctx.arc(x - 2, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 草・薬草類: 葉っぱアイコン
      ctx.strokeStyle = '#4A7A30';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y + 6);
      ctx.quadraticCurveTo(x - 2, y, x, y - 5);
      ctx.stroke();
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.ellipse(x - 2, y - 1, 4, 6, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.beginPath();
      ctx.ellipse(x - 3, y - 2, 2, 3, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** 平野: 農作物/繊維 アイコン */
  private drawPlainIcon(ctx: CanvasRenderingContext2D, x: number, y: number, item: ItemDefinition): void {
    if (item.id === 'rice' || item.id === 'wheat') {
      // 稲穂/麦穂
      ctx.strokeStyle = '#6B8E23';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y + 6);
      ctx.quadraticCurveTo(x + 1, y, x - 1, y - 6);
      ctx.stroke();
      ctx.fillStyle = item.color;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(x - 1 + i * 0.3, y - 4 + i * 2.5, 1.5, 2, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // 繊維作物 (麻/綿花/藍/紅花)
      ctx.strokeStyle = '#4A7A30';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y + 5);
      ctx.lineTo(x, y - 2);
      ctx.stroke();
      // 花/綿
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(x, y - 4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(x - 1, y - 5, 2, 0, Math.PI * 2);
      ctx.fill();
      // 小さな葉
      ctx.fillStyle = '#4A7A30';
      ctx.beginPath();
      ctx.ellipse(x + 3, y, 2, 1.2, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** 河川: 魚/砂金/粘土 アイコン */
  private drawRiverIcon(ctx: CanvasRenderingContext2D, x: number, y: number, item: ItemDefinition): void {
    if (item.tool === ToolType.FISHING_ROD) {
      // 魚アイコン
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.ellipse(x, y, 6, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // 尾びれ
      ctx.beginPath();
      ctx.moveTo(x + 5, y);
      ctx.lineTo(x + 9, y - 3);
      ctx.lineTo(x + 9, y + 3);
      ctx.closePath();
      ctx.fill();
      // 目
      ctx.fillStyle = '#1A1A1A';
      ctx.beginPath();
      ctx.arc(x - 3, y - 1, 1, 0, Math.PI * 2);
      ctx.fill();
      // 腹のハイライト
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath();
      ctx.ellipse(x, y + 1, 4, 1.5, 0, 0, Math.PI);
      ctx.fill();
    } else if (item.id === 'gold-dust') {
      // 砂金: きらきらした粒
      ctx.fillStyle = item.color;
      for (let i = 0; i < 5; i++) {
        const gx = x - 4 + (i * 7 + 3) % 9;
        const gy = y - 3 + (i * 5 + 2) % 7;
        ctx.beginPath();
        ctx.arc(gx, gy, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // 輝きエフェクト
      ctx.fillStyle = 'rgba(255,255,200,0.6)';
      ctx.beginPath();
      ctx.arc(x, y - 1, 1, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 粘土/葦/真珠貝 → 丸 + 質感
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(x, y, RESOURCE_NODE_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.beginPath();
      ctx.arc(x - 2, y - 2, RESOURCE_NODE_RADIUS * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, RESOURCE_NODE_RADIUS, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  /** 海岸: 魚/塩/貝 アイコン */
  private drawCoastIcon(ctx: CanvasRenderingContext2D, x: number, y: number, item: ItemDefinition): void {
    if (item.tool === ToolType.FISHING_ROD) {
      // 海の魚
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.ellipse(x, y, 6, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + 5, y);
      ctx.lineTo(x + 9, y - 3);
      ctx.lineTo(x + 9, y + 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1A1A1A';
      ctx.beginPath();
      ctx.arc(x - 3, y - 1, 1, 0, Math.PI * 2);
      ctx.fill();
      // 鱗模様
      ctx.strokeStyle = 'rgba(0,0,0,0.1)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(x - 1 + i * 2, y, 2, 0, Math.PI);
        ctx.stroke();
      }
    } else if (item.id === 'salt') {
      // 塩: 白い結晶
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x - 3, y - 3, 4, 4);
      ctx.fillRect(x + 1, y - 1, 3, 3);
      ctx.fillRect(x - 2, y + 1, 3, 3);
      ctx.strokeStyle = 'rgba(0,0,0,0.15)';
      ctx.lineWidth = 0.5;
      ctx.strokeRect(x - 3, y - 3, 4, 4);
    } else if (item.id === 'shell' || item.id === 'coral') {
      // 貝殻/珊瑚
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(x, y, 5, Math.PI, 0);
      ctx.lineTo(x, y + 2);
      ctx.lineTo(x - 5, y);
      ctx.fill();
      // 貝の筋
      ctx.strokeStyle = 'rgba(0,0,0,0.15)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(x, y + 1);
        ctx.lineTo(x - 4 + i * 2, y - 4);
        ctx.stroke();
      }
    } else {
      // 海藻等: 波形
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.moveTo(x - 3, y + 5);
      ctx.quadraticCurveTo(x - 4, y, x - 2, y - 5);
      ctx.quadraticCurveTo(x, y - 2, x + 1, y - 5);
      ctx.quadraticCurveTo(x + 3, y, x + 2, y + 5);
      ctx.closePath();
      ctx.fill();
    }
  }
}
