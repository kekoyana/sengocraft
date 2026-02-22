// ============================================================
// SengoCraft - 大名・依頼画面
// ============================================================

import type { DaimyoState, Quest, FameState } from '../../game/data/types.ts';
import type { DaimyoDefinition } from '../../game/data/types.ts';
import { getItemName } from '../../game/data/item-registry.ts';
import { getRankDef } from '../../game/systems/fame-system.ts';
import { DAIMYO_LIST } from '../../game/world/japan-template.ts';

interface DaimyoScreenProps {
  daimyoId: string;
  daimyoState: DaimyoState;
  fameState: FameState;
  canCompleteQuest: (quest: Quest) => boolean;
  onCompleteQuest: (questId: string) => void;
  onClose: () => void;
}

export function DaimyoScreen({
  daimyoId,
  daimyoState,
  fameState,
  canCompleteQuest,
  onCompleteQuest,
  onClose,
}: DaimyoScreenProps) {
  const daimyoDef = DAIMYO_LIST.find((d) => d.id === daimyoId);
  if (!daimyoDef) return null;

  const rank = getRankDef(fameState.rankId);

  return (
    <div style={overlayStyle}>
      <div style={panelStyle}>
        {/* ヘッダー: 大名情報 */}
        <div style={headerStyle}>
          <div style={daimyoInfoStyle}>
            <div style={daimyoAvatarStyle(daimyoDef)}>
              <span style={kamonStyle}>家</span>
            </div>
            <div>
              <div style={daimyoNameStyle}>{daimyoDef.name}</div>
              <div style={regionStyle}>{daimyoDef.region}の大名</div>
              <div style={friendshipStyle}>
                友好度: <FriendshipBar value={daimyoState.friendship} />
              </div>
            </div>
          </div>
          <button onClick={onClose} style={closeBtnStyle}>
            [ESC]
          </button>
        </div>

        {/* プレイヤー情報 */}
        <div style={playerInfoStyle}>
          <span style={rankBadgeStyle}>{rank.name}</span>
          <span>名声: {fameState.fame}</span>
          <span>銭: {fameState.money}</span>
        </div>

        {/* 依頼一覧 */}
        <div style={questSectionTitle}>依頼一覧</div>
        <div style={questListStyle}>
          {daimyoState.quests.length === 0 ? (
            <div style={emptyStyle}>依頼はありません</div>
          ) : (
            daimyoState.quests.map((quest) => (
              <QuestCard
                key={quest.id}
                quest={quest}
                canComplete={canCompleteQuest(quest)}
                onComplete={() => onCompleteQuest(quest.id)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ── サブコンポーネント ──────────────────────────────

function FriendshipBar({ value }: { value: number }) {
  return (
    <span style={friendshipBarWrap}>
      <span
        style={{
          ...friendshipBarFill,
          width: `${value}%`,
          backgroundColor:
            value >= 80 ? '#FFD700' : value >= 60 ? '#4CAF50' : '#4A6FA5',
        }}
      />
      <span style={friendshipValueStyle}>{value}</span>
    </span>
  );
}

function QuestCard({
  quest,
  canComplete,
  onComplete,
}: {
  quest: Quest;
  canComplete: boolean;
  onComplete: () => void;
}) {
  const timeLeft = Math.max(0, quest.deadline - quest.elapsed);
  const minutes = Math.floor(timeLeft / 60);
  const seconds = Math.floor(timeLeft % 60);

  return (
    <div style={questCardStyle}>
      <div style={questHeaderRow}>
        <span style={diffBadgeStyle(quest.difficulty)}>
          {quest.difficulty}
        </span>
        <span style={questDescStyle}>{quest.description}</span>
      </div>

      <div style={requirementsStyle}>
        {quest.requirements.map((req, i) => (
          <span key={i} style={reqItemStyle}>
            {getItemName(req.itemId)} x{req.count}
            {i < quest.requirements.length - 1 ? ', ' : ''}
          </span>
        ))}
      </div>

      <div style={questFooterStyle}>
        <span style={rewardStyle}>
          報酬: 名声+{quest.rewardFame} / 銭+{quest.rewardMoney}
        </span>
        <span style={timerStyle}>
          残り {minutes}:{seconds.toString().padStart(2, '0')}
        </span>
      </div>

      <button
        onClick={onComplete}
        disabled={!canComplete}
        style={{
          ...submitBtnStyle,
          ...(canComplete ? submitBtnEnabledStyle : {}),
        }}
      >
        納品する
      </button>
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
  backgroundColor: 'rgba(0, 0, 0, 0.6)',
  zIndex: 100,
};

const panelStyle: React.CSSProperties = {
  background: 'linear-gradient(135deg, #1a1a2e 0%, #2a2a4e 100%)',
  border: '3px solid #DAA520',
  borderRadius: 8,
  padding: 16,
  minWidth: 440,
  maxWidth: '90vw',
  maxHeight: '85vh',
  color: '#E0E8F0',
  fontFamily: 'sans-serif',
  overflowY: 'auto',
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  marginBottom: 12,
  borderBottom: '1px solid #DAA520',
  paddingBottom: 10,
};

const daimyoInfoStyle: React.CSSProperties = {
  display: 'flex',
  gap: 12,
  alignItems: 'center',
};

const daimyoAvatarStyle = (def: DaimyoDefinition): React.CSSProperties => ({
  width: 48,
  height: 48,
  borderRadius: '50%',
  backgroundColor: def.color,
  border: '2px solid #DAA520',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});

const kamonStyle: React.CSSProperties = {
  color: 'rgba(255,255,255,0.6)',
  fontSize: 18,
  fontWeight: 'bold',
};

const daimyoNameStyle: React.CSSProperties = {
  fontSize: 16,
  fontWeight: 'bold',
  color: '#FFD700',
};

const regionStyle: React.CSSProperties = {
  fontSize: 11,
  color: '#A0B0C0',
};

const friendshipStyle: React.CSSProperties = {
  fontSize: 11,
  marginTop: 4,
  display: 'flex',
  alignItems: 'center',
  gap: 6,
};

const friendshipBarWrap: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  width: 80,
  height: 8,
  backgroundColor: 'rgba(0,0,0,0.4)',
  borderRadius: 4,
  position: 'relative',
  overflow: 'hidden',
};

const friendshipBarFill: React.CSSProperties = {
  height: '100%',
  borderRadius: 4,
  transition: 'width 0.3s',
};

const friendshipValueStyle: React.CSSProperties = {
  position: 'absolute',
  right: -20,
  fontSize: 9,
  color: '#CCC',
};

const closeBtnStyle: React.CSSProperties = {
  background: 'none',
  border: '1px solid #DAA520',
  color: '#E0E8F0',
  padding: '2px 8px',
  cursor: 'pointer',
  fontSize: 12,
  borderRadius: 4,
};

const playerInfoStyle: React.CSSProperties = {
  display: 'flex',
  gap: 16,
  fontSize: 11,
  color: '#A0B0C0',
  marginBottom: 10,
  padding: '6px 8px',
  backgroundColor: 'rgba(0,0,0,0.3)',
  borderRadius: 4,
};

const rankBadgeStyle: React.CSSProperties = {
  color: '#FFD700',
  fontWeight: 'bold',
};

const questSectionTitle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 'bold',
  marginBottom: 8,
  color: '#DAA520',
};

const questListStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
};

const emptyStyle: React.CSSProperties = {
  textAlign: 'center',
  color: '#808080',
  fontSize: 12,
  padding: 20,
};

const questCardStyle: React.CSSProperties = {
  backgroundColor: 'rgba(0,0,0,0.35)',
  border: '1px solid #3A4A6A',
  borderRadius: 6,
  padding: 10,
};

const questHeaderRow: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  marginBottom: 6,
};

const DIFF_COLORS: Record<string, string> = {
  E: '#4CAF50',
  D: '#8BC34A',
  C: '#FFC107',
  B: '#FF9800',
  A: '#F44336',
  S: '#E040FB',
};

const diffBadgeStyle = (diff: string): React.CSSProperties => ({
  backgroundColor: DIFF_COLORS[diff] ?? '#888',
  color: '#FFF',
  fontSize: 11,
  fontWeight: 'bold',
  padding: '1px 6px',
  borderRadius: 3,
  minWidth: 18,
  textAlign: 'center',
});

const questDescStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 'bold',
};

const requirementsStyle: React.CSSProperties = {
  fontSize: 10,
  color: '#A5D6A7',
  marginBottom: 6,
};

const reqItemStyle: React.CSSProperties = {};

const questFooterStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  fontSize: 10,
  color: '#A0B0C0',
  marginBottom: 6,
};

const rewardStyle: React.CSSProperties = {
  color: '#FFC107',
};

const timerStyle: React.CSSProperties = {
  color: '#90CAF9',
};

const submitBtnStyle: React.CSSProperties = {
  width: '100%',
  background: 'rgba(80, 80, 80, 0.5)',
  border: '1px solid #555',
  color: '#888',
  padding: '5px 0',
  cursor: 'default',
  fontSize: 12,
  borderRadius: 4,
};

const submitBtnEnabledStyle: React.CSSProperties = {
  background: 'rgba(218, 165, 32, 0.4)',
  border: '1px solid #DAA520',
  color: '#FFFFFF',
  cursor: 'pointer',
};
