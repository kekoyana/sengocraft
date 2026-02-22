// ============================================================
// SengoCraft - 合成画面
// ============================================================

import { useState } from 'react';
import type { CraftRecipe, CraftStation } from '../../game/data/types.ts';
import { CraftStation as CraftStationEnum } from '../../game/data/types.ts';
import type { CraftCheckResult } from '../../game/systems/crafting-system.ts';
import { getItemName, getItemColor } from '../../game/data/item-registry.ts';

interface CraftingScreenProps {
  getRecipesByStation: (station: CraftStation) => CraftCheckResult[];
  onCraft: (recipe: CraftRecipe) => void;
  onClose: () => void;
}

const STATIONS: { id: CraftStation; name: string }[] = [
  { id: CraftStationEnum.SMITHY, name: '鍛冶台' },
  { id: CraftStationEnum.CARPENTRY, name: '木工台' },
  { id: CraftStationEnum.LOOM, name: '機織り' },
  { id: CraftStationEnum.ALCHEMY, name: '調合台' },
  { id: CraftStationEnum.KILN, name: '窯' },
];

export function CraftingScreen({
  getRecipesByStation,
  onCraft,
  onClose,
}: CraftingScreenProps) {
  const [selectedStation, setSelectedStation] = useState<CraftStation>(
    CraftStationEnum.SMITHY
  );

  const recipes = getRecipesByStation(selectedStation);

  return (
    <div style={overlayStyle}>
      <div style={panelStyle}>
        <div style={headerStyle}>
          <span>合成</span>
          <button onClick={onClose} style={closeBtnStyle}>
            [ESC]
          </button>
        </div>

        {/* ステーションタブ */}
        <div style={tabBarStyle}>
          {STATIONS.map((st) => (
            <button
              key={st.id}
              onClick={() => setSelectedStation(st.id)}
              style={{
                ...tabStyle,
                ...(selectedStation === st.id ? activeTabStyle : {}),
              }}
            >
              {st.name}
            </button>
          ))}
        </div>

        {/* レシピ一覧 */}
        <div style={recipeListStyle}>
          {recipes.map(({ canCraft, recipe, missingItems }) => (
            <div
              key={recipe.id}
              style={{
                ...recipeRowStyle,
                opacity: canCraft ? 1 : 0.5,
              }}
            >
              <div style={recipeInfoStyle}>
                <div style={recipeNameStyle}>
                  <span
                    style={{
                      ...dotStyle,
                      backgroundColor: getItemColor(recipe.outputId),
                    }}
                  />
                  {recipe.name}
                </div>
                <div style={ingredientListStyle}>
                  {recipe.ingredients.map((ing, i) => {
                    const missing = missingItems.find(
                      (m) => m.itemId === ing.itemId
                    );
                    return (
                      <span
                        key={i}
                        style={{
                          ...ingredientStyle,
                          color: missing ? '#F44336' : '#A5D6A7',
                        }}
                      >
                        {getItemName(ing.itemId)} x{ing.count}
                        {i < recipe.ingredients.length - 1 ? ', ' : ''}
                      </span>
                    );
                  })}
                </div>
              </div>
              <button
                onClick={() => canCraft && onCraft(recipe)}
                disabled={!canCraft}
                style={{
                  ...craftBtnStyle,
                  ...(canCraft ? craftBtnEnabledStyle : {}),
                }}
              >
                作成
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── スタイル ─────────────────────────────────────────

const overlayStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  zIndex: 100,
};

const panelStyle: React.CSSProperties = {
  background: 'linear-gradient(135deg, #1a2030 0%, #2a3040 100%)',
  border: '3px solid #4A6FA5',
  borderRadius: 8,
  padding: 16,
  minWidth: 420,
  maxWidth: '90vw',
  maxHeight: '80vh',
  color: '#E0E8F0',
  fontFamily: 'sans-serif',
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  fontSize: 18,
  fontWeight: 'bold',
  marginBottom: 12,
  borderBottom: '1px solid #4A6FA5',
  paddingBottom: 8,
};

const closeBtnStyle: React.CSSProperties = {
  background: 'none',
  border: '1px solid #4A6FA5',
  color: '#E0E8F0',
  padding: '2px 8px',
  cursor: 'pointer',
  fontSize: 12,
  borderRadius: 4,
};

const tabBarStyle: React.CSSProperties = {
  display: 'flex',
  gap: 4,
  marginBottom: 12,
};

const tabStyle: React.CSSProperties = {
  background: 'rgba(74, 111, 165, 0.2)',
  border: '1px solid #4A6FA5',
  color: '#A0B0C0',
  padding: '4px 10px',
  cursor: 'pointer',
  fontSize: 12,
  borderRadius: 4,
};

const activeTabStyle: React.CSSProperties = {
  background: 'rgba(74, 111, 165, 0.6)',
  color: '#FFFFFF',
  fontWeight: 'bold',
};

const recipeListStyle: React.CSSProperties = {
  maxHeight: 320,
  overflowY: 'auto',
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
};

const recipeRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  backgroundColor: 'rgba(0, 0, 0, 0.3)',
  border: '1px solid #3A4A5A',
  borderRadius: 4,
  padding: '6px 10px',
};

const recipeInfoStyle: React.CSSProperties = {
  flex: 1,
};

const recipeNameStyle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 'bold',
  display: 'flex',
  alignItems: 'center',
  gap: 6,
};

const dotStyle: React.CSSProperties = {
  width: 10,
  height: 10,
  borderRadius: '50%',
  border: '1px solid rgba(255,255,255,0.3)',
  display: 'inline-block',
};

const ingredientListStyle: React.CSSProperties = {
  fontSize: 10,
  marginTop: 2,
};

const ingredientStyle: React.CSSProperties = {};

const craftBtnStyle: React.CSSProperties = {
  background: 'rgba(80, 80, 80, 0.5)',
  border: '1px solid #555',
  color: '#888',
  padding: '4px 12px',
  cursor: 'default',
  fontSize: 12,
  borderRadius: 4,
  marginLeft: 8,
};

const craftBtnEnabledStyle: React.CSSProperties = {
  background: 'rgba(76, 175, 80, 0.4)',
  border: '1px solid #4CAF50',
  color: '#FFFFFF',
  cursor: 'pointer',
};
