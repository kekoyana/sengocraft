// ============================================================
// SengoCraft - エンディング画面
// ============================================================

import { useState, memo } from 'react';

interface EndingScreenProps {
  playTime: number;
  dayCount: number;
  fame: number;
  money: number;
  rankName: string;
  onReturnToTitle: () => void;
}

function formatPlayTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) {
    return `${h}時間${m}分${s}秒`;
  }
  return `${m}分${s}秒`;
}

export const EndingScreen = memo(function EndingScreen({
  playTime,
  dayCount,
  fame,
  money,
  rankName,
  onReturnToTitle,
}: EndingScreenProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <div style={containerStyle}>
      <div style={bgOverlayStyle} />
      <div style={topBorderStyle} />

      <div style={contentStyle}>
        <div style={kamonStyle}>商</div>

        <h1 style={titleStyle}>天下の大商人</h1>
        <div style={subtitleStyle}>
          ─── 御用聞きから始まりし旅路、ここに極まる ───
        </div>

        <div style={rankBadgeStyle}>{rankName}</div>

        <div style={statsContainerStyle}>
          <StatRow label="プレイ時間" value={formatPlayTime(playTime)} />
          <StatRow label="経過日数" value={`${dayCount} 日`} />
          <StatRow label="最終名声" value={`${fame}`} />
          <StatRow label="所持金" value={`${money} 銭`} />
        </div>

        <div style={messageStyle}>
          戦国の世を駆け抜け、数々の大名に仕えし御用聞き。
          <br />
          その名は天下に轟き、大商人の称号を得た。
        </div>

        <button
          onClick={onReturnToTitle}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          style={{
            ...btnStyle,
            ...(hovered ? btnHoverStyle : {}),
          }}
        >
          タイトルに戻る
        </button>
      </div>

      <div style={bottomBorderStyle} />
    </div>
  );
});

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={statRowStyle}>
      <span style={statLabelStyle}>{label}</span>
      <span style={statValueStyle}>{value}</span>
    </div>
  );
}

// ── スタイル ─────────────────────────────────────────

const containerStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  background: 'linear-gradient(180deg, #0a0a1a 0%, #1a1020 30%, #2a1510 70%, #1a0a0a 100%)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  fontFamily: 'serif',
  color: '#E0D8C8',
  overflow: 'hidden',
  zIndex: 200,
};

const bgOverlayStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  backgroundImage:
    'radial-gradient(circle at 50% 30%, rgba(255,215,0,0.08) 0%, transparent 50%), ' +
    'radial-gradient(circle at 50% 70%, rgba(139,0,0,0.06) 0%, transparent 50%)',
  pointerEvents: 'none',
};

const topBorderStyle: React.CSSProperties = {
  position: 'absolute',
  top: 20,
  left: '10%',
  right: '10%',
  height: 2,
  background: 'linear-gradient(90deg, transparent, #FFD700 30%, #FFD700 70%, transparent)',
};

const bottomBorderStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 20,
  left: '10%',
  right: '10%',
  height: 2,
  background: 'linear-gradient(90deg, transparent, #FFD700 30%, #FFD700 70%, transparent)',
};

const contentStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 12,
  zIndex: 1,
};

const kamonStyle: React.CSSProperties = {
  width: 72,
  height: 72,
  borderRadius: '50%',
  border: '3px solid #FFD700',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 32,
  color: '#FFD700',
  backgroundColor: 'rgba(255,215,0,0.1)',
  marginBottom: 4,
  boxShadow: '0 0 20px rgba(255,215,0,0.2)',
};

const titleStyle: React.CSSProperties = {
  fontSize: 42,
  fontWeight: 'bold',
  letterSpacing: 10,
  color: '#FFD700',
  textShadow: '0 2px 12px rgba(255,215,0,0.5), 0 0 40px rgba(255,215,0,0.2)',
  margin: 0,
};

const subtitleStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#A09880',
  marginBottom: 8,
};

const rankBadgeStyle: React.CSSProperties = {
  background: 'rgba(255,215,0,0.15)',
  border: '1px solid #FFD700',
  borderRadius: 4,
  padding: '6px 24px',
  fontSize: 18,
  color: '#FFD700',
  letterSpacing: 6,
};

const statsContainerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  background: 'rgba(0,0,0,0.3)',
  borderRadius: 6,
  padding: '16px 32px',
  minWidth: 280,
  marginTop: 8,
};

const statRowStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: 32,
};

const statLabelStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#A09880',
};

const statValueStyle: React.CSSProperties = {
  fontSize: 14,
  color: '#E0D8C8',
  fontFamily: 'monospace',
};

const messageStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#8A7A6A',
  textAlign: 'center',
  lineHeight: 1.8,
  marginTop: 12,
  marginBottom: 8,
};

const btnStyle: React.CSSProperties = {
  background: 'rgba(255,215,0,0.1)',
  border: '1px solid #FFD700',
  color: '#E0D8C8',
  padding: '12px 48px',
  fontSize: 16,
  fontFamily: 'serif',
  letterSpacing: 4,
  cursor: 'pointer',
  borderRadius: 4,
  transition: 'all 0.2s',
  marginTop: 8,
};

const btnHoverStyle: React.CSSProperties = {
  background: 'rgba(255,215,0,0.25)',
  color: '#FFD700',
  boxShadow: '0 0 15px rgba(255,215,0,0.2)',
};
