// ============================================================
// SengoCraft - チャンクのロード/アンロード管理
// ============================================================

import type { Chunk } from '../data/types.ts';
import {
  CHUNK_LOAD_RADIUS,
  CHUNK_UNLOAD_RADIUS,
  WORLD_WIDTH_CHUNKS,
  WORLD_HEIGHT_CHUNKS,
} from '../data/constants.ts';
import { WorldGenerator } from './world-generator.ts';
import { chunkKey } from './chunk.ts';

export class ChunkManager {
  private chunks = new Map<string, Chunk>();
  private generator: WorldGenerator;

  constructor(generator: WorldGenerator) {
    this.generator = generator;
  }

  /** プレイヤーのチャンク位置を基準にロード/アンロードする */
  update(centerCx: number, centerCy: number): void {
    this.loadChunksAround(centerCx, centerCy);
    this.unloadDistantChunks(centerCx, centerCy);
  }

  /** 読み込み済みチャンクのMapを返す */
  getLoadedChunks(): Map<string, Chunk> {
    return this.chunks;
  }

  /** 特定チャンクを取得 */
  getChunk(cx: number, cy: number): Chunk | undefined {
    return this.chunks.get(chunkKey(cx, cy));
  }

  /** 中心チャンク周辺をロードする */
  private loadChunksAround(centerCx: number, centerCy: number): void {
    for (let dy = -CHUNK_LOAD_RADIUS; dy <= CHUNK_LOAD_RADIUS; dy++) {
      for (let dx = -CHUNK_LOAD_RADIUS; dx <= CHUNK_LOAD_RADIUS; dx++) {
        const cx = centerCx + dx;
        const cy = centerCy + dy;

        if (cx < 0 || cx >= WORLD_WIDTH_CHUNKS || cy < 0 || cy >= WORLD_HEIGHT_CHUNKS) {
          continue;
        }

        const key = chunkKey(cx, cy);
        if (!this.chunks.has(key)) {
          const chunk = this.generator.generateChunk(cx, cy);
          this.chunks.set(key, chunk);
        }
      }
    }
  }

  /** 遠いチャンクをアンロードする */
  private unloadDistantChunks(centerCx: number, centerCy: number): void {
    for (const [key, chunk] of this.chunks) {
      const dx = Math.abs(chunk.cx - centerCx);
      const dy = Math.abs(chunk.cy - centerCy);

      if (dx > CHUNK_UNLOAD_RADIUS || dy > CHUNK_UNLOAD_RADIUS) {
        this.chunks.delete(key);
      }
    }
  }
}
