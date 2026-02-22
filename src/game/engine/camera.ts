// ============================================================
// SengoCraft - カメラ (ビューポート管理)
// ============================================================

import type { CameraState, ChunkCoord, Point } from '../data/types.ts';
import {
  CHUNK_PIXEL_SIZE,
  CHUNK_SIZE,
  TILE_SIZE,
  WORLD_WIDTH_TILES,
  WORLD_HEIGHT_TILES,
  CHUNK_LOAD_RADIUS,
} from '../data/constants.ts';
import { clamp } from '../../utils/math.ts';

export class Camera {
  x: number;
  y: number;
  viewportWidth: number;
  viewportHeight: number;

  constructor(viewportWidth: number, viewportHeight: number) {
    this.x = 0;
    this.y = 0;
    this.viewportWidth = viewportWidth;
    this.viewportHeight = viewportHeight;
  }

  /** カメラ位置を設定 (ワールド境界でクランプ) */
  setPosition(x: number, y: number): void {
    const maxX = WORLD_WIDTH_TILES * TILE_SIZE - this.viewportWidth;
    const maxY = WORLD_HEIGHT_TILES * TILE_SIZE - this.viewportHeight;
    this.x = clamp(x, 0, Math.max(0, maxX));
    this.y = clamp(y, 0, Math.max(0, maxY));
  }

  /** プレイヤー位置を中心にカメラを追従 */
  followTarget(target: Point): void {
    this.setPosition(
      target.x - this.viewportWidth / 2,
      target.y - this.viewportHeight / 2
    );
  }

  /** ビューポートサイズを更新 */
  resize(width: number, height: number): void {
    this.viewportWidth = width;
    this.viewportHeight = height;
  }

  /** ワールド座標をスクリーン座標に変換 */
  worldToScreen(worldX: number, worldY: number): Point {
    return {
      x: worldX - this.x,
      y: worldY - this.y,
    };
  }

  /** スクリーン座標をワールド座標に変換 */
  screenToWorld(screenX: number, screenY: number): Point {
    return {
      x: screenX + this.x,
      y: screenY + this.y,
    };
  }

  /** 現在表示されるチャンク座標のリストを取得 */
  getVisibleChunks(): ChunkCoord[] {
    const startCx = Math.floor(this.x / CHUNK_PIXEL_SIZE) - CHUNK_LOAD_RADIUS;
    const startCy = Math.floor(this.y / CHUNK_PIXEL_SIZE) - CHUNK_LOAD_RADIUS;
    const endCx =
      Math.floor((this.x + this.viewportWidth) / CHUNK_PIXEL_SIZE) +
      CHUNK_LOAD_RADIUS;
    const endCy =
      Math.floor((this.y + this.viewportHeight) / CHUNK_PIXEL_SIZE) +
      CHUNK_LOAD_RADIUS;

    const chunks: ChunkCoord[] = [];
    for (let cy = startCy; cy <= endCy; cy++) {
      for (let cx = startCx; cx <= endCx; cx++) {
        if (cx >= 0 && cy >= 0) {
          chunks.push({ cx, cy });
        }
      }
    }
    return chunks;
  }

  /** ワールド座標からタイル座標を取得 */
  worldToTile(worldX: number, worldY: number): Point {
    return {
      x: Math.floor(worldX / TILE_SIZE),
      y: Math.floor(worldY / TILE_SIZE),
    };
  }

  /** タイル座標からチャンク座標を取得 */
  tileToChunk(tileX: number, tileY: number): ChunkCoord {
    return {
      cx: Math.floor(tileX / CHUNK_SIZE),
      cy: Math.floor(tileY / CHUNK_SIZE),
    };
  }

  /** 状態のスナップショットを取得 */
  getState(): CameraState {
    return {
      x: this.x,
      y: this.y,
      viewportWidth: this.viewportWidth,
      viewportHeight: this.viewportHeight,
    };
  }
}
