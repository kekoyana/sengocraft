// ============================================================
// SengoCraft - ゲーム画面 (Canvas + UIオーバーレイ)
// ============================================================

import { useRef, useEffect, useCallback, useState } from 'react';
import { GameEngine } from '../../game/engine/game-engine.ts';
import { WorldManager } from '../../game/world/world-manager.ts';
import { DEFAULT_SEED } from '../../game/data/constants.ts';
import type { InventoryState, CraftRecipe, CraftStation } from '../../game/data/types.ts';
import type { CraftCheckResult } from '../../game/systems/crafting-system.ts';
import { InventoryScreen } from './InventoryScreen.tsx';
import { CraftingScreen } from './CraftingScreen.tsx';

type UIMode = 'game' | 'inventory' | 'crafting';

export function GameScreen() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [uiMode, setUiMode] = useState<UIMode>('game');
  const [inventoryState, setInventoryState] = useState<InventoryState | null>(
    null
  );

  // インベントリ状態を更新するヘルパー
  const refreshInventory = useCallback(() => {
    const engine = engineRef.current;
    if (engine) {
      setInventoryState(engine.inventory.getState());
    }
  }, []);

  const initEngine = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const engine = new GameEngine(canvas);
    const worldManager = new WorldManager(DEFAULT_SEED);

    const spawn = worldManager.getSpawnPosition();
    engine.setPlayerPosition(spawn.x, spawn.y);
    engine.setWorldManager(worldManager);

    // UIイベントリスン
    engine.eventBus.on('ui:toggle-inventory', () => {
      setUiMode((prev) => {
        if (prev === 'game') {
          refreshInventory();
          return 'inventory';
        }
        return 'game';
      });
    });

    engine.eventBus.on('inventory:changed', () => {
      refreshInventory();
    });

    engine.start();
    engineRef.current = engine;
  }, [refreshInventory]);

  useEffect(() => {
    initEngine();

    const handleResize = () => {
      const canvas = canvasRef.current;
      const engine = engineRef.current;
      if (canvas && engine) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        engine.resize(canvas.width, canvas.height);
      }
    };

    // Eキー: インベントリ、Cキー: 合成 (UI内で使用)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyE') {
        setUiMode((prev) => {
          if (prev === 'game') {
            const engine = engineRef.current;
            if (engine) setInventoryState(engine.inventory.getState());
            return 'inventory';
          }
          return 'game';
        });
      }
      if (e.code === 'KeyC') {
        setUiMode((prev) => {
          if (prev === 'game') {
            const engine = engineRef.current;
            if (engine) setInventoryState(engine.inventory.getState());
            return 'crafting';
          }
          return 'game';
        });
      }
      if (e.code === 'Escape') {
        setUiMode('game');
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      engineRef.current?.stop();
      engineRef.current = null;
    };
  }, [initEngine]);

  const handleCloseUI = useCallback(() => {
    setUiMode('game');
  }, []);

  const handleCraft = useCallback((recipe: CraftRecipe) => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.craft(recipe);
    setInventoryState(engine.inventory.getState());
  }, []);

  const handleGetRecipesByStation = useCallback(
    (station: CraftStation): CraftCheckResult[] => {
      const engine = engineRef.current;
      if (!engine) return [];
      return engine.getRecipesByStation(station);
    },
    []
  );

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh' }}>
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100vw',
          height: '100vh',
          cursor: 'crosshair',
        }}
      />

      {uiMode === 'inventory' && inventoryState && (
        <InventoryScreen
          inventory={inventoryState}
          onClose={handleCloseUI}
        />
      )}

      {uiMode === 'crafting' && (
        <CraftingScreen
          getRecipesByStation={handleGetRecipesByStation}
          onCraft={handleCraft}
          onClose={handleCloseUI}
        />
      )}

      {/* 操作ヒント */}
      {uiMode === 'game' && (
        <div style={controlHintStyle}>
          WASD:移動 / Space:採集 / E:持物 / C:合成
        </div>
      )}
    </div>
  );
}

const controlHintStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 8,
  left: '50%',
  transform: 'translateX(-50%)',
  color: 'rgba(255, 255, 255, 0.5)',
  fontSize: 11,
  fontFamily: 'monospace',
  pointerEvents: 'none',
};
