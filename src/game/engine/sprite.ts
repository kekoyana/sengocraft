// ============================================================
// SengoCraft - スプライト管理
// ============================================================

import type { SpriteData } from '../data/types.ts';
import { Direction } from '../data/types.ts';
import { PLAYER_COLOR, PLAYER_SIZE } from '../data/constants.ts';

/** プレイヤーのスプライトデータを生成 */
export function createPlayerSprite(): SpriteData {
  return {
    color: PLAYER_COLOR,
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
  };
}

/** 方向に応じたスプライトオフセット (将来のアニメーション用) */
export function getDirectionOffset(direction: Direction): { dx: number; dy: number } {
  switch (direction) {
    case Direction.UP:
      return { dx: 0, dy: -1 };
    case Direction.DOWN:
      return { dx: 0, dy: 1 };
    case Direction.LEFT:
      return { dx: -1, dy: 0 };
    case Direction.RIGHT:
      return { dx: 1, dy: 0 };
  }
}
