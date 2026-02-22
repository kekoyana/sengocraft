// ============================================================
// SengoCraft - クラフトレシピ定義 (全28種)
// ============================================================

import type { CraftRecipe } from './types.ts';
import { CraftStation } from './types.ts';

/** 全クラフトレシピ */
export const RECIPES: CraftRecipe[] = [
  // ── 鍛冶台 (7種) ──────────────────────────────────
  {
    id: 'iron-ingot',
    name: '鉄の延べ棒',
    station: CraftStation.SMITHY,
    ingredients: [{ itemId: 'iron-ore', count: 3 }],
    outputId: 'iron-ingot',
    outputCount: 1,
  },
  {
    id: 'copper-ingot',
    name: '銅の延べ棒',
    station: CraftStation.SMITHY,
    ingredients: [{ itemId: 'copper-ore', count: 3 }],
    outputId: 'copper-ingot',
    outputCount: 1,
  },
  {
    id: 'katana',
    name: '刀',
    station: CraftStation.SMITHY,
    ingredients: [
      { itemId: 'iron-ingot', count: 2 },
      { itemId: 'cedar', count: 1 },
    ],
    outputId: 'katana',
    outputCount: 1,
  },
  {
    id: 'iron-pot',
    name: '鉄鍋',
    station: CraftStation.SMITHY,
    ingredients: [{ itemId: 'iron-ingot', count: 2 }],
    outputId: 'iron-pot',
    outputCount: 1,
  },
  {
    id: 'gold-ornament',
    name: '金細工',
    station: CraftStation.SMITHY,
    ingredients: [
      { itemId: 'gold-ore', count: 2 },
      { itemId: 'copper-ingot', count: 1 },
    ],
    outputId: 'gold-ornament',
    outputCount: 1,
  },
  {
    id: 'bronze-mirror',
    name: '銅鏡',
    station: CraftStation.SMITHY,
    ingredients: [
      { itemId: 'copper-ingot', count: 2 },
      { itemId: 'gold-dust', count: 1 },
    ],
    outputId: 'bronze-mirror',
    outputCount: 1,
  },
  {
    id: 'fine-katana',
    name: '名刀',
    station: CraftStation.SMITHY,
    ingredients: [
      { itemId: 'katana', count: 1 },
      { itemId: 'gold-ore', count: 1 },
      { itemId: 'lacquer', count: 2 },
    ],
    outputId: 'fine-katana',
    outputCount: 1,
  },

  // ── 木工台 (5種) ──────────────────────────────────
  {
    id: 'lacquerware',
    name: '漆器',
    station: CraftStation.CARPENTRY,
    ingredients: [
      { itemId: 'cypress', count: 2 },
      { itemId: 'lacquer', count: 2 },
    ],
    outputId: 'lacquerware',
    outputCount: 1,
  },
  {
    id: 'wooden-comb',
    name: '木櫛',
    station: CraftStation.CARPENTRY,
    ingredients: [{ itemId: 'cypress', count: 1 }],
    outputId: 'wooden-comb',
    outputCount: 1,
  },
  {
    id: 'cedar-chest',
    name: '杉箪笥',
    station: CraftStation.CARPENTRY,
    ingredients: [
      { itemId: 'cedar', count: 4 },
      { itemId: 'iron-ingot', count: 1 },
    ],
    outputId: 'cedar-chest',
    outputCount: 1,
  },
  {
    id: 'wooden-buddha',
    name: '木彫仏像',
    station: CraftStation.CARPENTRY,
    ingredients: [
      { itemId: 'cypress', count: 3 },
      { itemId: 'gold-ore', count: 1 },
    ],
    outputId: 'wooden-buddha',
    outputCount: 1,
  },
  {
    id: 'lacquer-box',
    name: '漆塗りの箱',
    station: CraftStation.CARPENTRY,
    ingredients: [
      { itemId: 'cedar', count: 2 },
      { itemId: 'lacquer', count: 3 },
      { itemId: 'gold-ore', count: 1 },
    ],
    outputId: 'lacquer-box',
    outputCount: 1,
  },

  // ── 機織り台 (5種) ─────────────────────────────────
  {
    id: 'hemp-cloth',
    name: '麻布',
    station: CraftStation.LOOM,
    ingredients: [{ itemId: 'hemp', count: 3 }],
    outputId: 'hemp-cloth',
    outputCount: 1,
  },
  {
    id: 'cotton-cloth',
    name: '綿布',
    station: CraftStation.LOOM,
    ingredients: [{ itemId: 'cotton', count: 3 }],
    outputId: 'cotton-cloth',
    outputCount: 1,
  },
  {
    id: 'indigo-cloth',
    name: '藍染め布',
    station: CraftStation.LOOM,
    ingredients: [
      { itemId: 'cotton-cloth', count: 1 },
      { itemId: 'indigo', count: 2 },
    ],
    outputId: 'indigo-cloth',
    outputCount: 1,
  },
  {
    id: 'kimono',
    name: '着物',
    station: CraftStation.LOOM,
    ingredients: [
      { itemId: 'cotton-cloth', count: 2 },
      { itemId: 'safflower', count: 2 },
      { itemId: 'indigo', count: 1 },
    ],
    outputId: 'kimono',
    outputCount: 1,
  },
  {
    id: 'silk-brocade',
    name: '錦織',
    station: CraftStation.LOOM,
    ingredients: [
      { itemId: 'kimono', count: 1 },
      { itemId: 'gold-ore', count: 1 },
      { itemId: 'safflower', count: 2 },
    ],
    outputId: 'silk-brocade',
    outputCount: 1,
  },

  // ── 調合台 (6種) ──────────────────────────────────
  {
    id: 'herbal-medicine',
    name: '薬湯',
    station: CraftStation.ALCHEMY,
    ingredients: [
      { itemId: 'herb', count: 2 },
      { itemId: 'honey', count: 1 },
    ],
    outputId: 'herbal-medicine',
    outputCount: 1,
  },
  {
    id: 'onigiri',
    name: 'おにぎり',
    station: CraftStation.ALCHEMY,
    ingredients: [
      { itemId: 'rice', count: 2 },
      { itemId: 'salt', count: 1 },
    ],
    outputId: 'onigiri',
    outputCount: 1,
  },
  {
    id: 'dango',
    name: '団子',
    station: CraftStation.ALCHEMY,
    ingredients: [
      { itemId: 'wheat', count: 2 },
      { itemId: 'honey', count: 1 },
    ],
    outputId: 'dango',
    outputCount: 1,
  },
  {
    id: 'elixir',
    name: '霊薬',
    station: CraftStation.ALCHEMY,
    ingredients: [
      { itemId: 'alpine-herb', count: 2 },
      { itemId: 'night-mushroom', count: 1 },
      { itemId: 'honey', count: 1 },
    ],
    outputId: 'elixir',
    outputCount: 1,
  },
  {
    id: 'preserved-fish',
    name: '干物',
    station: CraftStation.ALCHEMY,
    ingredients: [
      { itemId: 'sweetfish', count: 2 },
      { itemId: 'salt', count: 2 },
    ],
    outputId: 'preserved-fish',
    outputCount: 1,
  },
  {
    id: 'fine-cuisine',
    name: '御膳料理',
    station: CraftStation.ALCHEMY,
    ingredients: [
      { itemId: 'sea-bream', count: 1 },
      { itemId: 'rice', count: 2 },
      { itemId: 'shrimp', count: 1 },
      { itemId: 'wild-plant', count: 1 },
    ],
    outputId: 'fine-cuisine',
    outputCount: 1,
  },

  // ── 窯 (5種) ───────────────────────────────────
  {
    id: 'pottery',
    name: '陶器',
    station: CraftStation.KILN,
    ingredients: [{ itemId: 'clay', count: 3 }],
    outputId: 'pottery',
    outputCount: 1,
  },
  {
    id: 'porcelain',
    name: '磁器',
    station: CraftStation.KILN,
    ingredients: [
      { itemId: 'clay', count: 3 },
      { itemId: 'stone', count: 2 },
    ],
    outputId: 'porcelain',
    outputCount: 1,
  },
  {
    id: 'tea-bowl',
    name: '茶碗',
    station: CraftStation.KILN,
    ingredients: [
      { itemId: 'clay', count: 2 },
      { itemId: 'lacquer', count: 1 },
    ],
    outputId: 'tea-bowl',
    outputCount: 1,
  },
  {
    id: 'coral-ornament',
    name: '珊瑚細工',
    station: CraftStation.KILN,
    ingredients: [
      { itemId: 'coral', count: 2 },
      { itemId: 'gold-ore', count: 1 },
    ],
    outputId: 'coral-ornament',
    outputCount: 1,
  },
  {
    id: 'pearl-jewelry',
    name: '真珠の首飾り',
    station: CraftStation.KILN,
    ingredients: [
      { itemId: 'pearl-shell', count: 3 },
      { itemId: 'gold-ore', count: 1 },
      { itemId: 'coral', count: 1 },
    ],
    outputId: 'pearl-jewelry',
    outputCount: 1,
  },
];

/** レシピIDからレシピを取得するマップ */
export const RECIPE_MAP = new Map<string, CraftRecipe>(
  RECIPES.map((r) => [r.id, r])
);

/** ステーション別レシピ取得 */
export function getRecipesByStation(station: CraftStation): CraftRecipe[] {
  return RECIPES.filter((r) => r.station === station);
}
