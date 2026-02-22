// ============================================================
// SengoCraft - バイオームマスターデータ
// ============================================================

import { BiomeType, TileType } from './types.ts';
import type { BiomeDefinition } from './types.ts';

export const BIOME_DEFINITIONS: BiomeDefinition[] = [
  {
    type: BiomeType.OCEAN,
    name: '海洋',
    tiles: [TileType.DEEP_SEA, TileType.SHALLOW_SEA],
    elevationRange: [0, 0],
    moistureRange: [0, 0],
    color: '#1a3a5c',
  },
  {
    type: BiomeType.COAST,
    name: '海岸',
    tiles: [TileType.BEACH],
    elevationRange: [0, 0.15],
    moistureRange: [0.3, 1.0],
    color: '#C2B280',
  },
  {
    type: BiomeType.PLAIN,
    name: '平野',
    tiles: [TileType.PLAIN],
    elevationRange: [0.1, 0.4],
    moistureRange: [0.3, 0.7],
    color: '#90B060',
  },
  {
    type: BiomeType.FOREST,
    name: '森林',
    tiles: [TileType.FOREST],
    elevationRange: [0.2, 0.6],
    moistureRange: [0.5, 1.0],
    color: '#2D5A27',
  },
  {
    type: BiomeType.MOUNTAIN,
    name: '山岳',
    tiles: [TileType.MOUNTAIN],
    elevationRange: [0.6, 1.0],
    moistureRange: [0, 1.0],
    color: '#8B7355',
  },
];

/** バイオーム型からバイオーム定義を取得 */
export function getBiomeDefinition(type: BiomeType): BiomeDefinition {
  return BIOME_DEFINITIONS.find((b) => b.type === type)!;
}
