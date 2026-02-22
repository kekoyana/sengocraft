// ============================================================
// SengoCraft - メインゲームエンジン
// ============================================================

import type { Chunk, CraftRecipe, CraftStation, NotificationMessage, DaimyoState, FameState, Quest } from '../data/types.ts';
import {
  TILE_SIZE,
  WORLD_WIDTH_TILES,
  WORLD_HEIGHT_TILES,
  NOTIFICATION_DURATION,
  CHUNK_SIZE,
} from '../data/constants.ts';
import { Camera } from './camera.ts';
import { Renderer } from './renderer.ts';
import { GameLoop } from './game-loop.ts';
import { EventBus } from './event-bus.ts';
import { InputManager } from '../../input/input-manager.ts';
import { KeyboardProvider } from '../../input/keyboard-provider.ts';
import { TouchProvider } from '../../input/touch-provider.ts';
import { PlayerEntity } from '../entities/player.ts';
import { ResourceNode } from '../entities/resource-node.ts';
import { DaimyoNpc } from '../entities/daimyo-npc.ts';
import { Inventory } from '../systems/inventory.ts';
import { GatheringSystem } from '../systems/gathering-system.ts';
import { CraftingSystem } from '../systems/crafting-system.ts';
import { QuestSystem } from '../systems/quest-system.ts';
import { FameSystem } from '../systems/fame-system.ts';
import type { CraftCheckResult } from '../systems/crafting-system.ts';
import type { WorldManager } from '../world/world-manager.ts';
import { DAIMYO_LIST } from '../world/japan-template.ts';

/** 通知エントリ */
interface NotificationEntry {
  text: string;
  color: string;
  remaining: number;
}

export class GameEngine {
  readonly camera: Camera;
  readonly renderer: Renderer;
  readonly eventBus: EventBus;
  private gameLoop: GameLoop;
  private inputManager: InputManager;
  private touchProvider: TouchProvider;
  private player: PlayerEntity;
  private loadedChunks: Map<string, Chunk> = new Map();
  private resourceNodes: ResourceNode[] = [];
  private trackedChunkKeys = new Set<string>();

  // Phase 5-7 Systems
  readonly inventory: Inventory;
  private gatheringSystem: GatheringSystem;
  private craftingSystem: CraftingSystem;
  private notifications: NotificationEntry[] = [];
  private interactCooldown = 0;

  // Phase 6: 大名・依頼・名声
  readonly questSystem: QuestSystem;
  readonly fameSystem: FameSystem;
  private daimyoNpcs: DaimyoNpc[] = [];
  private nearbyDaimyo: DaimyoNpc | null = null;

  /** ワールドマネージャー */
  private worldManager: WorldManager | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.camera = new Camera(canvas.width, canvas.height);
    this.renderer = new Renderer(canvas, this.camera);
    this.eventBus = new EventBus();
    this.gameLoop = new GameLoop(this.update, this.render);

    // 入力マネージャーの初期化
    this.inputManager = new InputManager();
    this.inputManager.addProvider(new KeyboardProvider());
    this.touchProvider = new TouchProvider(canvas);
    this.inputManager.addProvider(this.touchProvider);

    // プレイヤー初期化
    const startX = (WORLD_WIDTH_TILES / 2) * TILE_SIZE;
    const startY = (WORLD_HEIGHT_TILES / 2) * TILE_SIZE;
    this.player = new PlayerEntity({ x: startX, y: startY });

    // システム初期化
    this.inventory = new Inventory();
    this.gatheringSystem = new GatheringSystem();
    this.craftingSystem = new CraftingSystem();
    this.questSystem = new QuestSystem();
    this.fameSystem = new FameSystem();

    // 大名NPCを生成
    this.daimyoNpcs = DAIMYO_LIST.map((d) => new DaimyoNpc(d));

    this.camera.followTarget(this.player.data.position);

    // 通知イベントをリッスン
    this.eventBus.on('notification', (msg: NotificationMessage) => {
      this.notifications.push({
        text: msg.text,
        color: msg.color ?? '#FFFFFF',
        remaining: NOTIFICATION_DURATION,
      });
    });

    // ランクアップ通知
    this.eventBus.on('rank:up', ({ newRank }) => {
      this.eventBus.emit('notification', {
        text: `ランクアップ！ → ${newRank.name}`,
        color: '#FFD700',
      });
    });

