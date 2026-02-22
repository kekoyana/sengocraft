// ============================================================
// SengoCraft - 依頼 (クエスト) システム
// ============================================================

import type {
  Quest,
  QuestDifficulty,
  QuestRequirement,
  DaimyoState,
  DaimyoDefinition,
  MerchantRankId,
} from '../data/types.ts';
import type { Inventory } from './inventory.ts';
import type { FameSystem } from './fame-system.ts';
import { getRankDef } from './fame-system.ts';
import type { EventBus } from '../engine/event-bus.ts';
import { getItemName } from '../data/item-registry.ts';
import { DAIMYO_LIST } from '../world/japan-template.ts';

// ── 依頼テンプレート ─────────────────────────────────

/** 大名別の好みカテゴリとアイテムリスト */
const DAIMYO_QUEST_ITEMS: Record<string, Record<QuestDifficulty, QuestRequirement[][]>> = {
  oda: {
    E: [[{ itemId: 'iron-ore', count: 3 }], [{ itemId: 'copper-ore', count: 3 }]],
    D: [[{ itemId: 'iron-ingot', count: 2 }], [{ itemId: 'copper-ingot', count: 2 }]],
    C: [[{ itemId: 'katana', count: 1 }]],
    B: [[{ itemId: 'katana', count: 1 }, { itemId: 'gold-ornament', count: 1 }]],
    A: [[{ itemId: 'fine-katana', count: 1 }, { itemId: 'bronze-mirror', count: 1 }]],
    S: [[{ itemId: 'fine-katana', count: 2 }, { itemId: 'gold-ornament', count: 2 }]],
  },
  takeda: {
    E: [[{ itemId: 'copper-ore', count: 3 }], [{ itemId: 'stone', count: 5 }]],
    D: [[{ itemId: 'iron-ingot', count: 2 }, { itemId: 'copper-ingot', count: 1 }]],
    C: [[{ itemId: 'iron-pot', count: 2 }], [{ itemId: 'gold-ornament', count: 1 }]],
    B: [[{ itemId: 'katana', count: 1 }, { itemId: 'iron-pot', count: 2 }]],
    A: [[{ itemId: 'bronze-mirror', count: 2 }]],
    S: [[{ itemId: 'katana', count: 2 }, { itemId: 'gold-ornament', count: 3 }]],
  },
  uesugi: {
    E: [[{ itemId: 'cedar', count: 3 }], [{ itemId: 'herb', count: 5 }]],
    D: [[{ itemId: 'cypress', count: 3 }, { itemId: 'lacquer', count: 2 }]],
    C: [[{ itemId: 'lacquerware', count: 2 }]],
    B: [[{ itemId: 'lacquer-box', count: 1 }, { itemId: 'lacquerware', count: 1 }]],
    A: [[{ itemId: 'wooden-buddha', count: 1 }, { itemId: 'lacquer-box', count: 1 }]],
    S: [[{ itemId: 'wooden-buddha', count: 2 }, { itemId: 'lacquer-box', count: 2 }]],
  },
  mouri: {
    E: [[{ itemId: 'salt', count: 3 }], [{ itemId: 'clay', count: 5 }]],
    D: [[{ itemId: 'sea-bream', count: 2 }, { itemId: 'shrimp', count: 2 }]],
    C: [[{ itemId: 'pottery', count: 3 }]],
    B: [[{ itemId: 'porcelain', count: 2 }, { itemId: 'tea-bowl', count: 1 }]],
    A: [[{ itemId: 'pearl-jewelry', count: 1 }]],
    S: [[{ itemId: 'pearl-jewelry', count: 1 }, { itemId: 'coral-ornament', count: 3 }]],
  },
  shimazu: {
    E: [[{ itemId: 'herb', count: 5 }], [{ itemId: 'mushroom', count: 5 }]],
    D: [[{ itemId: 'preserved-fish', count: 2 }], [{ itemId: 'herbal-medicine', count: 2 }]],
    C: [[{ itemId: 'herbal-medicine', count: 3 }]],
    B: [[{ itemId: 'fine-cuisine', count: 1 }, { itemId: 'herbal-medicine', count: 2 }]],
    A: [[{ itemId: 'elixir', count: 2 }]],
    S: [[{ itemId: 'fine-cuisine', count: 3 }, { itemId: 'herbal-medicine', count: 3 }, { itemId: 'pottery', count: 2 }]],
  },
  imagawa: {
    E: [[{ itemId: 'hemp', count: 3 }], [{ itemId: 'cotton', count: 3 }]],
    D: [[{ itemId: 'hemp-cloth', count: 2 }, { itemId: 'cotton-cloth', count: 1 }]],
    C: [[{ itemId: 'indigo-cloth', count: 2 }]],
    B: [[{ itemId: 'kimono', count: 1 }, { itemId: 'indigo-cloth', count: 1 }]],
    A: [[{ itemId: 'silk-brocade', count: 1 }]],
    S: [[{ itemId: 'silk-brocade', count: 2 }, { itemId: 'kimono', count: 3 }]],
  },
};

