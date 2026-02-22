// ============================================================
// SengoCraft - メニュー画面 (ポーズメニュー)
// ============================================================

import { useState, memo } from 'react';

interface MenuScreenProps {
  onResume: () => void;
  onSave: () => void;
  onLoad: () => void;
  onReturnToTitle: () => void;
}

export const MenuScreen = memo(function MenuScreen({ onResume, onSave, onLoad, onReturnToTitle }: MenuScreenProps) {
  const [confirmQuit, setConfirmQuit] = useState(false);

  return (
    <div style={overlayStyle}>
      <div style={panelStyle}>
        <div style={headerStyle}>メニュー</div>

        {!confirmQuit ? (
          <div style={menuListStyle}>
            <MenuButton label="ゲームに戻る" onClick={onResume} />
            <MenuButton label="セーブ" onClick={onSave} />
            <MenuButton label="ロード" onClick={onLoad} />
            <MenuButton
              label="タイトルに戻る"
              onClick={() => setConfirmQuit(true)}
              variant="danger"
            />
          </div>
        ) : (
          <div style={confirmStyle}>
            <div style={confirmTextStyle}>
              タイトルに戻りますか？
              <br />
              未セーブの進行は失われます。
            </div>
            <div style={confirmBtnsStyle}>
              <MenuButton label="はい" onClick={onReturnToTitle} variant="danger" />
              <MenuButton label="いいえ" onClick={() => setConfirmQuit(false)} />
            </div>
          </div>
        )}

        <div style={hintStyle}>[ESC] で閉じる</div>
      </div>
    </div>
  );
});

function MenuButton({
  label,
  onClick,
  variant,
}: {
  label: string;
  onClick: () => void;
  variant?: 'danger';
}) {
  const [hover, setHover] = useState(false);

  const baseStyle: React.CSSProperties = {
    ...btnStyle,
    ...(variant === 'danger' ? btnDangerStyle : {}),
    ...(hover ? (variant === 'danger' ? btnDangerHoverStyle : btnHoverStyle) : {}),
  };

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={baseStyle}
    >
      {label}
    </button>
  );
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
  padding: '20px 32px',
  minWidth: 280,
  color: '#E0E8F0',
  fontFamily: 'sans-serif',
  textAlign: 'center',
};

const headerStyle: React.CSSProperties = {
  fontSize: 18,
  fontWeight: 'bold',
  marginBottom: 20,
  borderBottom: '1px solid #4A6FA5',
  paddingBottom: 10,
};

const menuListStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
};

const btnStyle: React.CSSProperties = {
  background: 'rgba(74, 111, 165, 0.2)',
  border: '1px solid #4A6FA5',
  color: '#E0E8F0',
  padding: '10px 24px',
  fontSize: 14,
  cursor: 'pointer',
  borderRadius: 4,
  transition: 'all 0.15s',
  fontFamily: 'sans-serif',
};

const btnHoverStyle: React.CSSProperties = {
  background: 'rgba(74, 111, 165, 0.4)',
  color: '#FFFFFF',
};

const btnDangerStyle: React.CSSProperties = {
  borderColor: '#8B4444',
  background: 'rgba(139, 68, 68, 0.15)',
  color: '#D0A0A0',
};

const btnDangerHoverStyle: React.CSSProperties = {
  background: 'rgba(139, 68, 68, 0.35)',
  color: '#FFCCCC',
};

const confirmStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
};

const confirmTextStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#C0B0A0',
  lineHeight: 1.6,
};

const confirmBtnsStyle: React.CSSProperties = {
  display: 'flex',
  gap: 10,
  justifyContent: 'center',
};

const hintStyle: React.CSSProperties = {
  marginTop: 16,
  fontSize: 10,
  color: '#606070',
};
