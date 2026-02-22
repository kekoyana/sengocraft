// ============================================================
// SengoCraft - ワールド生成パイプライン
// ============================================================

import type { Chunk, Point, ResourceNodeData } from '../data/types.ts';
import { TileType, BiomeType, Rarity } from '../data/types.ts';
import {
  CHUNK_SIZE,
  TILE_SIZE,
  NOISE_SCALE,
  NOISE_OCTAVES,
  CASTLE_TOWN_RADIUS,
  MAX_NODES_PER_CHUNK,
  RARITY_SPAWN_CHANCE,
} from '../data/constants.ts';
import { SimplexNoise, octaveNoise } from './noise.ts';
import {
  ISLAND_POLYGONS,
  MOUNTAIN_RANGES,
  RIVER_LINES,
  DAIMYO_LIST,
} from './japan-template.ts';
import { determineTile } from './biome.ts';
import { createEmptyChunk, setChunkTile } from './chunk.ts';
import {
  pointInPolygon,
  pointToPolygonDistance,
  pointToPolylineDistance,
  distance,
} from '../../utils/math.ts';
import { getItemsByBiome } from '../data/items.ts';

/** シード付き簡易乱数生成 (mulberry32) */
function seededRandom(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class WorldGenerator {
  private noise: SimplexNoise;
  private castlePositions: Point[];
  private castleTownRadius: number;
  private seed: number;

  constructor(seed: number) {
    this.seed = seed;
    this.noise = new SimplexNoise(seed);
    this.castlePositions = DAIMYO_LIST.map((d) => d.position);
    this.castleTownRadius = CASTLE_TOWN_RADIUS * CHUNK_SIZE;
  }

  /** チャンクを生成する */
  generateChunk(cx: number, cy: number): Chunk {
    const chunk = createEmptyChunk(cx, cy);
    const baseX = cx * CHUNK_SIZE;
    const baseY = cy * CHUNK_SIZE;

    for (let ly = 0; ly < CHUNK_SIZE; ly++) {
      for (let lx = 0; lx < CHUNK_SIZE; lx++) {
        const worldX = baseX + lx;
        const worldY = baseY + ly;
        const tile = this.generateTile(worldX, worldY);
        setChunkTile(chunk, lx, ly, tile);
      }
    }

    // 資源ノードを配置
    chunk.resourceNodes = this.generateResourceNodes(chunk, cx, cy);

    return chunk;
  }

  /** 1タイルを生成する */
  private generateTile(x: number, y: number): number {
    const point: Point = { x, y };

    // 1. 陸地判定
    const landDistance = this.getLandDistance(point);

    // 2. 山脈距離
    const mountainDistance = this.getMountainDistance(point);

    // 3. 河川距離
    const riverDistance = this.getRiverDistance(point);

    // 4. ノイズ
    const noiseVal = octaveNoise(
      this.noise,
      x * NOISE_SCALE,
      y * NOISE_SCALE,
      NOISE_OCTAVES
    );

    // 5. 城・城下町判定
    const { isCastle, isCastleTown } = this.getCastleInfo(point);

    // 6. バイオーム決定
    return determineTile({
      landDistance,
      mountainDistance,
      riverDistance,
      noise: noiseVal,
      isCastle,
      isCastleTown,
    });
  }

  /** 陸地からの距離 (正=陸地内側、負=海) */
  private getLandDistance(point: Point): number {
    let maxDist = -Infinity;

    for (const polygon of ISLAND_POLYGONS) {
      const dist = pointToPolygonDistance(point, polygon);
      if (dist > maxDist) {
        maxDist = dist;
      }
    }

    return maxDist;
  }

  /** 最寄り山脈までの距離 */
  private getMountainDistance(point: Point): number {
    let minDist = Infinity;

    for (const range of MOUNTAIN_RANGES) {
      const dist = pointToPolylineDistance(point, range);
      if (dist < minDist) {
        minDist = dist;
      }
    }

    return minDist;
  }

  /** 最寄り河川までの距離 */
  private getRiverDistance(point: Point): number {
    let minDist = Infinity;

    for (const river of RIVER_LINES) {
      const dist = pointToPolylineDistance(point, river);
      if (dist < minDist) {
        minDist = dist;
      }
    }

    return minDist;
  }

  /** 城・城下町判定 */
  private getCastleInfo(point: Point): { isCastle: boolean; isCastleTown: boolean } {
    for (const castlePos of this.castlePositions) {
      const d = distance(point, castlePos);
      if (d < 2) {
        return { isCastle: true, isCastleTown: false };
      }
      if (d < this.castleTownRadius) {
        return { isCastle: false, isCastleTown: true };
      }
    }
    return { isCastle: false, isCastleTown: false };
  }

  /** 点がいずれかの島の陸地上にあるか */
  isLand(x: number, y: number): boolean {
    const point: Point = { x, y };
    for (const polygon of ISLAND_POLYGONS) {
      if (pointInPolygon(point, polygon)) {
        return true;
      }
    }
    return false;
  }

  /** チャンク内のタイルからバイオームを推定する */
  private tileTypeToBiome(tileType: number): BiomeType | null {
    switch (tileType) {
      case TileType.MOUNTAIN:
        return BiomeType.MOUNTAIN;
      case TileType.FOREST:
        return BiomeType.FOREST;
      case TileType.PLAIN:
        return BiomeType.PLAIN;
      case TileType.BEACH:
        return BiomeType.COAST;
      default:
        return null;
    }
  }

  /** RIVER タイルに隣接するタイルを河川バイオーム候補とする */
  private isNearRiver(chunk: Chunk, localX: number, localY: number): boolean {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const nx = localX + dx;
        const ny = localY + dy;
        if (nx < 0 || nx >= CHUNK_SIZE || ny < 0 || ny >= CHUNK_SIZE) continue;
        if (chunk.tiles[ny * CHUNK_SIZE + nx] === TileType.RIVER) {
          return true;
        }
      }
    }
    return false;
  }

  /** チャンク内に資源ノードを配置する */
  private generateResourceNodes(
    chunk: Chunk,
    cx: number,
    cy: number
  ): ResourceNodeData[] {
    // チャンク固有のシードから乱数生成器を作成
    const chunkSeed = this.seed * 31 + cx * 7919 + cy * 6271;
    const rng = seededRandom(chunkSeed);

    const nodes: ResourceNodeData[] = [];
    const baseX = cx * CHUNK_SIZE;
    const baseY = cy * CHUNK_SIZE;

    // このチャンクのバイオーム候補タイルを収集
    const candidates: { lx: number; ly: number; biome: BiomeType }[] = [];

    for (let ly = 1; ly < CHUNK_SIZE - 1; ly += 2) {
      for (let lx = 1; lx < CHUNK_SIZE - 1; lx += 2) {
        const tileType = chunk.tiles[ly * CHUNK_SIZE + lx];

        // 河川近辺のタイルは RIVER バイオームとして扱う
        if (this.isNearRiver(chunk, lx, ly) && tileType !== TileType.RIVER) {
          candidates.push({ lx, ly, biome: BiomeType.RIVER });
          continue;
        }

        const biome = this.tileTypeToBiome(tileType);
        if (biome) {
          candidates.push({ lx, ly, biome });
        }
      }
    }

    if (candidates.length === 0) return nodes;

    // シャッフル
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }

    // 最大 MAX_NODES_PER_CHUNK 個を配置
    let placed = 0;
    for (const cand of candidates) {
      if (placed >= MAX_NODES_PER_CHUNK) break;

      // 配置確率 (60%)
      if (rng() > 0.6) continue;

      const biomeItems = getItemsByBiome(cand.biome);
      if (biomeItems.length === 0) continue;

      // レアリティフィルタ
      const roll = rng();
      let rarityFilter: Rarity;
      if (roll < RARITY_SPAWN_CHANCE['rare']) {
        rarityFilter = Rarity.RARE;
      } else if (roll < RARITY_SPAWN_CHANCE['rare'] + RARITY_SPAWN_CHANCE['uncommon']) {
        rarityFilter = Rarity.UNCOMMON;
      } else {
        rarityFilter = Rarity.COMMON;
      }

      // フィルタに合うアイテムを選択
      let filtered = biomeItems.filter((item) => item.rarity === rarityFilter);
      if (filtered.length === 0) {
        filtered = biomeItems.filter((item) => item.rarity === Rarity.COMMON);
      }
      if (filtered.length === 0) continue;

      const item = filtered[Math.floor(rng() * filtered.length)];

      const worldTileX = baseX + cand.lx;
      const worldTileY = baseY + cand.ly;

      nodes.push({
        id: `node_${cx}_${cy}_${placed}`,
        itemId: item.id,
        position: {
          x: worldTileX * TILE_SIZE + TILE_SIZE / 2,
          y: worldTileY * TILE_SIZE + TILE_SIZE / 2,
        },
        depleted: false,
        regenTimer: 0,
        regenTime: item.regenTime,
      });

      placed++;
    }

    return nodes;
  }
}
