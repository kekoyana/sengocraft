// ============================================================
// SengoCraft - 型定義
// ============================================================

/** タイル種別 */
export enum TileType {
  // 海洋
  DEEP_SEA = 0,
  SHALLOW_SEA = 1,
  // 陸地
  BEACH = 2,
  PLAIN = 3,
  FOREST = 4,
  MOUNTAIN = 5,
  RIVER = 6,
  // 城下町
  CASTLE_TOWN = 7,
  CASTLE = 8,
}

/** バイオーム種別 */
export enum BiomeType {
  OCEAN = 'ocean',
  COAST = 'coast',
  PLAIN = 'plain',
  FOREST = 'forest',
  MOUNTAIN = 'mountain',
  RIVER = 'river',
}

/** ツール種別 */
export enum ToolType {
  PICKAXE = 'pickaxe',     // つるはし
  AXE = 'axe',             // 斧
  SICKLE = 'sickle',       // 鎌
  FISHING_ROD = 'fishing_rod', // 釣り竿
}

/** レアリティ */
export enum Rarity {
  COMMON = 'common',
  UNCOMMON = 'uncommon',
  RARE = 'rare',
  EPIC = 'epic',
}

/** アイテムカテゴリ */
export type ItemCategory = 'material' | 'crafted' | 'consumable';

/** アイテム定義 */
export interface ItemDefinition {
  id: string;
  name: string;
  category: ItemCategory;
  rarity: Rarity;
  biome: BiomeType;
  tool: ToolType;
  gatherTime: number;
  staminaCost: number;
  regenTime: number;
  description: string;
  color: string;
  timeRestriction?: TimeOfDay;
}

/** 資源ノードデータ */
export interface ResourceNodeData {
  id: string;
  itemId: string;
  position: Point;
  depleted: boolean;
  regenTimer: number;
  regenTime: number;
}

/** 2D座標 */
export interface Point {
  x: number;
  y: number;
}

/** 矩形 */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** チャンク座標 */
export interface ChunkCoord {
  cx: number;
  cy: number;
}

/** チャンクデータ */
export interface Chunk {
  cx: number;
  cy: number;
  tiles: Uint8Array; // CHUNK_SIZE * CHUNK_SIZE
  resourceNodes: ResourceNodeData[];
}

/** エンティティの種別 */
export enum EntityType {
  PLAYER = 'player',
  NPC = 'npc',
  RESOURCE_NODE = 'resource_node',
}

/** エンティティ基底 */
export interface Entity {
  id: string;
  type: EntityType;
  position: Point;
  sprite?: SpriteData;
}

/** プレイヤー */
export interface Player extends Entity {
  type: EntityType.PLAYER;
  speed: number;
  direction: Direction;
  stamina: number;
  maxStamina: number;
}

/** 方向 */
export enum Direction {
  UP = 'up',
  DOWN = 'down',
  LEFT = 'left',
  RIGHT = 'right',
}

/** スプライトデータ */
export interface SpriteData {
  color: string;
  width: number;
  height: number;
}

/** バイオーム定義 */
export interface BiomeDefinition {
  type: BiomeType;
  name: string;
  tiles: TileType[];
  elevationRange: [number, number];
  moistureRange: [number, number];
  color: string;
}

/** 大名定義 */
export interface DaimyoDefinition {
  id: string;
  name: string;
  region: string;
  position: Point; // ワールドタイル座標
  color: string;
}

// ── インベントリ ────────────────────────────────────

/** インベントリスロット */
export interface InventorySlot {
  itemId: string;
  count: number;
}

/** インベントリ状態 */
export interface InventoryState {
  slots: (InventorySlot | null)[];
  maxSlots: number;
}

// ── クラフト ─────────────────────────────────────

/** クラフトステーション種別 */
export enum CraftStation {
  SMITHY = 'smithy',         // 鍛冶台
  CARPENTRY = 'carpentry',   // 木工台
  LOOM = 'loom',             // 機織り台
  ALCHEMY = 'alchemy',       // 調合台
  KILN = 'kiln',             // 窯
}

/** レシピの素材要件 */
export interface RecipeIngredient {
  itemId: string;
  count: number;
}

/** クラフトレシピ */
export interface CraftRecipe {
  id: string;
  name: string;
  station: CraftStation;
  ingredients: RecipeIngredient[];
  outputId: string;
  outputCount: number;
}

// ── 採集状態 ────────────────────────────────────

