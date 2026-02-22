// ============================================================
// SengoCraft - 全アイテム統合レジストリ (素材 + 合成品)
// ============================================================

import { ITEM_MAP } from './items.ts';
import { CRAFTED_ITEM_MAP } from './crafted-items.ts';

/** アイテムIDから名前を取得 */
export function getItemName(itemId: string): string {
  const material = ITEM_MAP.get(itemId);
  if (material) return material.name;
  const crafted = CRAFTED_ITEM_MAP.get(itemId);
  if (crafted) return crafted.name;
  return itemId;
}

/** アイテムIDから色を取得 */
export function getItemColor(itemId: string): string {
  const material = ITEM_MAP.get(itemId);
  if (material) return material.color;
  const crafted = CRAFTED_ITEM_MAP.get(itemId);
  if (crafted) return crafted.color;
  return '#CCCCCC';
}

/** アイテムIDから説明を取得 */
export function getItemDescription(itemId: string): string {
  const material = ITEM_MAP.get(itemId);
  if (material) return material.description;
  const crafted = CRAFTED_ITEM_MAP.get(itemId);
  if (crafted) return crafted.description;
  return '';
}
