import { useState, useCallback } from 'react';
import { TitleScreen } from './ui/screens/TitleScreen.tsx';
import { GameScreen } from './ui/screens/GameScreen.tsx';
import { EndingScreen } from './ui/screens/EndingScreen.tsx';
import type { SaveData } from './game/data/types.ts';

type AppScreen = 'title' | 'game' | 'ending';

interface EndingData {
  playTime: number;
  dayCount: number;
  fame: number;
  money: number;
  rankName: string;
}

function App() {
  const [screen, setScreen] = useState<AppScreen>('title');
  const [endingData, setEndingData] = useState<EndingData | null>(null);
  const [loadData, setLoadData] = useState<SaveData | undefined>(undefined);

  const handleStartGame = useCallback(() => {
    setLoadData(undefined);
    setScreen('game');
  }, []);

  const handleContinueGame = useCallback((data: SaveData) => {
    setLoadData(data);
    setScreen('game');
  }, []);

  const handleEnding = useCallback((data: EndingData) => {
    setEndingData(data);
    setScreen('ending');
  }, []);

  const handleReturnToTitle = useCallback(() => {
    setLoadData(undefined);
    setScreen('title');
  }, []);

  if (screen === 'title') {
    return (
      <TitleScreen
        onStartGame={handleStartGame}
        onContinueGame={handleContinueGame}
      />
    );
  }

  if (screen === 'ending' && endingData) {
    return (
      <EndingScreen
        {...endingData}
        onReturnToTitle={handleReturnToTitle}
      />
    );
  }

  return (
    <GameScreen
      onReturnToTitle={handleReturnToTitle}
      onEnding={handleEnding}
      initialLoadData={loadData}
    />
  );
}

export default App;
