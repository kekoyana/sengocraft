// ============================================================
// SengoCraft - インベントリ画面
// ============================================================

import type { InventoryState } from '../../game/data/types.ts';
import { getItemName, getItemColor } from '../../game/data/item-registry.ts';

interface InventoryScreenProps {
  inventory: InventoryState;
  onClose: () => void;
}

const COLS = 6;

export function InventoryScreen({ inventory, onClose }: InventoryScreenProps) {
  const rows = Math.ceil(inventory.maxSlots / COLS);

  return (
    <div style={overlayStyle}>
      <div style={panelStyle}>
        <div style={headerStyle}>
          <span>持ち物</span>
          <button onClick={onClose} style={closeBtnStyle}>
            [ESC]
          </button>
        </div>

        <div style={gridStyle}>
          {Array.from({ length: rows * COLS }, (_, i) => {
            const slot = i < inventory.slots.length ? inventory.slots[i] : null;
            return (
              <div key={i} style={slotStyle}>
                {slot ? (
                  <>
                    <div
                      style={{
                        ...slotIconStyle,
                        backgroundColor: getItemColor(slot.itemId),
                      }}
                    />
                    <div style={slotNameStyle}>
                      {getItemName(slot.itemId)}
                    </div>
                    <div style={slotCountStyle}>x{slot.count}</div>
                  </>
                ) : (
                  <div style={emptySlotStyle} />
                )}
              </div>
            );
          })}
        </div>

        <div style={footerStyle}>
          {inventory.slots.filter((s) => s !== null).length}/{inventory.maxSlots} スロット使用中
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
  background: 'linear-gradient(135deg, #2c1810 0%, #3d2415 100%)',
  border: '3px solid #8B6914',
  borderRadius: 8,
  padding: 16,
  minWidth: 380,
  maxWidth: '90vw',
  color: '#F5DEB3',
  fontFamily: 'sans-serif',
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  fontSize: 18,
  fontWeight: 'bold',
  marginBottom: 12,
  borderBottom: '1px solid #8B6914',
  paddingBottom: 8,
};

const closeBtnStyle: React.CSSProperties = {
  background: 'none',
  border: '1px solid #8B6914',
  color: '#F5DEB3',
  padding: '2px 8px',
  cursor: 'pointer',
  fontSize: 12,
  borderRadius: 4,
};

const gridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: `repeat(${COLS}, 1fr)`,
  gap: 4,
};

const slotStyle: React.CSSProperties = {
  width: 56,
  height: 56,
  border: '1px solid #5C4033',
  borderRadius: 4,
  backgroundColor: 'rgba(0, 0, 0, 0.3)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  position: 'relative',
  padding: 2,
};

const slotIconStyle: React.CSSProperties = {
  width: 16,
  height: 16,
  borderRadius: '50%',
  border: '1px solid rgba(255,255,255,0.3)',
};

const slotNameStyle: React.CSSProperties = {
  fontSize: 8,
  textAlign: 'center',
  lineHeight: 1.1,
  marginTop: 2,
  overflow: 'hidden',
  width: '100%',
};

const slotCountStyle: React.CSSProperties = {
  fontSize: 9,
  color: '#FFD700',
  position: 'absolute',
  bottom: 1,
  right: 3,
};

const emptySlotStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
};

const footerStyle: React.CSSProperties = {
  marginTop: 8,
  fontSize: 11,
  textAlign: 'center',
  color: '#B8A070',
};