    // 初期依頼を生成
    this.questSystem.refreshQuests(this.fameSystem.getState().rankId);
  }

  /** ワールドマネージャーを設定 */
  setWorldManager(wm: WorldManager): void {
    this.worldManager = wm;
    this.renderer.setWorldSeed(wm.seed);
  }

  /** ゲーム開始 */
  start(): void {
    this.gameLoop.start();
    this.eventBus.emit('game:started', undefined);
  }

  /** ゲーム停止 */
  stop(): void {
    this.gameLoop.stop();
    this.inputManager.destroy();
    this.eventBus.clear();
  }

  /** Canvas リサイズ */
  resize(width: number, height: number): void {
    this.renderer.resize(width, height);
  }

  /** プレイヤー位置を取得 */
  getPlayerPosition() {
    return { ...this.player.data.position };
  }

  /** プレイヤー位置を設定 */
  setPlayerPosition(x: number, y: number): void {
    this.player.data.position.x = x;
    this.player.data.position.y = y;
    this.camera.followTarget(this.player.data.position);
  }

  // ── クラフトAPI (React UIから呼ばれる) ─────────────────

  /** ステーション別のレシピ状態を取得 */
  getRecipesByStation(station: CraftStation): CraftCheckResult[] {
    return this.craftingSystem.checkAllRecipes(station, this.inventory);
  }

  /** レシピを実行 */
  craft(recipe: CraftRecipe): boolean {
    return this.craftingSystem.craft(recipe, this.inventory, this.eventBus);
  }

  // ── 依頼・名声API (React UIから呼ばれる) ─────────────────

  /** 大名の状態を取得 */
  getDaimyoState(daimyoId: string): DaimyoState | undefined {
    return this.questSystem.getDaimyoState(daimyoId);
  }

  /** 全大名の状態を取得 */
  getAllDaimyoStates(): DaimyoState[] {
    return this.questSystem.getAllDaimyoStates();
  }

  /** 名声・ランク状態 */
  getFameState(): FameState {
    return this.fameSystem.getState();
  }

  /** 依頼を完了 */
  completeQuest(questId: string): boolean {
    const result = this.questSystem.completeQuest(
      questId,
      this.inventory,
      this.fameSystem,
      this.eventBus
    );
    if (result) {
      // 依頼を補充
      this.questSystem.refreshQuests(this.fameSystem.getState().rankId);
    }
    return result;
  }

  /** 指定の依頼が完了可能か確認 */
  canCompleteQuest(quest: Quest): boolean {
    for (const req of quest.requirements) {
      if (this.inventory.countItem(req.itemId) < req.count) {
        return false;
      }
    }
    return true;
  }

  // ── 更新・描画 ─────────────────────────────────────────

  private update = (dt: number): void => {
    // 入力更新
    this.inputManager.update();
    const input = this.inputManager.getState();

    // クールダウン
    if (this.interactCooldown > 0) {
      this.interactCooldown -= dt;
    }

    // 採集システム更新
    if (this.gatheringSystem.isGathering()) {
      // 採集中: 歩行アニメーション停止
      this.player.updateWalkAnimation(dt, false);
      // 採集中: 移動入力があればキャンセル
      if (Math.abs(input.moveX) > 0.3 || Math.abs(input.moveY) > 0.3) {
        this.gatheringSystem.cancel(this.eventBus);
      } else {
        this.gatheringSystem.update(
          dt,
          this.player,
          this.inventory,
          this.eventBus
        );
      }
    } else {
      // 非採集中: 移動 + インタラクト判定
      if (this.worldManager) {
        const moved = this.player.move(dt, input, this.worldManager);
        if (moved) {
          this.eventBus.emit('player:move', {
            position: { ...this.player.data.position },
            direction: this.player.data.direction,
          });
        }
      }

      // インタラクトキー → 大名NPCまたは採集
      if (input.interact && this.interactCooldown <= 0) {
        this.interactCooldown = 0.3;

        // 大名NPCが近くにいれば依頼画面を開く
        if (this.nearbyDaimyo) {
          this.eventBus.emit('ui:open-daimyo', {
            daimyoId: this.nearbyDaimyo.def.id,
          });
        } else {
          // 資源ノードで採集開始
          const nearestNode = this.gatheringSystem.findNearestNode(
            this.player.data.position,
            this.resourceNodes
          );
          if (nearestNode) {
            this.gatheringSystem.startGathering(
              nearestNode,
              this.player,
              this.eventBus
            );
          }
        }
      }

      // メニュー/インベントリのトグルは GameScreen.tsx 側の keydown で処理
    }

    // プレイヤースタミナ回復 (採集中は回復しない)
    if (!this.gatheringSystem.isGathering()) {
      this.player.update(dt);
    }

    // カメラ追従
    this.camera.followTarget(this.player.data.position);

    // ワールドマネージャーの更新
    if (this.worldManager) {
      const tilePos = this.camera.worldToTile(
        this.player.data.position.x,
        this.player.data.position.y
      );
      const chunkCoord = this.camera.tileToChunk(tilePos.x, tilePos.y);
      this.worldManager.update(chunkCoord.cx, chunkCoord.cy);
      this.loadedChunks = this.worldManager.getLoadedChunks();
      this.syncResourceNodes();
    }

    // 資源ノード更新
    for (const node of this.resourceNodes) {
      node.update(dt);
    }

    // 大名NPC近接判定
    this.nearbyDaimyo = null;
    for (const npc of this.daimyoNpcs) {
      if (npc.isPlayerNearby(this.player.data.position)) {
        this.nearbyDaimyo = npc;
        break;
      }
    }

    // 依頼タイマー更新
    this.questSystem.update(dt, this.eventBus);

    // タイルアニメーション更新
    this.renderer.tickTiles(dt);

    // 通知の消化
    this.notifications = this.notifications.filter((n) => {
      n.remaining -= dt;
      return n.remaining > 0;
    });
  };

  /** ロードされたチャンクと資源ノードリストを同期 */
  private syncResourceNodes(): void {
    const currentKeys = new Set<string>();

    for (const [key, chunk] of this.loadedChunks) {
      currentKeys.add(key);

      if (!this.trackedChunkKeys.has(key)) {
        for (const nodeData of chunk.resourceNodes) {
          this.resourceNodes.push(new ResourceNode(nodeData));
        }
        this.trackedChunkKeys.add(key);
        this.renderer.invalidateMinimap();
      }
    }

    for (const key of this.trackedChunkKeys) {
      if (!currentKeys.has(key)) {
        this.resourceNodes = this.resourceNodes.filter((node) => {
          const nodeCx = Math.floor(
            node.data.position.x / TILE_SIZE / CHUNK_SIZE
          );
          const nodeCy = Math.floor(
            node.data.position.y / TILE_SIZE / CHUNK_SIZE
          );
          return `${nodeCx},${nodeCy}` !== key;
        });
        this.trackedChunkKeys.delete(key);
      }
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private render = (_interpolation: number): void => {
    this.renderer.clear();
    this.renderer.renderChunks(this.loadedChunks);

    // 資源ノード描画
    for (const node of this.resourceNodes) {
      node.render(this.renderer.getContext(), this.camera);
    }

    // 大名NPC描画
    for (const npc of this.daimyoNpcs) {
      npc.render(this.renderer.getContext(), this.camera);
    }

    // 近くの大名にインタラクションヒント
    if (this.nearbyDaimyo && !this.gatheringSystem.isGathering()) {
      this.nearbyDaimyo.renderInteractHint(this.renderer.getContext(), this.camera);
    }

    // プレイヤー描画
    this.player.render(this.renderer.getContext(), this.camera);

    // 採集プログレスバー
    const gatherState = this.gatheringSystem.getState();
    if (gatherState) {
      this.renderer.renderGatheringBar(gatherState, this.player.data.position);
    }

    // 近くの資源ノードハイライト
    if (!this.gatheringSystem.isGathering()) {
      const nearest = this.gatheringSystem.findNearestNode(
        this.player.data.position,
        this.resourceNodes
      );
      if (nearest) {
        this.renderer.renderNodeHighlight(nearest);
      }
    }

    // タッチUI描画
    this.renderer.renderTouchUI(this.touchProvider);

    // HUD
    this.renderer.renderStaminaBar(
      this.player.data.stamina,
      this.player.data.maxStamina
    );
    this.renderer.renderInventoryHint(
      this.inventory.getUsedSlots(),
      this.inventory.getState().maxSlots
    );
    this.renderer.renderFameHud(this.fameSystem.getState());

    // ミニマップ
    this.renderer.renderMinimap(
      this.loadedChunks,
      this.player.data.position,
      DAIMYO_LIST
    );

    // 通知
    this.renderer.renderNotifications(this.notifications);

    // デバッグ情報
    const tileX = Math.floor(this.player.data.position.x / TILE_SIZE);
    const tileY = Math.floor(this.player.data.position.y / TILE_SIZE);
    const tileType = this.worldManager?.getTileAt(tileX, tileY);
    this.renderer.renderDebugInfo({
      playerPos: this.player.data.position,
      cameraPos: { x: this.camera.x, y: this.camera.y },
      chunkCount: this.loadedChunks.size,
      tileType,
      stamina: this.player.data.stamina,
      nodeCount: this.resourceNodes.length,
    });
  };
}
