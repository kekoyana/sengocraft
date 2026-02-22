// ============================================================
// SengoCraft - ワールド管理API
// ============================================================

import type { Chunk, Point } from '../data/types.ts';
import { TILE_SIZE, CHUNK_SIZE } from '../data/constants.ts';
import { WorldGenerator } from './world-generator.ts';
import { ChunkManager } from './chunk-manager.ts';
import { DAIMYO_LIST } from './japan-template.ts';

export class WorldManager {
  private generator: WorldGenerator;
  private chunkManager: ChunkManager;
  readonly seed: number;

  constructor(seed: number) {
    this.seed = seed;
    this.generator = new WorldGenerator(seed);
    this.chunkManager = new ChunkManager(this.generator);
  }

  /** プレイヤーのチャンク座標を基準にワールドを更新 */
  update(centerCx: number, centerCy: number): void {
    this.chunkManager.update(centerCx, centerCy);
  }

  /** 読み込み済みチャンクを取得 */
  getLoadedChunks(): Map<string, Chunk> {
    return this.chunkManager.getLoadedChunks();
  }

  /** 特定チャンクを取得 */
  getChunk(cx: number, cy: number): Chunk | undefined {
    return this.chunkManager.getChunk(cx, cy);
  }

  /** 指定タイル座標のタイルタイプを取得 (チャンク未ロードなら undefined) */
  getTileAt(tileX: number, tileY: number): number | undefined {
    const cx = Math.floor(tileX / CHUNK_SIZE);
    const cy = Math.floor(tileY / CHUNK_SIZE);
    const chunk = this.chunkManager.getChunk(cx, cy);
    if (!chunk) return undefined;

    const localX = tileX - cx * CHUNK_SIZE;
    const localY = tileY - cy * CHUNK_SIZE;
    if (localX < 0 || localX >= CHUNK_SIZE || localY < 0 || localY >= CHUNK_SIZE) {
      return undefined;
    }
    return chunk.tiles[localY * CHUNK_SIZE + localX];
  }

  /** タイル座標が陸地かどうか */
  isLand(tileX: number, tileY: number): boolean {
    return this.generator.isLand(tileX, tileY);
  }

  /** プレイヤーの初期スポーン位置を返す (織田の城付近の陸地) */
  getSpawnPosition(): Point {
    // 織田信勝の城の近くからスタート
    const oda = DAIMYO_LIST.find((d) => d.id === 'oda')!;
    const spawnTileX = oda.position.x + 5;
    const spawnTileY = oda.position.y + 5;

    return {
      x: spawnTileX * TILE_SIZE + TILE_SIZE / 2,
      y: spawnTileY * TILE_SIZE + TILE_SIZE / 2,
    };
  }

  /** ワールド座標からタイル座標を取得 */
  worldToTile(worldX: number, worldY: number): Point {
    return {
      x: Math.floor(worldX / TILE_SIZE),
      y: Math.floor(worldY / TILE_SIZE),
    };
  }

  /** タイル座標からチャンク座標を取得 */
  tileToChunk(tileX: number, tileY: number): Point {
    return {
      x: Math.floor(tileX / CHUNK_SIZE),
      y: Math.floor(tileY / CHUNK_SIZE),
    };
  }
}
