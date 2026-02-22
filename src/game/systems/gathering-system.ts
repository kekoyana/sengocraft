// ============================================================
// SengoCraft - 採集システム
// ============================================================

import type { GatheringState, Point, TimeOfDay } from '../data/types.ts';
import { INTERACTION_DISTANCE } from '../data/constants.ts';
import { ResourceNode } from '../entities/resource-node.ts';
import { PlayerEntity } from '../entities/player.ts';
import { Inventory } from './inventory.ts';
import type { EventBus } from '../engine/event-bus.ts';
import { distanceSq } from '../../utils/math.ts';

/** 採集システム: 資源ノードとのインタラクションを管理 */
export class GatheringSystem {
  private gathering: GatheringState | null = null;
  private targetNode: ResourceNode | null = null;
  private interactDistSq = INTERACTION_DISTANCE * INTERACTION_DISTANCE;

  /** 現在の採集状態 */
  getState(): GatheringState | null {
    return this.gathering;
  }

  /** 採集中かどうか */
  isGathering(): boolean {
    return this.gathering !== null;
  }

  /** プレイヤー位置から最も近い採集可能ノードを取得 */
  findNearestNode(
    playerPos: Point,
    nodes: ResourceNode[],
    currentTimeOfDay?: TimeOfDay
  ): ResourceNode | null {
    let nearest: ResourceNode | null = null;
    let nearestDist = this.interactDistSq;

    for (const node of nodes) {
      if (node.data.depleted) continue;

      // 時間帯制限チェック
      if (currentTimeOfDay) {
        const itemDef = node.getItemDef();
        if (itemDef?.timeRestriction && itemDef.timeRestriction !== currentTimeOfDay) {
          continue;
        }
      }

      const dist = distanceSq(playerPos, node.data.position);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = node;
      }
    }

    return nearest;
  }

  /** 採集を開始する */
  startGathering(
    node: ResourceNode,
    player: PlayerEntity,
    eventBus: EventBus,
    currentTimeOfDay?: TimeOfDay
  ): boolean {
    if (this.gathering) return false;

    const itemDef = node.getItemDef();
    if (!itemDef) return false;

    // 時間帯制限チェック
    if (currentTimeOfDay && itemDef.timeRestriction && itemDef.timeRestriction !== currentTimeOfDay) {
      eventBus.emit('notification', {
        text: 'この素材は今の時間帯では採れない',
        color: '#FF9800',
      });
      return false;
    }

    // スタミナチェック
    if (player.data.stamina < itemDef.staminaCost) {
      eventBus.emit('notification', {
        text: '体力が足りません！',
        color: '#F44336',
      });
      return false;
    }

    this.gathering = {
      nodeId: node.data.id,
      itemId: itemDef.id,
      itemName: itemDef.name,
      progress: 0,
      gatherTime: itemDef.gatherTime,
      elapsed: 0,
    };
    this.targetNode = node;

    eventBus.emit('gather:start', { itemName: itemDef.name });
    return true;
  }

  /** 毎フレーム更新 */
  update(
    dt: number,
    player: PlayerEntity,
    inventory: Inventory,
    eventBus: EventBus
  ): void {
    if (!this.gathering || !this.targetNode) return;

    // 範囲外に出たらキャンセル
    const dist = distanceSq(player.data.position, this.targetNode.data.position);
    if (dist > this.interactDistSq * 1.5) {
      this.cancel(eventBus);
      return;
    }

    // ノードが枯渇していたらキャンセル
    if (this.targetNode.data.depleted) {
      this.cancel(eventBus);
      return;
    }

    // 進行
    this.gathering.elapsed += dt;
    this.gathering.progress = Math.min(
      1,
      this.gathering.elapsed / this.gathering.gatherTime
    );

    // 完了
    if (this.gathering.progress >= 1) {
      this.completeGathering(player, inventory, eventBus);
    }
  }

  /** 採集完了処理 */
  private completeGathering(
    player: PlayerEntity,
    inventory: Inventory,
    eventBus: EventBus
  ): void {
    if (!this.gathering || !this.targetNode) return;

    const itemDef = this.targetNode.getItemDef();
    if (!itemDef) {
      this.reset();
      return;
    }

    // スタミナ消費
    if (!player.consumeStamina(itemDef.staminaCost)) {
      eventBus.emit('notification', {
        text: '体力が足りません！',
        color: '#F44336',
      });
      this.reset();
      return;
    }

    // インベントリに追加
    if (!inventory.hasSpace(itemDef.id)) {
      eventBus.emit('inventory:full', undefined);
      eventBus.emit('notification', {
        text: '持ち物がいっぱいです！',
        color: '#FF9800',
      });
      this.reset();
      return;
    }

    inventory.addItem(itemDef.id, 1);
    this.targetNode.deplete();

    eventBus.emit('gather:complete', {
      itemId: itemDef.id,
      itemName: itemDef.name,
    });
    eventBus.emit('notification', {
      text: `${itemDef.name} を入手！`,
      color: '#4CAF50',
    });
    eventBus.emit('inventory:changed', {
      inventory: inventory.getState(),
    });

    this.reset();
  }

  /** 採集キャンセル */
  cancel(eventBus: EventBus): void {
    if (this.gathering) {
      eventBus.emit('gather:cancel', undefined);
    }
    this.reset();
  }

  private reset(): void {
    this.gathering = null;
    this.targetNode = null;
  }
}
