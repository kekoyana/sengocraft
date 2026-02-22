# SengoCraft - 技術仕様書

## 1. ゲームエンジン設計

### 全体構成

```
┌─────────────────────────────────────────┐
│                React UI                  │
│  (インベントリ, メニュー, ダイアログ)      │
├─────────────────────────────────────────┤
│            イベントシステム               │
├──────────────┬──────────────────────────┤
│  ゲーム状態   │     Canvas描画           │
│  (GameState) │     (Renderer)           │
├──────────────┴──────────────────────────┤
│              ゲームループ                │
│           (GameEngine)                   │
├──────────────┬──────────────────────────┤
│  入力システム │  ワールド管理             │
│  (Input)     │  (WorldManager)          │
└──────────────┴──────────────────────────┘
```

### ゲームループ

`requestAnimationFrame` ベースの固定タイムステップループを採用する。

```
ループ概要:
1. deltaTime 計算
2. 入力の処理 (Input.poll())
3. ゲームロジック更新 (update(dt))
   - プレイヤー移動
   - エンティティ更新
   - 採集タイマー
   - ゲーム内時間進行
   - 資源ノード再生チェック
4. 描画 (render())
   - カメラ位置更新
   - タイルマップ描画
   - エンティティ描画
   - UIオーバーレイ描画
5. requestAnimationFrame(loop)
```

- **固定タイムステップ**: 1/60秒 (16.67ms)
- **ロジック更新**: deltaTime を蓄積し、固定ステップ単位で更新する
- **描画**: 可変フレームレート (モニターのリフレッシュレートに追従)
- **最大deltaTime制限**: 100ms (タブ非アクティブ時のスパイク防止)

### GameEngine クラス

```typescript
// src/game/engine/game-engine.ts
class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private gameState: GameState;
  private worldManager: WorldManager;
  private renderer: Renderer;
  private inputManager: InputManager;
  private running: boolean;
  private lastTimestamp: number;
  private accumulator: number;

  start(): void;
  stop(): void;
  private loop(timestamp: number): void;
  private update(dt: number): void;
  private render(): void;
}
```

---

## 2. ワールド生成アルゴリズム

### シード値とノイズ

ワールド生成にはシード値から初期化された疑似乱数生成器 (PRNG) と Simplex Noise を使用する。

```
ワールド生成パイプライン:
  seed → PRNG初期化
       → 標高ノイズマップ生成 (Simplex Noise, octaves=4)
       → 湿度ノイズマップ生成 (Simplex Noise, octaves=3, 別周波数)
       → バイオーム決定 (標高 x 湿度のルックアップテーブル)
       → 資源ノード配置 (バイオーム別の確率テーブル)
       → 構造物配置 (城、合成台、道)
```

### ノイズパラメータ

| パラメータ | 標高ノイズ | 湿度ノイズ |
|-----------|-----------|-----------|
| Octaves | 4 | 3 |
| Frequency | 0.005 | 0.008 |
| Amplitude | 1.0 | 1.0 |
| Lacunarity | 2.0 | 2.0 |
| Persistence | 0.5 | 0.5 |

### バイオーム決定テーブル

```
          湿度 →
          低(0-0.3)  中(0.3-0.6)  高(0.6-1.0)
標高 ↓
高(0.7-1.0)   山岳       山岳        森林
中(0.3-0.7)   平野       平野        森林
低(0.0-0.3)   平野       河川        海岸
```

### チャンク管理

```typescript
// src/game/world/chunk-manager.ts
class ChunkManager {
  private chunks: Map<string, Chunk>;  // key: "cx,cy"
  private loadRadius: number;          // 3チャンク

  loadChunksAround(playerChunkX: number, playerChunkY: number): void;
  unloadDistantChunks(playerChunkX: number, playerChunkY: number): void;
  getChunk(cx: number, cy: number): Chunk | undefined;
  generateChunk(cx: number, cy: number): Chunk;
}
```

```typescript
// src/game/world/chunk.ts
interface Chunk {
  cx: number;              // チャンク座標 X
  cy: number;              // チャンク座標 Y
  tiles: TileType[][];     // 16x16 のタイルデータ
  biome: BiomeType;        // 主要バイオーム
  resourceNodes: ResourceNode[];  // 資源ノード一覧
  structures: Structure[];        // 構造物一覧
}
```