/** 難易度別の報酬レンジ */
const DIFFICULTY_CONFIG: Record<QuestDifficulty, {
  fameMin: number;
  fameMax: number;
  moneyMin: number;
  moneyMax: number;
  deadlineMin: number;
  deadlineMax: number;
  requiredRank: MerchantRankId;
}> = {
  E: { fameMin: 10, fameMax: 20, moneyMin: 50, moneyMax: 100, deadlineMin: 420, deadlineMax: 840, requiredRank: 'apprentice' },
  D: { fameMin: 30, fameMax: 50, moneyMin: 150, moneyMax: 300, deadlineMin: 300, deadlineMax: 600, requiredRank: 'peddler' },
  C: { fameMin: 60, fameMax: 100, moneyMin: 400, moneyMax: 700, deadlineMin: 300, deadlineMax: 420, requiredRank: 'merchant' },
  B: { fameMin: 120, fameMax: 200, moneyMin: 800, moneyMax: 1500, deadlineMin: 300, deadlineMax: 420, requiredRank: 'wealthy' },
  A: { fameMin: 250, fameMax: 400, moneyMin: 1800, moneyMax: 3000, deadlineMin: 180, deadlineMax: 300, requiredRank: 'purveyor' },
  S: { fameMin: 500, fameMax: 1000, moneyMin: 3500, moneyMax: 7000, deadlineMin: 180, deadlineMax: 300, requiredRank: 'grand' },
};

/** 難易度の順序 */
const DIFFICULTY_ORDER: QuestDifficulty[] = ['E', 'D', 'C', 'B', 'A', 'S'];

/** ゲーム内の日数→秒への変換 (1日 = 60秒) */
const GAME_DAY_SECONDS = 60;

/** 簡易乱数 */
let questSeed = Date.now();
function questRandom(): number {
  questSeed = (questSeed * 1664525 + 1013904223) & 0xffffffff;
  return (questSeed >>> 0) / 4294967296;
}

function randomInt(min: number, max: number): number {
  return Math.floor(questRandom() * (max - min + 1)) + min;
}

let questIdCounter = 0;

/** 依頼を1件生成 */
function generateQuest(daimyoId: string, difficulty: QuestDifficulty): Quest {
  const templates = DAIMYO_QUEST_ITEMS[daimyoId]?.[difficulty];
  if (!templates || templates.length === 0) {
    // フォールバック
    return generateQuest(daimyoId, 'E');
  }

  const template = templates[randomInt(0, templates.length - 1)];
  const config = DIFFICULTY_CONFIG[difficulty];

  const fame = randomInt(config.fameMin, config.fameMax);
  const money = randomInt(config.moneyMin, config.moneyMax);
  const deadline = randomInt(config.deadlineMin, config.deadlineMax);

  const itemNames = template.map((r) => `${getItemName(r.itemId)}x${r.count}`).join(', ');

  questIdCounter++;
  return {
    id: `quest-${questIdCounter}`,
    daimyoId,
    difficulty,
    description: `${itemNames} を納品せよ`,
    requirements: template.map((r) => ({ ...r })),
    rewardFame: fame,
    rewardMoney: money,
    deadline: deadline * GAME_DAY_SECONDS / GAME_DAY_SECONDS, // 秒数
    elapsed: 0,
  };
}

/** 現在のランクで受注可能な最大難易度を取得 */
function getMaxDifficultyForRank(rankId: MerchantRankId): QuestDifficulty {
  const rankDef = getRankDef(rankId);
  return rankDef.maxDifficulty;
}

