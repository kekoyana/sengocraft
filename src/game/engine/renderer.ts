// ============================================================
// SengoCraft - Canvas 2Dレンダラー
// ============================================================

import type { Chunk, Point, GatheringState, FameState } from '../data/types.ts';
import { getRankDef } from '../systems/fame-system.ts';
import { TileType } from '../data/types.ts';
import { Camera } from './camera.ts';
import { TileRenderer } from './tile-renderer.ts';
import {
  TILE_SIZE,
  CHUNK_PIXEL_SIZE,
  WORLD_WIDTH_CHUNKS,
  WORLD_HEIGHT_CHUNKS,
  JOYSTICK_OUTER_RADIUS,
  RESOURCE_NODE_RADIUS,
} from '../data/constants.ts';
import type { TouchProvider } from '../../input/touch-provider.ts';
import type { ResourceNode } from '../entities/resource-node.ts';

/** タイル名マップ (デバッグ表示用) */
const TILE_NAMES: Record<number, string> = {
  [TileType.DEEP_SEA]: 'DeepSea',
  [TileType.SHALLOW_SEA]: 'ShallowSea',
  [TileType.BEACH]: 'Beach',
  [TileType.PLAIN]: 'Plain',
  [TileType.FOREST]: 'Forest',
  [TileType.MOUNTAIN]: 'Mountain',
  [TileType.RIVER]: 'River',
  [TileType.CASTLE_TOWN]: 'CastleTown',
  [TileType.CASTLE]: 'Castle',
};

