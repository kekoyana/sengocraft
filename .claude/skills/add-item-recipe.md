# スキル: アイテム・レシピ追加

新しいアイテムやクラフトレシピを追加するときの手順。

## アイテム追加

1. `src/game/data/types.ts` の `Item` 型を確認する
2. `src/game/data/items.ts` にアイテムデータを追加する
   - id: ユニークな文字列 (kebab-case)
   - name: 日本語表示名
   - category: 素材カテゴリ (ore / wood / herb / fish / crafted / special)
   - rarity: レアリティ (common / uncommon / rare / epic / legendary)
   - stackMax: スタック上限数
   - description: アイテム説明文

## レシピ追加

1. `src/game/data/recipes.ts` にレシピデータを追加する
   - id: ユニークな文字列 (kebab-case)
   - ingredients: 必要素材の配列 `{ itemId, amount }[]`
   - result: 生成アイテム `{ itemId, amount }`
   - requiredRank: 必要な商人ランク (1-5)

## チェックリスト

- [ ] アイテムIDが既存と重複していないか
- [ ] レシピの素材が実際に入手可能か
- [ ] 商人ランクのバランスは適切か
