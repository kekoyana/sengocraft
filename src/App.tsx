import { useState } from 'react';
import { TitleScreen } from './ui/screens/TitleScreen.tsx';
import { GameScreen } from './ui/screens/GameScreen.tsx';

type AppScreen = 'title' | 'game';

function App() {
  const [screen, setScreen] = useState<AppScreen>('title');

  if (screen === 'title') {
    return <TitleScreen onStartGame={() => setScreen('game')} />;
  }

  return <GameScreen onReturnToTitle={() => setScreen('title')} />;
}

export default App;
