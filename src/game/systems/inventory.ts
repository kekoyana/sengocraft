// ============================================================
// SengoCraft - インベントリシステム
// ============================================================

import type { InventorySlot, InventoryState } from '../data/types.ts';
import { INITIAL_INVENTORY_SLOTS, MAX_STACK_SIZE } from '../data/constants.ts';

/** グリッド式インベントリ管理 */
export class Inventory {
  private state: InventoryState;

  constructor(maxSlots = INITIAL_INVENTORY_SLOTS) {
    this.state = {
      slots: new Array(maxSlots).fill(null) as (InventorySlot | null)[],
      maxSlots,
    };
  }

  /** 現在の状態のコピーを取得 */
  getState(): InventoryState {
    return {
      slots: this.state.slots.map((s) => (s ? { ...s } : null)),
      maxSlots: this.state.maxSlots,
    };
  }

  /** アイテムを追加。追加しきれなかった個数を返す (0 = 全部追加成功) */
  addItem(itemId: string, count: number): number {
    let remaining = count;

    // 1. 既存スタックに積む
    for (let i = 0; i < this.state.slots.length && remaining > 0; i++) {
      const slot = this.state.slots[i];
      if (slot && slot.itemId === itemId && slot.count < MAX_STACK_SIZE) {
        const canAdd = Math.min(remaining, MAX_STACK_SIZE - slot.count);
        slot.count += canAdd;
        remaining -= canAdd;
      }
    }

    // 2. 空きスロットに入れる
    for (let i = 0; i < this.state.slots.length && remaining > 0; i++) {
      if (this.state.slots[i] === null) {
        const canAdd = Math.min(remaining, MAX_STACK_SIZE);
        this.state.slots[i] = { itemId, count: canAdd };
        remaining -= canAdd;
      }
    }

    return remaining;
  }

  /** アイテムを消費 (指定個数以上持っていれば true) */
  removeItem(itemId: string, count: number): boolean {
    if (this.countItem(itemId) < count) return false;

    let remaining = count;

    // 後ろのスロットから消費 (前方にまとまった状態を維持)
    for (let i = this.state.slots.length - 1; i >= 0 && remaining > 0; i--) {
      const slot = this.state.slots[i];
      if (slot && slot.itemId === itemId) {
        const canRemove = Math.min(remaining, slot.count);
        slot.count -= canRemove;
        remaining -= canRemove;
        if (slot.count === 0) {
          this.state.slots[i] = null;
        }
      }
    }

    return true;
  }

  /** 指定アイテムの総所持数 */
  countItem(itemId: string): number {
    let total = 0;
    for (const slot of this.state.slots) {
      if (slot && slot.itemId === itemId) {
        total += slot.count;
      }
    }
    return total;
  }

  /** インベントリに空きがあるか */
  hasSpace(itemId?: string): boolean {
    // 既存スタックに追加可能か
    if (itemId) {
      for (const slot of this.state.slots) {
        if (slot && slot.itemId === itemId && slot.count < MAX_STACK_SIZE) {
          return true;
        }
      }
    }
    // 空きスロットがあるか
    return this.state.slots.some((s) => s === null);
  }

  /** 全アイテムのサマリー (itemId → count) */
  getSummary(): Map<string, number> {
    const summary = new Map<string, number>();
    for (const slot of this.state.slots) {
      if (slot) {
        summary.set(slot.itemId, (summary.get(slot.itemId) ?? 0) + slot.count);
      }
    }
    return summary;
  }

  /** 使用中スロット数 */
  getUsedSlots(): number {
    return this.state.slots.filter((s) => s !== null).length;
  }

  /** 状態を復元 (ロード用) */
  setState(state: InventoryState): void {
    this.state = {
      slots: state.slots.map((s) => (s ? { ...s } : null)),
      maxSlots: state.maxSlots,
    };
  }
}
