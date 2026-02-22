// ============================================================
// SengoCraft - チャンクデータ構造
// ============================================================

import type { Chunk } from '../data/types.ts';
import { CHUNK_SIZE } from '../data/constants.ts';

/** 空のチャンクを作成 (全タイル = 0 = DEEP_SEA) */
export function createEmptyChunk(cx: number, cy: number): Chunk {
  return {
    cx,
    cy,
    tiles: new Uint8Array(CHUNK_SIZE * CHUNK_SIZE),
    resourceNodes: [],
  };
}

/** チャンクのキー文字列を生成 */
export function chunkKey(cx: number, cy: number): string {
  return `${cx},${cy}`;
}

/** チャンク内のタイルを取得 */
export function getChunkTile(chunk: Chunk, localX: number, localY: number): number {
  return chunk.tiles[localY * CHUNK_SIZE + localX];
}

/** チャンク内のタイルを設定 */
export function setChunkTile(
  chunk: Chunk,
  localX: number,
  localY: number,
  tileType: number
): void {
  chunk.tiles[localY * CHUNK_SIZE + localX] = tileType;
}