export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;
  private camera: Camera;
  private tileRenderer: TileRenderer;

  constructor(canvas: HTMLCanvasElement, camera: Camera) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.camera = camera;
    this.tileRenderer = new TileRenderer();
  }

  /** TileRenderer のシード値を設定 */
  setWorldSeed(seed: number): void {
    this.tileRenderer.setSeed(seed);
  }

  /** タイルアニメーション更新 */
  tickTiles(dt: number): void {
    this.tileRenderer.tick(dt);
  }

  /** Canvas コンテキストを公開 */
  getContext(): CanvasRenderingContext2D {
    return this.ctx;
  }

  /** 画面をクリア */
  clear(): void {
    this.ctx.fillStyle = '#1a3a5c';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /** チャンクを描画 (TileRendererによるリッチ描画) */
  renderChunk(chunk: Chunk): void {
    const baseX = chunk.cx * CHUNK_PIXEL_SIZE - this.camera.x;
    const baseY = chunk.cy * CHUNK_PIXEL_SIZE - this.camera.y;

    if (
      baseX + CHUNK_PIXEL_SIZE < 0 ||
      baseX > this.canvas.width ||
      baseY + CHUNK_PIXEL_SIZE < 0 ||
      baseY > this.canvas.height
    ) {
      return;
    }

    this.tileRenderer.renderChunk(
      this.ctx,
      chunk.tiles,
      chunk.cx,
      chunk.cy,
      baseX,
      baseY
    );
  }

  /** 複数チャンクを描画 */
  renderChunks(chunks: Map<string, Chunk>): void {
    const visible = this.camera.getVisibleChunks();
    for (const { cx, cy } of visible) {
      if (cx < 0 || cx >= WORLD_WIDTH_CHUNKS || cy < 0 || cy >= WORLD_HEIGHT_CHUNKS) {
        continue;
      }
      const key = `${cx},${cy}`;
      const chunk = chunks.get(key);
      if (chunk) {
        this.renderChunk(chunk);
      }
    }
  }

  /** 採集可能ノードのハイライト */
  renderNodeHighlight(node: ResourceNode): void {
    const screen = this.camera.worldToScreen(
      node.data.position.x,
      node.data.position.y
    );
    const radius = RESOURCE_NODE_RADIUS + 4;

    // パルスアニメーション
    const pulse = Math.sin(Date.now() / 300) * 0.15 + 0.85;

    this.ctx.beginPath();
    this.ctx.arc(screen.x, screen.y, radius * pulse, 0, Math.PI * 2);
    this.ctx.strokeStyle = 'rgba(255, 255, 100, 0.7)';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    // アイテム名ラベル
    const itemDef = node.getItemDef();
    if (itemDef) {
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      const textWidth = this.ctx.measureText(itemDef.name).width;
      this.ctx.fillRect(
        screen.x - textWidth / 2 - 4,
        screen.y - radius - 20,
        textWidth + 8,
        16
      );
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.font = '11px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(itemDef.name, screen.x, screen.y - radius - 12);
      this.ctx.textAlign = 'start';
      this.ctx.textBaseline = 'alphabetic';
    }
  }

  /** 採集プログレスバー */
  renderGatheringBar(state: GatheringState, playerPos: Point): void {
    const screen = this.camera.worldToScreen(playerPos.x, playerPos.y);
    const barWidth = 60;
    const barHeight = 6;
    const x = screen.x - barWidth / 2;
    const y = screen.y - 24;

    // 背景
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(x - 1, y - 1, barWidth + 2, barHeight + 2);

    // 進行バー
    this.ctx.fillStyle = '#FFC107';
    this.ctx.fillRect(x, y, barWidth * state.progress, barHeight);

    // アイテム名
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.font = '10px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(state.itemName, screen.x, y - 4);
    this.ctx.textAlign = 'start';
  }

  /** タッチUI */
  renderTouchUI(touchProvider: TouchProvider): void {
    if (!touchProvider.isActive()) return;

    const joystick = touchProvider.getJoystickRenderData();
    if (joystick) {
      this.ctx.beginPath();
      this.ctx.arc(joystick.originX, joystick.originY, JOYSTICK_OUTER_RADIUS, 0, Math.PI * 2);
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      this.ctx.fill();
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();

      this.ctx.beginPath();
      this.ctx.arc(joystick.posX, joystick.posY, 20, 0, Math.PI * 2);
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      this.ctx.fill();
    }

    const button = touchProvider.getButtonRenderData();
    if (button) {
      this.ctx.beginPath();
      this.ctx.arc(button.x, button.y, button.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = button.pressed
        ? 'rgba(255, 200, 50, 0.6)'
        : 'rgba(255, 200, 50, 0.3)';
      this.ctx.fill();
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();

      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.font = '14px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText('採集', button.x, button.y);
      this.ctx.textAlign = 'start';
      this.ctx.textBaseline = 'alphabetic';
    }
  }

  /** スタミナバー */
  renderStaminaBar(stamina: number, maxStamina: number): void {
    const barWidth = 120;
    const barHeight = 8;
    const x = this.canvas.width - barWidth - 16;
    const y = 16;
    const ratio = stamina / maxStamina;

    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    this.ctx.fillRect(x - 2, y - 2, barWidth + 4, barHeight + 4);

    const barColor = ratio > 0.5 ? '#4CAF50' : ratio > 0.25 ? '#FFC107' : '#F44336';
    this.ctx.fillStyle = barColor;
    this.ctx.fillRect(x, y, barWidth * ratio, barHeight);

    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.font = '10px monospace';
    this.ctx.fillText(
      `体力: ${Math.round(stamina)}/${maxStamina}`,
      x,
      y + barHeight + 14
    );
  }

  /** インベントリ使用状況ヒント */
  renderInventoryHint(used: number, max: number): void {
    const x = this.canvas.width - 136;
    const y = 46;

    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.font = '10px monospace';
    this.ctx.fillText(`持物: ${used}/${max} [E]開く`, x, y);
  }

  /** 通知メッセージを描画 */
  renderNotifications(
    notifications: { text: string; color: string; remaining: number }[]
  ): void {
    const centerX = this.canvas.width / 2;
    let y = this.canvas.height - 120;

    for (let i = notifications.length - 1; i >= 0; i--) {
      const notif = notifications[i];
      const alpha = Math.min(1, notif.remaining);

      this.ctx.globalAlpha = alpha;

      // 背景
      this.ctx.font = '14px sans-serif';
      const textWidth = this.ctx.measureText(notif.text).width;
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      this.ctx.fillRect(
        centerX - textWidth / 2 - 10,
        y - 12,
        textWidth + 20,
        24
      );

      // テキスト
      this.ctx.fillStyle = notif.color;
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(notif.text, centerX, y);

      y -= 30;
    }

    this.ctx.globalAlpha = 1.0;
    this.ctx.textAlign = 'start';
    this.ctx.textBaseline = 'alphabetic';
  }

  /** 名声・ランク・所持金HUD */
  renderFameHud(state: FameState): void {
    const x = this.canvas.width - 136;
    const y = 58;
    const rank = getRankDef(state.rankId);

    this.ctx.fillStyle = '#FFD700';
    this.ctx.font = '10px monospace';
    this.ctx.fillText(`${rank.name} | 名声:${state.fame}`, x, y);

    this.ctx.fillStyle = '#E0E0E0';
    this.ctx.fillText(`銭: ${state.money}`, x, y + 14);
  }

  /** デバッグ情報を描画 */
  renderDebugInfo(info: {
    playerPos: Point;
    cameraPos: Point;
    chunkCount: number;
    tileType?: number;
    stamina?: number;
    nodeCount?: number;
  }): void {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    this.ctx.fillRect(4, 4, 300, 100);

    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.font = '12px monospace';
    this.ctx.fillText(
      `Player: (${Math.round(info.playerPos.x)}, ${Math.round(info.playerPos.y)})`,
      10,
      20
    );
    this.ctx.fillText(
      `Camera: (${Math.round(info.cameraPos.x)}, ${Math.round(info.cameraPos.y)})`,
      10,
      36
    );
    this.ctx.fillText(`Chunks loaded: ${info.chunkCount}`, 10, 52);

    const tileX = Math.floor(info.playerPos.x / TILE_SIZE);
    const tileY = Math.floor(info.playerPos.y / TILE_SIZE);
    const tileName = info.tileType !== undefined ? TILE_NAMES[info.tileType] ?? '?' : '?';
    this.ctx.fillText(
      `Tile: (${tileX}, ${tileY}) [${tileName}]`,
      10,
      68
    );

    if (info.nodeCount !== undefined) {
      this.ctx.fillText(`Resource nodes: ${info.nodeCount}`, 10, 84);
    }
  }

  /** Canvasサイズを更新 */
  resize(width: number, height: number): void {
    this.canvas.width = width;
    this.canvas.height = height;
    this.camera.resize(width, height);
  }
}
