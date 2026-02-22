// ============================================================
// SengoCraft - タイトル画面
// ============================================================

import { useState, useEffect, memo } from 'react';
import type { SaveData } from '../../game/data/types.ts';
import { getSaveSlots, loadGame } from '../../game/systems/save-system.ts';

interface TitleScreenProps {
  onStartGame: () => void;
  onContinueGame?: (data: SaveData) => void;
}

export const TitleScreen = memo(function TitleScreen({ onStartGame, onContinueGame }: TitleScreenProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [latestSaveSlot, setLatestSaveSlot] = useState<number | null>(null);

  useEffect(() => {
    const slots = getSaveSlots();
    const existingSlots = slots.filter((s) => s.exists && s.timestamp);
    if (existingSlots.length > 0) {
      existingSlots.sort((a, b) => (b.timestamp ?? 0) - (a.timestamp ?? 0));
      setLatestSaveSlot(existingSlots[0].slot);
    }
  }, []);

  const handleContinue = () => {
    if (latestSaveSlot === null) return;
    const data = loadGame(latestSaveSlot);
    if (data && onContinueGame) {
      onContinueGame(data);
    }
  };

  return (
    <div style={containerStyle}>
      {/* 背景装飾 */}
      <div style={bgOverlayStyle} />

      {/* 上部装飾線 */}
      <div style={topBorderStyle} />

      {/* メインコンテンツ */}
      <div style={contentStyle}>
        {/* 家紋風装飾 */}
        <div style={kamonStyle}>商</div>

        {/* タイトル */}
        <h1 style={titleStyle}>戦国クラフト</h1>
        <div style={subtitleStyle}>SengoCraft</div>
        <div style={taglineStyle}>
          ─── 御用聞きの商人として、大商人を目指せ ───
        </div>

        {/* メニュー */}
        <div style={menuStyle}>
          <button
            onClick={onStartGame}
            onMouseEnter={() => setHovered('start')}
            onMouseLeave={() => setHovered(null)}
            style={{
              ...menuBtnStyle,
              ...(hovered === 'start' ? menuBtnHoverStyle : {}),
            }}
          >
            新しい旅を始める
          </button>

          {latestSaveSlot !== null && onContinueGame && (
            <button
              onClick={handleContinue}
              onMouseEnter={() => setHovered('continue')}
              onMouseLeave={() => setHovered(null)}
              style={{
                ...menuBtnStyle,
                ...(hovered === 'continue' ? menuBtnHoverStyle : {}),
              }}
            >
              続きから
            </button>
          )}
        </div>

        {/* バージョン */}
        <div style={versionStyle}>v0.9.0 - Phase 9</div>
      </div>

      {/* 下部装飾線 */}
      <div style={bottomBorderStyle} />
    </div>
  );
});

// ── スタイル ─────────────────────────────────────────

const containerStyle: React.CSSProperties = {
  width: '100vw',
  height: '100vh',
  background: 'linear-gradient(180deg, #0a0a1a 0%, #1a1a2e 30%, #2a1a15 70%, #1a0a0a 100%)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  fontFamily: 'serif',
  color: '#E0D8C8',
  position: 'relative',
  overflow: 'hidden',
};

const bgOverlayStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  backgroundImage:
    'radial-gradient(circle at 30% 40%, rgba(218,165,32,0.06) 0%, transparent 50%), ' +
    'radial-gradient(circle at 70% 60%, rgba(139,0,0,0.06) 0%, transparent 50%)',
  pointerEvents: 'none',
};

const topBorderStyle: React.CSSProperties = {
  position: 'absolute',
  top: 20,
  left: '10%',
  right: '10%',
  height: 2,
  background: 'linear-gradient(90deg, transparent, #DAA520 30%, #DAA520 70%, transparent)',
};

const bottomBorderStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 20,
  left: '10%',
  right: '10%',
  height: 2,
  background: 'linear-gradient(90deg, transparent, #DAA520 30%, #DAA520 70%, transparent)',
};

const contentStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 8,
  zIndex: 1,
};

const kamonStyle: React.CSSProperties = {
  width: 64,
  height: 64,
  borderRadius: '50%',
  border: '2px solid #DAA520',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 28,
  color: '#DAA520',
  backgroundColor: 'rgba(218,165,32,0.08)',
  marginBottom: 8,
};

const titleStyle: React.CSSProperties = {
  fontSize: 48,
  fontWeight: 'bold',
  letterSpacing: 12,
  color: '#FFD700',
  textShadow: '0 2px 8px rgba(218,165,32,0.4), 0 0 30px rgba(218,165,32,0.15)',
  margin: 0,
};

const subtitleStyle: React.CSSProperties = {
  fontSize: 16,
  letterSpacing: 8,
  color: '#A09880',
  fontFamily: 'monospace',
  marginTop: -4,
};

const taglineStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#8A7A6A',
  marginTop: 8,
  marginBottom: 32,
};

const menuStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
  alignItems: 'center',
};

const menuBtnStyle: React.CSSProperties = {
  background: 'rgba(218,165,32,0.1)',
  border: '1px solid #DAA520',
  color: '#E0D8C8',
  padding: '12px 48px',
  fontSize: 16,
  fontFamily: 'serif',
  letterSpacing: 4,
  cursor: 'pointer',
  borderRadius: 4,
  transition: 'all 0.2s',
  minWidth: 240,
};

const menuBtnHoverStyle: React.CSSProperties = {
  background: 'rgba(218,165,32,0.25)',
  color: '#FFD700',
  boxShadow: '0 0 15px rgba(218,165,32,0.2)',
};

const versionStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 32,
  fontSize: 11,
  color: '#504840',
  fontFamily: 'monospace',
};
