// ============================================================
// SengoCraft - 名声・ランクシステム
// ============================================================

import type { MerchantRankDef, MerchantRankId, FameState } from '../data/types.ts';
import type { EventBus } from '../engine/event-bus.ts';

/** 商人ランク定義 (累計名声でランクアップ) */
export const MERCHANT_RANKS: MerchantRankDef[] = [
  { id: 'apprentice', name: '見習い', fameRequired: 0, maxDifficulty: 'E' },
  { id: 'peddler', name: '行商人', fameRequired: 80, maxDifficulty: 'D' },
  { id: 'merchant', name: '商人', fameRequired: 300, maxDifficulty: 'C' },
  { id: 'wealthy', name: '豪商', fameRequired: 750, maxDifficulty: 'B' },
  { id: 'purveyor', name: '御用達', fameRequired: 1800, maxDifficulty: 'A' },
  { id: 'grand', name: '大商人', fameRequired: 3500, maxDifficulty: 'S' },
];

/** ランクIDから定義を取得 */
export function getRankDef(rankId: MerchantRankId): MerchantRankDef {
  return MERCHANT_RANKS.find((r) => r.id === rankId) ?? MERCHANT_RANKS[0];
}

/** 名声値から到達ランクを判定 */
export function getRankForFame(fame: number): MerchantRankDef {
  let result = MERCHANT_RANKS[0];
  for (const rank of MERCHANT_RANKS) {
    if (fame >= rank.fameRequired) {
      result = rank;
    }
  }
  return result;
}

/** 名声・ランク管理システム */
export class FameSystem {
  private fame = 0;
  private money = 0;
  private rankId: MerchantRankId = 'apprentice';

  /** 現在の状態を取得 */
  getState(): FameState {
    return { fame: this.fame, money: this.money, rankId: this.rankId };
  }

  /** 現在のランク定義 */
  getCurrentRank(): MerchantRankDef {
    return getRankDef(this.rankId);
  }

  /** 名声を加算 (ランクアップ判定含む) */
  addFame(amount: number, eventBus: EventBus): void {
    const oldRank = this.getCurrentRank();
    this.fame += amount;

    const newRankDef = getRankForFame(this.fame);
    if (newRankDef.id !== this.rankId) {
      this.rankId = newRankDef.id;
      eventBus.emit('rank:up', { newRank: newRankDef, oldRank });
    }

    eventBus.emit('fame:changed', this.getState());
  }

  /** お金を加算 */
  addMoney(amount: number, eventBus: EventBus): void {
    this.money += amount;
    eventBus.emit('fame:changed', this.getState());
  }

  /** 名声値 */
  getFame(): number {
    return this.fame;
  }

  /** お金 */
  getMoney(): number {
    return this.money;
  }

  /** 状態を復元 (ロード用) */
  setState(fame: number, money: number, rankId: MerchantRankId): void {
    this.fame = fame;
    this.money = money;
    this.rankId = rankId;
  }
}
