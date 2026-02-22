# スキル: ゲームシステム追加

新しいゲームシステムを追加するときの手順。

## 手順

1. `src/game/data/types.ts` に必要な型定義を追加する
2. `src/game/data/constants.ts` に定数を追加する
3. `src/game/systems/` にシステムのロジックファイルを作成する (kebab-case)
4. 必要に応じて `src/game/data/` にマスターデータファイルを追加する
5. UIが必要な場合は `src/ui/components/` にコンポーネントを作成する
6. ゲームエンジン (`src/game/engine/`) からシステムを呼び出すように統合する
7. `npm run build` でビルドが通ることを確認する

## チェックリスト

- [ ] 型定義は `types.ts` に集約されているか
- [ ] マジックナンバーは `constants.ts` に定義されているか
- [ ] PC とスマホ両方で動作するか
- [ ] 既存システムとの整合性は取れているか
