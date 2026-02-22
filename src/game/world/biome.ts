// ============================================================
// SengoCraft - バイオーム判定ロジック
// ============================================================

import { TileType } from '../data/types.ts';
import {
  COAST_DISTANCE,
  RIVER_WIDTH,
  MOUNTAIN_RANGE_DISTANCE,
  RIVER_INFLUENCE_DISTANCE,
} from '../data/constants.ts';
import { clamp, smoothstep } from '../../utils/math.ts';

export interface BiomeParams {
  /** ポリゴン境界距離 (正=内側、負=外側) */
  landDistance: number;
  /** 最寄り山脈までの距離 */
  mountainDistance: number;
  /** 最寄り河川までの距離 */
  riverDistance: number;
  /** ノイズ値 (0-1) */
  noise: number;
  /** 城かどうか */
  isCastle: boolean;
  /** 城下町かどうか */
  isCastleTown: boolean;
}

/** バイオームパラメータからタイル種別を決定する */
export function determineTile(params: BiomeParams): TileType {
  const { landDistance, mountainDistance, riverDistance, noise, isCastle, isCastleTown } = params;

  // 海 (ポリゴン外)
  if (landDistance < 0) {
    const absD = Math.abs(landDistance);
    if (absD < 8) return TileType.SHALLOW_SEA;
    return TileType.DEEP_SEA;
  }

  // 城
  if (isCastle) return TileType.CASTLE;
  if (isCastleTown) return TileType.CASTLE_TOWN;

  // 河川
  if (riverDistance < RIVER_WIDTH + noise * 1.0) {
    return TileType.RIVER;
  }

  // 海岸
  if (landDistance < COAST_DISTANCE + noise * 2) {
    return TileType.BEACH;
  }

  // 標高算出: 山脈に近いほど高い + ノイズ
  const mountainInfluence = 1 - clamp(mountainDistance / MOUNTAIN_RANGE_DISTANCE, 0, 1);
  const coastInfluence = clamp(landDistance / 80, 0, 1); // 内陸ほど高い
  const baseElevation = smoothstep(0, 1, mountainInfluence * 0.7 + coastInfluence * 0.3);
  const elevation = clamp(baseElevation + (noise - 0.5) * 0.3, 0, 1);

  // 湿度算出: 河川に近いほど高い + ノイズ
  const riverInfluence = 1 - clamp(riverDistance / RIVER_INFLUENCE_DISTANCE, 0, 1);
  const baseMoisture = riverInfluence * 0.6 + 0.3;
  const moisture = clamp(baseMoisture + (noise - 0.5) * 0.2, 0, 1);

  // バイオーム決定
  if (elevation > 0.65) {
    return TileType.MOUNTAIN;
  }
  if (elevation > 0.35 && moisture > 0.45) {
    return TileType.FOREST;
  }
  if (moisture > 0.7 && elevation < 0.3) {
    return TileType.FOREST;
  }
  return TileType.PLAIN;
}
