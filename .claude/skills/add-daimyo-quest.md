# スキル: 大名・依頼追加

新しい大名や依頼を追加するときの手順。

## 大名追加

1. `src/game/data/types.ts` の `Daimyo` 型を確認する
2. `src/game/data/daimyos.ts` に大名データを追加する
   - id: ユニークな文字列 (kebab-case)
   - name: 大名の名前
   - domain: 治める国 (領地名)
   - position: 城の座標 `{ x, y }` (ワールド座標)
   - personality: 性格タイプ (好みの依頼傾向に影響)
   - dialogue: 謁見時のセリフ集

## 依頼追加

1. `src/game/data/quests.ts` に依頼データを追加する
   - id: ユニークな文字列 (kebab-case)
   - daimyoId: 依頼元の大名ID
   - title: 依頼名
   - description: 依頼の説明文
   - requirements: 納品が必要なアイテム `{ itemId, amount }[]`
   - reward: 報酬 `{ fame, money, items? }`
   - difficulty: 難易度 (1-5)
   - minRank: 受注に必要な最低商人ランク

## チェックリスト

- [ ] 大名IDが既存と重複していないか
- [ ] 依頼の必要アイテムが全てゲーム内で入手・合成可能か
- [ ] 難易度と報酬のバランスは適切か
- [ ] 必要ランクは段階的に上がっているか