### 構造物の配置

城の配置はワールド生成時に事前決定する。

```
城配置アルゴリズム:
1. ワールドを6つの区画に分割する (おおよそ均等)
2. 各区画から平野バイオームのチャンクを探す
3. 城を配置し、周囲 3x3 チャンクを城下町として設定する
4. 城同士を結ぶ道を最短経路 (A*) で生成する
```

合成台はバイオームに応じてランダムに配置される。
- 各チャンクに 0〜1 個の合成台が配置される確率: 5%
- 城下町チャンクには全種類の合成台が 1 つずつ配置される

---

## 3. エンティティシステム

### エンティティ基底

```typescript
// src/game/entities/entity.ts
interface Entity {
  id: string;
  type: EntityType;
  position: { x: number; y: number };
  sprite: SpriteData;
  update(dt: number): void;
  render(ctx: CanvasRenderingContext2D, camera: Camera): void;
}

type EntityType = 'player' | 'npc' | 'resource-node' | 'structure';
```

### プレイヤー

```typescript
// src/game/entities/player.ts
interface Player extends Entity {
  type: 'player';
  direction: Direction;         // 向き (up/down/left/right)
  speed: number;                // 現在の移動速度
  stamina: number;              // 現在スタミナ
  maxStamina: number;           // 最大スタミナ
  inventory: Inventory;         // インベントリ
  fame: number;                 // 名声ポイント
  rank: MerchantRank;           // 商人ランク
  money: number;                // 所持金
  isGathering: boolean;         // 採集中フラグ
  gatheringTimer: number;       // 採集残り時間
}
```

### NPC

```typescript
// src/game/entities/npc.ts
interface NPC extends Entity {
  type: 'npc';
  npcType: 'daimyo' | 'townfolk';
  name: string;
  dialogueId: string;           // 会話データID
  schedule?: NPCSchedule;       // 行動スケジュール (昼夜)
}
```

### 資源ノード

```typescript
// src/game/entities/resource-node.ts
interface ResourceNode extends Entity {
  type: 'resource-node';
  resourceType: ResourceType;   // 素材の種類
  requiredTool: ToolType;       // 必要ツール
  gatherTime: number;           // 採集時間 (秒)
  staminaCost: number;          // スタミナ消費
  depleted: boolean;            // 枯渇状態
  regenTime: number;            // 再生時間 (秒)
  regenTimer: number;           // 再生カウンター
}
```

---

## 4. 入力システム

### 入力抽象化

デバイスに依存しないアクションベースの入力システムを構築する。

```typescript
// src/input/input-manager.ts
type GameAction =
  | { type: 'move'; direction: Direction }
  | { type: 'interact' }
  | { type: 'openMenu' }
  | { type: 'closeMenu' }
  | { type: 'openInventory' }
  | { type: 'cancel' };

interface InputManager {
  poll(): GameAction[];
  isActionActive(action: string): boolean;
  registerProvider(provider: InputProvider): void;
}
```

### キーボード入力 (PC)

```typescript
// src/input/keyboard-provider.ts
// キーマッピング:
// W / ArrowUp    → move(up)
// S / ArrowDown  → move(down)
// A / ArrowLeft  → move(left)
// D / ArrowRight → move(right)
// E / Space      → interact
// Escape         → openMenu / closeMenu (トグル)
// I / Tab        → openInventory
```

### タッチ入力 (スマホ)

```typescript
// src/input/touch-provider.ts
// 仮想ジョイスティック:
//   - 画面左下に配置 (半径 60px)
//   - タッチ開始位置を中心に、ドラッグ方向で move アクション生成
//   - 8方向スナップ
//
// タップ操作:
//   - 画面右下にインタラクトボタン (半径 40px)
//   - 画面右上にメニューボタン
//   - 画面右中央にインベントリボタン
```

---

## 5. 状態管理

### ゲーム状態とUI状態の分離

