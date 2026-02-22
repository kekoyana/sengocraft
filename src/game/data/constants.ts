// ============================================================
// SengoCraft - 定数
// ============================================================

/** タイル1辺のピクセルサイズ */
export const TILE_SIZE = 32;

/** チャンク1辺のタイル数 */
export const CHUNK_SIZE = 16;

/** チャンク1辺のピクセルサイズ */
export const CHUNK_PIXEL_SIZE = TILE_SIZE * CHUNK_SIZE;

/** ワールドの横チャンク数 */
export const WORLD_WIDTH_CHUNKS = 64;

/** ワールドの縦チャンク数 */
export const WORLD_HEIGHT_CHUNKS = 80;

/** ワールドの横タイル数 */
export const WORLD_WIDTH_TILES = WORLD_WIDTH_CHUNKS * CHUNK_SIZE;

/** ワールドの縦タイル数 */
export const WORLD_HEIGHT_TILES = WORLD_HEIGHT_CHUNKS * CHUNK_SIZE;

/** 画面周辺に読み込むチャンク数 (片側) */
export const CHUNK_LOAD_RADIUS = 3;

/** アンロードするチャンク距離 (片側) */
export const CHUNK_UNLOAD_RADIUS = 5;

/** プレイヤーの移動速度 (ピクセル/秒) */
export const PLAYER_SPEED = 160;

/** 固定タイムステップ (秒) */
export const FIXED_TIMESTEP = 1 / 60;

/** 最大フレームスキップ */
export const MAX_FRAME_SKIP = 5;

/** デフォルトワールドシード */
export const DEFAULT_SEED = 42;

/** タイル色マップ (TileType → 色) */
export const TILE_COLORS: Record<number, string> = {
  0: '#1a3a5c', // DEEP_SEA
  1: '#2a6aac', // SHALLOW_SEA
  2: '#C2B280', // BEACH
  3: '#90B060', // PLAIN
  4: '#2D5A27', // FOREST
  5: '#8B7355', // MOUNTAIN
  6: '#4A7A8C', // RIVER
  7: '#B8A070', // CASTLE_TOWN
  8: '#D4A030', // CASTLE
};

/** プレイヤーの色 */
export const PLAYER_COLOR = '#FF4444';

/** プレイヤーのサイズ (ピクセル) */
export const PLAYER_SIZE = 24;

/** 城下町の半径 (チャンク数) */
export const CASTLE_TOWN_RADIUS = 1;

/** 海岸バイオームのタイル距離 */
export const COAST_DISTANCE = 5;

/** 河川の幅 (タイル) */
export const RIVER_WIDTH = 2;

/** ノイズのスケール */
export const NOISE_SCALE = 0.02;

/** ノイズのオクターブ数 */
export const NOISE_OCTAVES = 4;

/** 山脈影響距離 (タイル) */
export const MOUNTAIN_RANGE_DISTANCE = 30;

/** 河川影響距離 (タイル) */
export const RIVER_INFLUENCE_DISTANCE = 15;

// ── タイル歩行可能性・速度補正 ─────────────────────────

/** タイル歩行可能マップ (TileType → 通行可能か) */
export const TILE_WALKABLE: Record<number, boolean> = {
  0: false, // DEEP_SEA
  1: false, // SHALLOW_SEA
  2: true,  // BEACH
  3: true,  // PLAIN
  4: true,  // FOREST
  5: true,  // MOUNTAIN
  6: false, // RIVER
  7: true,  // CASTLE_TOWN
  8: true,  // CASTLE
};

/** タイル上の移動速度補正 (TileType → 倍率) */
export const TILE_SPEED_MODIFIER: Record<number, number> = {
  0: 1.0,  // DEEP_SEA (到達不能)
  1: 1.0,  // SHALLOW_SEA (到達不能)
  2: 0.9,  // BEACH
  3: 1.0,  // PLAIN
  4: 0.85, // FOREST
  5: 0.7,  // MOUNTAIN
  6: 1.0,  // RIVER (到達不能)
  7: 1.0,  // CASTLE_TOWN
  8: 1.0,  // CASTLE
};

// ── プレイヤー関連 ─────────────────────────────────

/** プレイヤーの最大スタミナ */
export const PLAYER_MAX_STAMINA = 100;

/** スタミナ自然回復速度 (ポイント/秒) */
export const STAMINA_REGEN_RATE = 5;

/** ダッシュ時の速度倍率 */
export const DASH_SPEED_MULTIPLIER = 1.8;

/** ダッシュ1秒あたりのスタミナ消費量 */
export const DASH_STAMINA_COST = 12;

/** インタラクション可能距離 (ピクセル) */
export const INTERACTION_DISTANCE = 48;

/** プレイヤーの当たり判定半径 (ピクセル) */
export const PLAYER_COLLISION_RADIUS = 10;

// ── 資源ノード関連 ─────────────────────────────────

/** 資源ノードの描画半径 (ピクセル) */
export const RESOURCE_NODE_RADIUS = 6;

/** チャンクあたりの最大資源ノード数 */
export const MAX_NODES_PER_CHUNK = 3;

/** レアリティ別の出現確率 */
export const RARITY_SPAWN_CHANCE: Record<string, number> = {
  common: 0.70,
  uncommon: 0.25,
  rare: 0.05,
};

// ── タッチ入力関連 ──────────────────────────────────

/** 仮想ジョイスティックの最大半径 (ピクセル) */
export const JOYSTICK_MAX_RADIUS = 50;

/** 仮想ジョイスティックの外枠半径 (ピクセル) */
export const JOYSTICK_OUTER_RADIUS = 60;

/** インタラクトボタンの半径 (ピクセル) */
export const TOUCH_BUTTON_RADIUS = 30;

// ── インベントリ関連 ────────────────────────────────

/** 初期インベントリスロット数 */
export const INITIAL_INVENTORY_SLOTS = 24;

/** アイテムの最大スタック数 */
export const MAX_STACK_SIZE = 99;

// ── 通知関連 ─────────────────────────────────────

/** 通知の表示時間 (秒) */
export const NOTIFICATION_DURATION = 3.0;

// ── 昼夜サイクル関連 ─────────────────────────────────

/** 1ゲーム日のリアル秒数 (20分) */
export const GAME_DAY_REAL_SECONDS = 1200;

/** ゲーム開始時刻 (朝) */
export const GAME_START_TIME = 0.3;

// ── セーブ/ロード関連 ─────────────────────────────────

/** セーブデータのバージョン */
export const SAVE_DATA_VERSION = 1;

/** セーブスロット数 */
export const SAVE_SLOT_COUNT = 3;

/** LocalStorage キーのプレフィックス */
export const SAVE_KEY_PREFIX = 'sengocraft_save_';

/** オートセーブスロット番号 */
export const AUTOSAVE_SLOT = 0;

/** エンディング到達ランクID */
export const ENDING_RANK_ID = 'grand';
