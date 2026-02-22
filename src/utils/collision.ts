// ============================================================
// SengoCraft - 衝突判定ユーティリティ
// ============================================================

import type { Point } from '../game/data/types.ts';
import {
  TILE_SIZE,
  TILE_WALKABLE,
  TILE_SPEED_MODIFIER,
  CHUNK_SIZE,
  WORLD_WIDTH_TILES,
  WORLD_HEIGHT_TILES,
  PLAYER_COLLISION_RADIUS,
} from '../game/data/constants.ts';
import type { WorldManager } from '../game/world/world-manager.ts';

/** タイルタイプが歩行可能か */
export function isWalkable(tileType: number): boolean {
  return TILE_WALKABLE[tileType] ?? false;
}

/** タイルタイプの移動速度補正を取得 */
export function getSpeedModifier(tileType: number): number {
  return TILE_SPEED_MODIFIER[tileType] ?? 1.0;
}

/** ワールド座標の指定点が歩行可能か */
export function checkTileCollision(
  worldX: number,
  worldY: number,
  worldManager: WorldManager
): boolean {
  const tileX = Math.floor(worldX / TILE_SIZE);
  const tileY = Math.floor(worldY / TILE_SIZE);

  // ワールド境界外は通行不可
  if (tileX < 0 || tileX >= WORLD_WIDTH_TILES || tileY < 0 || tileY >= WORLD_HEIGHT_TILES) {
    return false;
  }

  const tileType = worldManager.getTileAt(tileX, tileY);
  if (tileType === undefined) {
    // チャンク未ロード → 通行不可
    return false;
  }

  return isWalkable(tileType);
}

/** プレイヤーの当たり判定 (4隅チェック) */
function isPositionWalkable(
  worldX: number,
  worldY: number,
  worldManager: WorldManager
): boolean {
  const r = PLAYER_COLLISION_RADIUS;
  // 4隅をチェック
  return (
    checkTileCollision(worldX - r, worldY - r, worldManager) &&
    checkTileCollision(worldX + r, worldY - r, worldManager) &&
    checkTileCollision(worldX - r, worldY + r, worldManager) &&
    checkTileCollision(worldX + r, worldY + r, worldManager)
  );
}

/**
 * 衝突解決: 移動先が壁ならスライド処理
 * X軸・Y軸を個別にチェックして壁沿いスライドを実現
 */
export function resolveCollision(
  oldPos: Point,
  newPos: Point,
  worldManager: WorldManager
): Point {
  // まずXY両方移動を試行
  if (isPositionWalkable(newPos.x, newPos.y, worldManager)) {
    return { x: newPos.x, y: newPos.y };
  }

  // X軸のみ移動を試行 (壁沿いスライド)
  if (isPositionWalkable(newPos.x, oldPos.y, worldManager)) {
    return { x: newPos.x, y: oldPos.y };
  }

  // Y軸のみ移動を試行 (壁沿いスライド)
  if (isPositionWalkable(oldPos.x, newPos.y, worldManager)) {
    return { x: oldPos.x, y: newPos.y };
  }

  // どちらも不可 → 移動しない
  return { x: oldPos.x, y: oldPos.y };
}

/** ワールド座標からタイルの速度補正を取得 */
export function getSpeedModifierAt(
  worldX: number,
  worldY: number,
  worldManager: WorldManager
): number {
  const tileX = Math.floor(worldX / TILE_SIZE);
  const tileY = Math.floor(worldY / TILE_SIZE);

  const cx = Math.floor(tileX / CHUNK_SIZE);
  const cy = Math.floor(tileY / CHUNK_SIZE);
  const chunk = worldManager.getChunk(cx, cy);
  if (!chunk) return 1.0;

  const localX = tileX - cx * CHUNK_SIZE;
  const localY = tileY - cy * CHUNK_SIZE;
  const tileType = chunk.tiles[localY * CHUNK_SIZE + localX];

  return getSpeedModifier(tileType);
}