/** 採集中の状態 */
export interface GatheringState {
  nodeId: string;
  itemId: string;
  itemName: string;
  progress: number;    // 0 to 1
  gatherTime: number;  // 秒
  elapsed: number;     // 秒
}

/** ゲーム状態 */
export interface GameState {
  player: Player;
  camera: CameraState;
  world: WorldState;
  tick: number;
}

/** カメラ状態 */
export interface CameraState {
  x: number;
  y: number;
  viewportWidth: number;
  viewportHeight: number;
}

/** ワールド状態 */
export interface WorldState {
  seed: number;
  loadedChunks: Map<string, Chunk>;
}

/** 入力アクション */
export interface InputAction {
  moveX: number; // -1 to 1
  moveY: number; // -1 to 1
  interact: boolean;
  openMenu: boolean;
}

/** 通知メッセージ */
export interface NotificationMessage {
  text: string;
  color?: string;
}

// ── 依頼 (クエスト) ────────────────────────────────

/** 依頼の難易度 */
export type QuestDifficulty = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

/** 依頼で要求するアイテム */
export interface QuestRequirement {
  itemId: string;
  count: number;
}

/** 依頼データ */
export interface Quest {
  id: string;
  daimyoId: string;
  difficulty: QuestDifficulty;
  description: string;
  requirements: QuestRequirement[];
  rewardFame: number;
  rewardMoney: number;
  deadline: number;     // 制限時間 (秒)
  elapsed: number;      // 経過時間 (秒)
}

/** 大名の状態 */
export interface DaimyoState {
  id: string;
  friendship: number;   // 0-100
  quests: Quest[];       // アクティブ依頼 (最大3)
}

// ── 名声・ランク ────────────────────────────────

/** 商人ランクID */
export type MerchantRankId = 'apprentice' | 'peddler' | 'merchant' | 'wealthy' | 'purveyor' | 'grand';

/** 商人ランク定義 */
export interface MerchantRankDef {
  id: MerchantRankId;
  name: string;
  fameRequired: number;
  maxDifficulty: QuestDifficulty;
}

/** 名声・ランク状態 */
export interface FameState {
  fame: number;
  money: number;
  rankId: MerchantRankId;
}

// ── 昼夜サイクル ─────────────────────────────────

/** 時間帯 */
export type TimeOfDay = 'night' | 'dawn' | 'day' | 'dusk';

/** 昼夜状態 */
export interface DayNightState {
  gameTime: number;    // 0.0〜1.0
  dayCount: number;
  timeOfDay: TimeOfDay;
}

// ── セーブ/ロード ─────────────────────────────────

/** セーブデータ */
export interface SaveData {
  version: number;
  timestamp: number;
  playTime: number;
  seed: number;
  playerX: number;
  playerY: number;
  playerStamina: number;
  playerDirection: Direction;
  inventory: InventoryState;
  fame: number;
  money: number;
  rankId: MerchantRankId;
  daimyoStates: DaimyoState[];
  gameTime: number;
  dayCount: number;
}

/** セーブスロット情報 (一覧表示用) */
export interface SaveSlotInfo {
  slot: number;
  exists: boolean;
  timestamp?: number;
  playTime?: number;
  rankId?: MerchantRankId;
  dayCount?: number;
}

/** イベント型マップ */
export interface GameEventMap {
  'player:move': { position: Point; direction: Direction };
  'chunk:loaded': { cx: number; cy: number };
  'chunk:unloaded': { cx: number; cy: number };
  'camera:moved': { x: number; y: number };
  'game:started': undefined;
  'game:paused': undefined;
  'gather:start': { itemName: string };
  'gather:complete': { itemId: string; itemName: string };
  'gather:cancel': undefined;
  'inventory:changed': { inventory: InventoryState };
  'inventory:full': undefined;
  'craft:success': { itemName: string };
  'craft:fail': { reason: string };
  'notification': NotificationMessage;
  'ui:toggle-inventory': undefined;
  'ui:toggle-crafting': undefined;
  'quest:accepted': { quest: Quest };
  'quest:completed': { quest: Quest; daimyoId: string };
  'quest:expired': { quest: Quest };
  'fame:changed': FameState;
  'rank:up': { newRank: MerchantRankDef; oldRank: MerchantRankDef };
  'ui:open-daimyo': { daimyoId: string };
  'daynight:changed': DayNightState;
  'daynight:night': { dayCount: number };
  'save:autosave': undefined;
  'save:complete': { slot: number };
  'load:complete': { slot: number };
  'game:ending': { playTime: number; dayCount: number; fame: number; money: number; rankName: string };
}