```
ゲーム状態 (GameState):         UI状態 (React State):
├─ player                       ├─ currentScreen (title/game/menu)
├─ world                        ├─ isInventoryOpen
├─ daimyos                      ├─ isQuestDialogOpen
├─ gameTime                     ├─ selectedQuest
├─ dayNightCycle                ├─ craftingRecipeFilter
└─ questLog                     └─ dialogueState
```

### ゲーム状態 (GameEngine 内部)

ゲームエンジンが直接管理する。React からは読み取り専用でアクセスする。

```typescript
// src/game/engine/game-state.ts
interface GameState {
  player: Player;
  world: WorldState;
  daimyos: Map<string, DaimyoState>;
  gameTime: number;            // ゲーム内経過秒数
  dayNightPhase: DayNightPhase;
  activeQuests: Quest[];
  completedQuests: string[];   // 完了した依頼のID
}
```

### イベントシステム

ゲームエンジンからReact UIへの通知はイベントで行う。

```typescript
// src/game/engine/event-bus.ts
type GameEvent =
  | { type: 'inventory-changed'; inventory: Inventory }
  | { type: 'fame-changed'; fame: number; rank: MerchantRank }
  | { type: 'quest-completed'; quest: Quest }
  | { type: 'quest-available'; daimyo: string; quest: Quest }
  | { type: 'gather-start'; resource: ResourceType; duration: number }
  | { type: 'gather-complete'; item: Item }
  | { type: 'day-night-changed'; phase: DayNightPhase }
  | { type: 'stamina-changed'; stamina: number }
  | { type: 'money-changed'; money: number };

class EventBus {
  on(type: string, handler: (event: GameEvent) => void): void;
  off(type: string, handler: (event: GameEvent) => void): void;
  emit(event: GameEvent): void;
}
```

### React との接続

```typescript
// src/ui/hooks/use-game-event.ts
// カスタムフックでゲームイベントを購読する
function useGameEvent<T extends GameEvent['type']>(
  eventType: T,
  handler: (event: Extract<GameEvent, { type: T }>) => void
): void;

// src/ui/hooks/use-game-state.ts
// ゲーム状態を読み取り専用で参照するフック
function useGameState<T>(selector: (state: GameState) => T): T;
```

---

## 6. レンダリング

### カメラシステム

```typescript
// src/game/engine/camera.ts
interface Camera {
  x: number;                  // カメラ中心のワールド座標 X
  y: number;                  // カメラ中心のワールド座標 Y
  width: number;              // ビューポート幅 (ピクセル)
  height: number;             // ビューポート高さ (ピクセル)
  zoom: number;               // ズームレベル (デフォルト 1.0)

  follow(target: Entity): void;
  worldToScreen(wx: number, wy: number): { sx: number; sy: number };
  screenToWorld(sx: number, sy: number): { wx: number; wy: number };
  getVisibleChunks(): { cx: number; cy: number }[];
}
```

- カメラはプレイヤーを追従する
- 画面端ではマップ端を超えてスクロールしないようクランプする

### 描画パイプライン

```
描画順 (後に描画されるものが手前):
1. 背景色 (空/海の色)
2. 地形タイルマップ (バイオーム別のタイルテクスチャ)
3. 地形装飾 (草、花、小石など)
4. 構造物の下層 (道、床)
5. 資源ノード
6. NPC・プレイヤー (Y座標でソート)
7. 構造物の上層 (屋根、木の葉)
8. 昼夜フィルター (半透明の黒オーバーレイ)
9. UIオーバーレイ (ミニマップ、スタミナバー等)
```

### タイル描画

```typescript
// src/game/engine/renderer.ts
class Renderer {
  private tileAtlas: HTMLImageElement;   // タイルアトラス画像
  private spriteAtlas: HTMLImageElement; // スプライトアトラス画像

  renderTileMap(ctx: CanvasRenderingContext2D, camera: Camera, chunks: Chunk[]): void;
  renderEntities(ctx: CanvasRenderingContext2D, camera: Camera, entities: Entity[]): void;
  renderDayNightOverlay(ctx: CanvasRenderingContext2D, phase: DayNightPhase): void;
  renderUI(ctx: CanvasRenderingContext2D, gameState: GameState): void;
}
```

### スプライトシステム

