// ============================================================
// SengoCraft - セーブ/ロードシステム
// ============================================================

import type { SaveData, SaveSlotInfo, MerchantRankId } from '../data/types.ts';
import {
  SAVE_DATA_VERSION,
  SAVE_SLOT_COUNT,
  SAVE_KEY_PREFIX,
} from '../data/constants.ts';

/** セーブスロットの LocalStorage キーを生成 */
function slotKey(slot: number): string {
  return `${SAVE_KEY_PREFIX}${slot}`;
}

/** セーブデータを保存 */
export function saveGame(slot: number, data: SaveData): boolean {
  if (slot < 0 || slot >= SAVE_SLOT_COUNT) return false;

  try {
    data.version = SAVE_DATA_VERSION;
    data.timestamp = Date.now();
    const json = JSON.stringify(data);
    localStorage.setItem(slotKey(slot), json);
    return true;
  } catch {
    console.error(`Failed to save to slot ${slot}`);
    return false;
  }
}

/** セーブデータを読み込み */
export function loadGame(slot: number): SaveData | null {
  if (slot < 0 || slot >= SAVE_SLOT_COUNT) return null;

  try {
    const json = localStorage.getItem(slotKey(slot));
    if (!json) return null;

    const data = JSON.parse(json) as SaveData;

    // バージョンチェック (将来のマイグレーション用)
    if (data.version !== SAVE_DATA_VERSION) {
      console.warn(`Save data version mismatch: ${data.version} !== ${SAVE_DATA_VERSION}`);
    }

    return data;
  } catch {
    console.error(`Failed to load from slot ${slot}`);
    return null;
  }
}

/** セーブスロットを削除 */
export function deleteSave(slot: number): boolean {
  if (slot < 0 || slot >= SAVE_SLOT_COUNT) return false;

  try {
    localStorage.removeItem(slotKey(slot));
    return true;
  } catch {
    return false;
  }
}

/** 全スロットの情報を取得 */
export function getSaveSlots(): SaveSlotInfo[] {
  const slots: SaveSlotInfo[] = [];

  for (let i = 0; i < SAVE_SLOT_COUNT; i++) {
    try {
      const json = localStorage.getItem(slotKey(i));
      if (json) {
        const data = JSON.parse(json) as SaveData;
        slots.push({
          slot: i,
          exists: true,
          timestamp: data.timestamp,
          playTime: data.playTime,
          rankId: data.rankId as MerchantRankId,
          dayCount: data.dayCount,
        });
      } else {
        slots.push({ slot: i, exists: false });
      }
    } catch {
      slots.push({ slot: i, exists: false });
    }
  }

  return slots;
}
