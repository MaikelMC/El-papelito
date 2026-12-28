import { FinalScreen } from './screens/FinalScreen';
import { GameScreen } from './screens/GameScreen';
import { HomeScreen } from './screens/HomeScreen';
import { MimeScreen } from './screens/MimeScreen';
import { OrderScreen } from './screens/OrderScreen';
import { PlayersScreen } from './screens/PlayersScreen';
import { RouletteScreen } from './screens/RouletteScreen';
import { UnlockScreen } from './screens/UnlockScreen';
import { VoteScreen } from './screens/VoteScreen';
import { WordsScreen } from './screens/WordsScreen';
import { useGame } from './store/gameStore';
import type { Screen as ScreenName } from './store/gameStore';

const SCREENS: Record<Exclude<ScreenName, 'game'>, () => JSX.Element> = {
  home: HomeScreen,
  players: PlayersScreen,
  roulette: RouletteScreen,
  order: OrderScreen,
  words: WordsScreen,
  unlock: UnlockScreen,
  mime: MimeScreen,
  vote: VoteScreen,
  final: FinalScreen,
};

export default function App() {
  const screen = useGame((s) => s.screen);

  if (screen === 'game') return <GameScreen />;

  const Current = SCREENS[screen];
  return (
    <div key={screen} className="min-h-[100dvh] animate-screenIn">
      <Current />
    </div>
  );
}