```typescript
// src/game/engine/sprite.ts
interface SpriteData {
  atlasKey: string;           // 使用するアトラス
  frameX: number;             // アトラス内のフレーム位置 X
  frameY: number;             // アトラス内のフレーム位置 Y
  frameWidth: number;         // フレーム幅
  frameHeight: number;        // フレーム高さ
  animations?: {
    [name: string]: {
      frames: number[];       // フレームインデックスの配列
      speed: number;          // アニメーション速度 (fps)
      loop: boolean;
    };
  };
}
```

---

## 7. パフォーマンス最適化方針

### チャンクの遅延読み込み
- 描画範囲 + 1チャンク分だけメモリに保持する
- 範囲外のチャンクは参照を破棄する (GC に任せる)
- チャンク生成はメインスレッドで行うが、1フレームあたり1チャンクに制限する

### 描画最適化
- 画面外のエンティティは描画をスキップする (視錐台カリング)
- タイルマップはオフスクリーンCanvasにチャンク単位でプリレンダリングし、キャッシュする
- タイルが変化しないチャンクのキャッシュは再利用する
- スプライトバッチング: 同じアトラスのスプライトをまとめて描画する

### メモリ最適化
- TypedArray (`Uint8Array`) でタイルデータを格納する (1タイル = 1バイト)
- チャンクあたりのメモリ: 16 x 16 = 256バイト (タイルのみ)
- 全チャンクをメモリに保持した場合: 約 1MB (十分小さい)
- ただし、エンティティデータを含めると増加するため、遠距離チャンクはアンロードする

### ゲームロジック最適化
- 空間分割 (チャンクベース) でエンティティの近傍探索を高速化する
- 資源ノードの再生チェックは現在チャンク周辺のみ行う
- 遠距離チャンクの再生は「経過時間 x 再生レート」で一括計算する

---

## 8. セーブデータ構造

### スキーマ

```typescript
// src/game/data/types.ts (セーブ関連)
interface SaveData {
  version: string;             // "1.0.0"
  seed: number;                // ワールドシード値
  timestamp: number;           // Date.now() でのセーブ時刻
  gameTime: number;            // ゲーム内経過秒数
  player: SavedPlayer;
  daimyos: SavedDaimyo[];
  world: SavedWorldState;
}

interface SavedPlayer {
  position: { x: number; y: number };
  direction: Direction;
  stamina: number;
  inventory: SavedInventorySlot[];
  fame: number;
  rank: MerchantRank;
  money: number;
}

interface SavedInventorySlot {
  itemId: string;
  quantity: number;
}

interface SavedDaimyo {
  id: string;
  friendship: number;
  quests: SavedQuest[];
}

interface SavedQuest {
  id: string;
  daimyoId: string;
  itemRequirements: { itemId: string; quantity: number; fulfilled: number }[];
  difficulty: QuestDifficulty;
  deadline: number;            // 残りゲーム内秒数
  reward: { fame: number; money: number };
}

interface SavedWorldState {
  depletedNodes: {
    [chunkKey: string]: {
      [nodeId: string]: number; // 再生までの残りゲーム内秒数
    };
  };
}
```

### LocalStorage キー

```
sengocraft_save_1  → セーブスロット 1 の JSON 文字列
sengocraft_save_2  → セーブスロット 2 の JSON 文字列
sengocraft_save_3  → セーブスロット 3 の JSON 文字列
sengocraft_settings → ゲーム設定 (音量、言語等)
```

### セーブ/ロードフロー

```
セーブ:
1. GameState からセーブ対象データを抽出する
2. SaveData 構造に変換する
3. JSON.stringify() でシリアライズする
4. localStorage.setItem() で保存する
5. 保存成功をイベントで通知する

ロード:
1. localStorage.getItem() でJSON文字列を取得する
2. JSON.parse() でデシリアライズする
3. バージョンチェック・マイグレーション処理を行う
4. SaveData から GameState を復元する
5. ワールドをシード値から再生成する
6. 枯渇状態の資源ノードを復元する
7. ゲームループを開始する
```

### バージョニングとマイグレーション

セーブデータの `version` フィールドでスキーマの互換性を管理する。
バージョンが古い場合はマイグレーション関数を順次適用する。