/** 大名に対して依頼を補充 */
function fillQuests(state: DaimyoState, rankId: MerchantRankId): void {
  const maxDiff = getMaxDifficultyForRank(rankId);
  const maxIdx = DIFFICULTY_ORDER.indexOf(maxDiff);

  while (state.quests.length < 3) {
    // ランク範囲内でランダムに難易度選択
    const diffIdx = randomInt(0, Math.min(maxIdx, 2)); // 低〜中難易度を多めに
    const difficulty = DIFFICULTY_ORDER[diffIdx];
    state.quests.push(generateQuest(state.id, difficulty));
  }
}

/** 依頼管理システム */
export class QuestSystem {
  private daimyoStates = new Map<string, DaimyoState>();

  constructor() {
    // 全大名の初期状態を生成
    for (const daimyo of DAIMYO_LIST) {
      this.daimyoStates.set(daimyo.id, {
        id: daimyo.id,
        friendship: this.getInitialFriendship(daimyo),
        quests: [],
      });
    }
  }

  /** 大名の初期友好度 */
  private getInitialFriendship(daimyo: DaimyoDefinition): number {
    const map: Record<string, number> = {
      oda: 50, takeda: 40, uesugi: 60, mouri: 45, shimazu: 55, imagawa: 50,
    };
    return map[daimyo.id] ?? 50;
  }

  /** 全大名の依頼を補充 */
  refreshQuests(rankId: MerchantRankId): void {
    for (const state of this.daimyoStates.values()) {
      fillQuests(state, rankId);
    }
  }

  /** 大名の状態を取得 */
  getDaimyoState(daimyoId: string): DaimyoState | undefined {
    return this.daimyoStates.get(daimyoId);
  }

  /** 全大名の状態を取得 */
  getAllDaimyoStates(): DaimyoState[] {
    return Array.from(this.daimyoStates.values());
  }

  /** 時間経過: 依頼のタイマーを更新 */
  update(dt: number, eventBus: EventBus): void {
    for (const state of this.daimyoStates.values()) {
      state.quests = state.quests.filter((quest) => {
        quest.elapsed += dt;
        if (quest.elapsed >= quest.deadline) {
          eventBus.emit('quest:expired', { quest });
          return false;
        }
        return true;
      });
    }
  }

  /** 依頼を完了 (アイテム消費 + 報酬) */
  completeQuest(
    questId: string,
    inventory: Inventory,
    fameSystem: FameSystem,
    eventBus: EventBus
  ): boolean {
    for (const state of this.daimyoStates.values()) {
      const questIdx = state.quests.findIndex((q) => q.id === questId);
      if (questIdx === -1) continue;

      const quest = state.quests[questIdx];

      // 材料チェック
      for (const req of quest.requirements) {
        if (inventory.countItem(req.itemId) < req.count) {
          eventBus.emit('notification', {
            text: `素材不足: ${getItemName(req.itemId)}`,
            color: '#F44336',
          });
          return false;
        }
      }

      // 材料消費
      for (const req of quest.requirements) {
        inventory.removeItem(req.itemId, req.count);
      }

      // 報酬付与
      fameSystem.addFame(quest.rewardFame, eventBus);
      fameSystem.addMoney(quest.rewardMoney, eventBus);

      // 友好度上昇
      state.friendship = Math.min(100, state.friendship + 5 + Math.floor(questRandom() * 10));

      // 依頼リストから除去
      state.quests.splice(questIdx, 1);

      eventBus.emit('quest:completed', { quest, daimyoId: state.id });
      eventBus.emit('notification', {
        text: `依頼達成! 名声+${quest.rewardFame} 銭+${quest.rewardMoney}`,
        color: '#4CAF50',
      });
      eventBus.emit('inventory:changed', { inventory: inventory.getState() });

      return true;
    }

    return false;
  }

  /** 大名の依頼一覧を取得 */
  getQuestsForDaimyo(daimyoId: string): Quest[] {
    return this.daimyoStates.get(daimyoId)?.quests ?? [];
  }

  /** 状態を復元 (ロード用) */
  setState(daimyoStates: DaimyoState[]): void {
    this.daimyoStates.clear();
    for (const state of daimyoStates) {
      this.daimyoStates.set(state.id, {
        id: state.id,
        friendship: state.friendship,
        quests: state.quests.map((q) => ({ ...q, requirements: q.requirements.map((r) => ({ ...r })) })),
      });
    }
  }
}
