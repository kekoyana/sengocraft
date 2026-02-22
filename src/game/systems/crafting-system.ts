// ============================================================
// SengoCraft - 合成 (クラフト) システム
// ============================================================

import type { CraftRecipe, CraftStation } from '../data/types.ts';
import { RECIPES, getRecipesByStation } from '../data/recipes.ts';
import { Inventory } from './inventory.ts';
import type { EventBus } from '../engine/event-bus.ts';

/** レシピの実行可否判定結果 */
export interface CraftCheckResult {
  canCraft: boolean;
  recipe: CraftRecipe;
  missingItems: { itemId: string; required: number; have: number }[];
}

/** 合成システム: レシピ判定・実行を管理 */
export class CraftingSystem {

  /** 指定ステーションのレシピ一覧と各々の作成可否を返す */
  checkAllRecipes(
    station: CraftStation,
    inventory: Inventory
  ): CraftCheckResult[] {
    const recipes = getRecipesByStation(station);
    return recipes.map((recipe) => this.checkRecipe(recipe, inventory));
  }

  /** 単一レシピの作成可否を判定 */
  checkRecipe(recipe: CraftRecipe, inventory: Inventory): CraftCheckResult {
    const missingItems: CraftCheckResult['missingItems'] = [];
    let canCraft = true;

    for (const ingredient of recipe.ingredients) {
      const have = inventory.countItem(ingredient.itemId);
      if (have < ingredient.count) {
        canCraft = false;
        missingItems.push({
          itemId: ingredient.itemId,
          required: ingredient.count,
          have,
        });
      }
    }

    // 完成品の空き確認
    if (canCraft && !inventory.hasSpace(recipe.outputId)) {
      canCraft = false;
    }

    return { canCraft, recipe, missingItems };
  }

  /** レシピを実行する */
  craft(
    recipe: CraftRecipe,
    inventory: Inventory,
    eventBus: EventBus
  ): boolean {
    const check = this.checkRecipe(recipe, inventory);
    if (!check.canCraft) {
      eventBus.emit('craft:fail', {
        reason: '素材が足りません',
      });
      return false;
    }

    // 素材を消費
    for (const ingredient of recipe.ingredients) {
      inventory.removeItem(ingredient.itemId, ingredient.count);
    }

    // 完成品を追加
    const remaining = inventory.addItem(recipe.outputId, recipe.outputCount);
    if (remaining > 0) {
      // 万が一追加しきれなかった場合 (通常はチェック済みなので起きない)
      eventBus.emit('craft:fail', { reason: '持ち物がいっぱいです' });
      return false;
    }

    eventBus.emit('craft:success', { itemName: recipe.name });
    eventBus.emit('notification', {
      text: `${recipe.name} を作成！`,
      color: '#2196F3',
    });
    eventBus.emit('inventory:changed', {
      inventory: inventory.getState(),
    });

    return true;
  }

  /** 全レシピを取得 */
  getAllRecipes(): CraftRecipe[] {
    return RECIPES;
  }
}