```typescript
// src/game/systems/save-system.ts
const CURRENT_VERSION = "1.0.0";

function migrateSaveData(data: unknown): SaveData {
  // バージョンに応じたマイグレーション処理
}
```

---

## 9. ファイル構成の詳細

```
src/
├── main.tsx                          # ReactDOM.createRoot, App マウント
├── App.tsx                           # ルートコンポーネント, 画面切り替え
├── game/
│   ├── engine/
│   │   ├── game-engine.ts            # メインのゲームエンジンクラス
│   │   ├── game-state.ts             # ゲーム状態の型定義と初期化
│   │   ├── game-loop.ts              # ゲームループ (requestAnimationFrame)
│   │   ├── renderer.ts               # Canvas描画メインクラス
│   │   ├── camera.ts                 # カメラ制御
│   │   ├── sprite.ts                 # スプライトデータ・アニメーション
│   │   └── event-bus.ts              # イベントバス
│   ├── world/
│   │   ├── world-manager.ts          # ワールド全体の管理
│   │   ├── chunk-manager.ts          # チャンクの読み込み・破棄
│   │   ├── chunk.ts                  # チャンクデータ構造
│   │   ├── world-generator.ts        # ワールド生成 (ノイズ, バイオーム)
│   │   ├── noise.ts                  # Simplex Noise 実装
│   │   └── biome.ts                  # バイオーム判定ロジック
│   ├── entities/
│   │   ├── entity.ts                 # エンティティ基底インターフェース
│   │   ├── player.ts                 # プレイヤー
│   │   ├── npc.ts                    # NPC
│   │   └── resource-node.ts          # 資源ノード
│   ├── systems/
│   │   ├── gathering-system.ts       # 採集システム
│   │   ├── crafting-system.ts        # 合成システム
│   │   ├── quest-system.ts           # 依頼システム
│   │   ├── fame-system.ts            # 名声・ランクシステム
│   │   ├── inventory-system.ts       # インベントリ管理
│   │   ├── day-night-system.ts       # 昼夜サイクル
│   │   └── save-system.ts            # セーブ/ロード
│   └── data/
│       ├── types.ts                  # 全データ型定義
│       ├── constants.ts              # 定数 (マジックナンバー排除)
│       ├── items.ts                  # アイテムマスターデータ
│       ├── recipes.ts                # クラフトレシピデータ
│       ├── biomes.ts                 # バイオームデータ
│       └── daimyos.ts                # 大名・依頼テンプレートデータ
├── ui/
│   ├── components/
│   │   ├── Button.tsx                # 共通ボタン
│   │   ├── Panel.tsx                 # 共通パネル (ウィンドウ枠)
│   │   ├── ItemSlot.tsx              # アイテムスロット表示
│   │   ├── ProgressBar.tsx           # プログレスバー
│   │   └── Tooltip.tsx               # ツールチップ
│   ├── screens/
│   │   ├── TitleScreen.tsx           # タイトル画面
│   │   ├── GameScreen.tsx            # メインゲーム画面 (Canvas + HUD)
│   │   ├── InventoryScreen.tsx       # インベントリ画面
│   │   ├── CraftingScreen.tsx        # クラフト画面
│   │   ├── QuestScreen.tsx           # 依頼一覧画面
│   │   ├── DaimyoScreen.tsx          # 大名対話画面
│   │   ├── SaveLoadScreen.tsx        # セーブ/ロード画面
│   │   └── MenuScreen.tsx            # メニュー画面
│   └── hooks/
│       ├── use-game-event.ts         # ゲームイベント購読フック
│       ├── use-game-state.ts         # ゲーム状態読み取りフック
│       └── use-game-engine.ts        # GameEngine インスタンスアクセス
├── input/
│   ├── input-manager.ts              # 入力マネージャー
│   ├── keyboard-provider.ts          # キーボード入力
│   └── touch-provider.ts             # タッチ入力
├── audio/
│   └── audio-manager.ts              # サウンド再生管理
└── utils/
    ├── math.ts                       # 数学ユーティリティ (clamp, lerp 等)
    ├── random.ts                     # シード付き疑似乱数生成器
    └── collision.ts                  # 当たり判定ユーティリティ
```
