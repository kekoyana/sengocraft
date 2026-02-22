// ============================================================
// SengoCraft - ゲーム画面 (Canvas + UIオーバーレイ)
// ============================================================

import { useRef, useEffect, useCallback, useState } from 'react';
import { GameEngine } from '../../game/engine/game-engine.ts';
import { WorldManager } from '../../game/world/world-manager.ts';
import { DEFAULT_SEED, AUTOSAVE_SLOT } from '../../game/data/constants.ts';
import type { InventoryState, CraftRecipe, CraftStation, DaimyoState, FameState, Quest, SaveData } from '../../game/data/types.ts';
import type { CraftCheckResult } from '../../game/systems/crafting-system.ts';
import { saveGame, loadGame } from '../../game/systems/save-system.ts';
import { InventoryScreen } from './InventoryScreen.tsx';
import { CraftingScreen } from './CraftingScreen.tsx';
import { DaimyoScreen } from './DaimyoScreen.tsx';
import { MenuScreen } from './MenuScreen.tsx';
import { SaveLoadScreen } from './SaveLoadScreen.tsx';

type UIMode = 'game' | 'inventory' | 'crafting' | 'daimyo' | 'menu' | 'save' | 'load';

interface EndingData {
  playTime: number;
  dayCount: number;
  fame: number;
  money: number;
  rankName: string;
}

interface GameScreenProps {
  onReturnToTitle: () => void;
  onEnding?: (data: EndingData) => void;
  initialLoadData?: import('../../game/data/types.ts').SaveData;
}

export function GameScreen({ onReturnToTitle, onEnding, initialLoadData }: GameScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [uiMode, setUiMode] = useState<UIMode>('game');
  const [inventoryState, setInventoryState] = useState<InventoryState | null>(
    null
  );
  const [activeDaimyoId, setActiveDaimyoId] = useState<string | null>(null);
  const [daimyoState, setDaimyoState] = useState<DaimyoState | null>(null);
  const [fameState, setFameState] = useState<FameState | null>(null);

  // インベントリ状態を更新するヘルパー
  const refreshInventory = useCallback(() => {
    const engine = engineRef.current;
    if (engine) {
      setInventoryState(engine.inventory.getState());
    }
  }, []);

  // 大名画面を更新するヘルパー
  const refreshDaimyo = useCallback((daimyoId: string) => {
    const engine = engineRef.current;
    if (!engine) return;
    setDaimyoState(engine.getDaimyoState(daimyoId) ?? null);
    setFameState(engine.getFameState());
  }, []);

  /** エンジンを初期化 (seed指定可能、loadData指定でロード) */
  const initEngine = useCallback((seed = DEFAULT_SEED, loadData?: SaveData) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // 既存エンジンを停止
    if (engineRef.current) {
      engineRef.current.stop();
      engineRef.current = null;
    }

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const engine = new GameEngine(canvas);
    const worldManager = new WorldManager(seed);

    if (loadData) {
      engine.setWorldManager(worldManager);
      engine.loadSaveData(loadData);
    } else {
      const spawn = worldManager.getSpawnPosition();
      engine.setPlayerPosition(spawn.x, spawn.y);
      engine.setWorldManager(worldManager);
    }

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

    // 大名画面を開くイベント
    engine.eventBus.on('ui:open-daimyo', ({ daimyoId }) => {
      setActiveDaimyoId(daimyoId);
      setDaimyoState(engine.getDaimyoState(daimyoId) ?? null);
      setFameState(engine.getFameState());
      setUiMode('daimyo');
    });

    // オートセーブ: 夜突入時
    engine.eventBus.on('save:autosave', () => {
      const data = engine.getSaveData();
      saveGame(AUTOSAVE_SLOT, data);
    });

    // エンディング判定
    engine.eventBus.on('game:ending', (data) => {
      onEnding?.(data);
    });

    engine.start();
    engineRef.current = engine;
  }, [refreshInventory, onEnding]);

  // initialLoadData を ref で保持 (useEffect の依存関係から除外)
  const initialLoadDataRef = useRef(initialLoadData);

  useEffect(() => {
    const loadData = initialLoadDataRef.current;
    if (loadData) {
      initEngine(loadData.seed, loadData);
    } else {
      initEngine();
    }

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
        setUiMode((prev) => {
          if (prev === 'game') return 'menu';
          return 'game';
        });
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

  const handleCompleteQuest = useCallback(
    (questId: string) => {
      const engine = engineRef.current;
      if (!engine || !activeDaimyoId) return;
      engine.completeQuest(questId);
      refreshDaimyo(activeDaimyoId);
    },
    [activeDaimyoId, refreshDaimyo]
  );

  const handleCanCompleteQuest = useCallback((quest: Quest): boolean => {
    const engine = engineRef.current;
    if (!engine) return false;
    return engine.canCompleteQuest(quest);
  }, []);

  // セーブ処理
  const handleSave = useCallback((slot: number) => {
    const engine = engineRef.current;
    if (!engine) return;
    const data = engine.getSaveData();
    saveGame(slot, data);
    setUiMode('game');
  }, []);

  // ロード処理
  const handleLoad = useCallback((slot: number) => {
    const data = loadGame(slot);
    if (!data) return;
    initEngine(data.seed, data);
    setUiMode('game');
  }, [initEngine]);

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

      {uiMode === 'daimyo' && activeDaimyoId && daimyoState && fameState && (
        <DaimyoScreen
          daimyoId={activeDaimyoId}
          daimyoState={daimyoState}
          fameState={fameState}
          canCompleteQuest={handleCanCompleteQuest}
          onCompleteQuest={handleCompleteQuest}
          onClose={handleCloseUI}
        />
      )}

      {uiMode === 'menu' && (
        <MenuScreen
          onResume={handleCloseUI}
          onSave={() => setUiMode('save')}
          onLoad={() => setUiMode('load')}
          onReturnToTitle={() => {
            engineRef.current?.stop();
            engineRef.current = null;
            onReturnToTitle();
          }}
        />
      )}

      {(uiMode === 'save' || uiMode === 'load') && (
        <SaveLoadScreen
          mode={uiMode}
          onSave={handleSave}
          onLoad={handleLoad}
          onClose={() => setUiMode('menu')}
        />
      )}

      {/* 操作ヒント */}
      {uiMode === 'game' && (
        <div style={controlHintStyle}>
          WASD:移動 / Shift:走る / Space:採集・話す / E:持物 / C:合成 / Esc:メニュー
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
