// ============================================================
// SengoCraft - セーブ/ロード画面
// ============================================================

import { useState, useEffect } from 'react';
import type { SaveSlotInfo } from '../../game/data/types.ts';
import { getSaveSlots } from '../../game/systems/save-system.ts';
import { getRankDef } from '../../game/systems/fame-system.ts';
import { AUTOSAVE_SLOT } from '../../game/data/constants.ts';

interface SaveLoadScreenProps {
  mode: 'save' | 'load';
  onSave: (slot: number) => void;
  onLoad: (slot: number) => void;
  onClose: () => void;
}

export function SaveLoadScreen({ mode, onSave, onLoad, onClose }: SaveLoadScreenProps) {
  const [slots, setSlots] = useState<SaveSlotInfo[]>([]);
  const [confirmSlot, setConfirmSlot] = useState<number | null>(null);

  useEffect(() => {
    setSlots(getSaveSlots());
  }, []);

  const handleSlotClick = (slot: SaveSlotInfo) => {
    if (mode === 'load' && !slot.exists) return;

    if (mode === 'save' && slot.exists) {
      setConfirmSlot(slot.slot);
    } else if (mode === 'load') {
      setConfirmSlot(slot.slot);
    } else {
      onSave(slot.slot);
    }
  };

  const handleConfirm = () => {
    if (confirmSlot === null) return;
    if (mode === 'save') {
      onSave(confirmSlot);
    } else {
      onLoad(confirmSlot);
    }
    setConfirmSlot(null);
  };

  const title = mode === 'save' ? 'セーブ' : 'ロード';

  return (
    <div style={overlayStyle}>
      <div style={panelStyle}>
        <div style={headerStyle}>{title}</div>

        <div style={slotListStyle}>
          {slots.map((slot) => (
            <SlotCard
              key={slot.slot}
              slot={slot}
              mode={mode}
              onClick={() => handleSlotClick(slot)}
            />
          ))}
        </div>

        {confirmSlot !== null && (
          <div style={confirmOverlayStyle}>
            <div style={confirmBoxStyle}>
              <div style={confirmTextStyle}>
                {mode === 'save'
                  ? `スロット${confirmSlot === AUTOSAVE_SLOT ? ' (自動)' : ` ${confirmSlot + 1}`} に上書きしますか？`
                  : `スロット${confirmSlot === AUTOSAVE_SLOT ? ' (自動)' : ` ${confirmSlot + 1}`} を読み込みますか？`}
              </div>
              <div style={confirmBtnsStyle}>
                <button style={confirmBtnStyle} onClick={handleConfirm}>
                  はい
                </button>
                <button style={cancelBtnStyle} onClick={() => setConfirmSlot(null)}>
                  いいえ
                </button>
              </div>
            </div>
          </div>
        )}

        <button style={closeBtnStyle} onClick={onClose}>
          閉じる
        </button>
      </div>
    </div>
  );
}

function SlotCard({
  slot,
  mode,
  onClick,
}: {
  slot: SaveSlotInfo;
  mode: 'save' | 'load';
  onClick: () => void;
}) {
  const [hover, setHover] = useState(false);
  const disabled = mode === 'load' && !slot.exists;
  const isAuto = slot.slot === AUTOSAVE_SLOT;

  const slotLabel = isAuto ? '自動セーブ' : `スロット ${slot.slot + 1}`;

  return (
    <button
      onClick={disabled ? undefined : onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        ...slotCardStyle,
        ...(hover && !disabled ? slotCardHoverStyle : {}),
        ...(disabled ? slotCardDisabledStyle : {}),
      }}
    >
      <div style={slotLabelStyle}>{slotLabel}</div>
      {slot.exists ? (
        <div style={slotInfoStyle}>
          <div>{formatDate(slot.timestamp!)}</div>
          <div>
            {getRankDef(slot.rankId!).name} / {slot.dayCount}日目 / {formatPlayTime(slot.playTime!)}
          </div>
        </div>
      ) : (
        <div style={emptySlotStyle}>--- 空き ---</div>
      )}
    </button>
  );
}

function formatDate(timestamp: number): string {
  const d = new Date(timestamp);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${y}/${m}/${day} ${h}:${min}`;
}

function formatPlayTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${h}時間${m}分${s}秒`;
}

// ── スタイル ─────────────────────────────────────────

const overlayStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: 'rgba(0, 0, 0, 0.6)',
  zIndex: 100,
};

const panelStyle: React.CSSProperties = {
  background: 'linear-gradient(135deg, #1a1a2e 0%, #2a2a3e 100%)',
  border: '2px solid #4A6FA5',
  borderRadius: 8,
  padding: '20px 28px',
  minWidth: 340,
  maxWidth: 400,
  color: '#E0E8F0',
  fontFamily: 'sans-serif',
  textAlign: 'center',
};

const headerStyle: React.CSSProperties = {
  fontSize: 18,
  fontWeight: 'bold',
  marginBottom: 16,
  borderBottom: '1px solid #4A6FA5',
  paddingBottom: 10,
};

const slotListStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
};

const slotCardStyle: React.CSSProperties = {
  background: 'rgba(74, 111, 165, 0.15)',
  border: '1px solid #4A6FA5',
  borderRadius: 6,
  padding: '12px 16px',
  cursor: 'pointer',
  textAlign: 'left',
  color: '#E0E8F0',
  fontFamily: 'sans-serif',
  transition: 'all 0.15s',
  width: '100%',
};

const slotCardHoverStyle: React.CSSProperties = {
  background: 'rgba(74, 111, 165, 0.35)',
  borderColor: '#6A9FD5',
};

const slotCardDisabledStyle: React.CSSProperties = {
  opacity: 0.4,
  cursor: 'default',
};

const slotLabelStyle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 'bold',
  marginBottom: 4,
  color: '#FFD700',
};

const slotInfoStyle: React.CSSProperties = {
  fontSize: 11,
  color: '#B0C0D0',
  lineHeight: 1.6,
};

const emptySlotStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#606070',
};

const closeBtnStyle: React.CSSProperties = {
  marginTop: 16,
  background: 'rgba(74, 111, 165, 0.2)',
  border: '1px solid #4A6FA5',
  color: '#E0E8F0',
  padding: '8px 24px',
  fontSize: 13,
  cursor: 'pointer',
  borderRadius: 4,
  fontFamily: 'sans-serif',
};

const confirmOverlayStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  zIndex: 110,
};

const confirmBoxStyle: React.CSSProperties = {
  background: '#1a1a2e',
  border: '2px solid #4A6FA5',
  borderRadius: 8,
  padding: '20px 28px',
  textAlign: 'center',
};

const confirmTextStyle: React.CSSProperties = {
  fontSize: 14,
  color: '#E0E8F0',
  marginBottom: 16,
};

const confirmBtnsStyle: React.CSSProperties = {
  display: 'flex',
  gap: 12,
  justifyContent: 'center',
};

const confirmBtnStyle: React.CSSProperties = {
  background: 'rgba(74, 111, 165, 0.3)',
  border: '1px solid #4A6FA5',
  color: '#E0E8F0',
  padding: '8px 20px',
  fontSize: 13,
  cursor: 'pointer',
  borderRadius: 4,
  fontFamily: 'sans-serif',
};

const cancelBtnStyle: React.CSSProperties = {
  background: 'rgba(139, 68, 68, 0.2)',
  border: '1px solid #8B4444',
  color: '#D0A0A0',
  padding: '8px 20px',
  fontSize: 13,
  cursor: 'pointer',
  borderRadius: 4,
  fontFamily: 'sans-serif',
};
