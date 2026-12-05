import { useCallback, useEffect, useState } from 'react';
import { BackHandler, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Fredoka_600SemiBold, Fredoka_700Bold } from '@expo-google-fonts/fredoka';
import { Nunito_600SemiBold, Nunito_800ExtraBold, Nunito_900Black } from '@expo-google-fonts/nunito';

import HomeScreen from './src/screens/HomeScreen';
import ScanScreen from './src/screens/ScanScreen';
import AnalyzingScreen from './src/screens/AnalyzingScreen';
import ResultScreen from './src/screens/ResultScreen';
import HistoryScreen, { formatDate } from './src/screens/HistoryScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import ErrorScreen from './src/screens/ErrorScreen';
import BottomNav from './src/components/BottomNav';
import { SettingsProvider } from './src/services/settings';
import { pickProductPhoto } from './src/services/camera';
import { recognizeProduct } from './src/services/openai';
import { contextDevAvailable, findWebComparison } from './src/services/contextDev';
import { applyPhotoPrice, findMatch, getDemoResult } from './src/utils/match';
import { computeStats, getHistory, incrementScanCount, recordSwitch, resetAll } from './src/services/storage';
import { colors } from './src/theme';

const TABS = ['home', 'scan', 'history', 'settings'];

function AppInner() {
  // Navigation: one active screen + the tab to return to.
  const [screen, setScreen] = useState('home');
  const [tab, setTab] = useState('home');
  const [history, setHistory] = useState([]);
  const [result, setResult] = useState(null);
  const [savedItem, setSavedItem] = useState(null);
  const [photoUri, setPhotoUri] = useState(null);
  const [error, setError] = useState('');
  const [lastSource, setLastSource] = useState('camera');
  const [stage, setStage] = useState('recognize'); // 'recognize' | 'web'

  const refresh = useCallback(async () => setHistory(await getHistory()), []);
  useEffect(() => {
    refresh();
  }, [refresh]);

  const goTab = (t) => {
    setTab(t);
    setScreen(t);
  };

  // Android hardware back: return to the current tab, or Home.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen === 'analyzing') return true;
      if (screen !== 'home') {
        setScreen(TABS.includes(screen) ? 'home' : tab);
        if (TABS.includes(screen)) setTab('home');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [screen, tab]);

  const analyze = async (source) => {
    setLastSource(source);
    try {
      const photo = await pickProductPhoto(source);
      if (!photo) return; // user cancelled → stay where we are
      setPhotoUri(photo.uri);
      setStage('recognize');
      setScreen('analyzing');
      const scanned = await recognizeProduct(photo.base64);
      incrementScanCount();

      // 1) Our verified Target list first.
      const local = applyPhotoPrice(findMatch(scanned), scanned);
      let final = { ...local, scanned, photoUri: photo.uri };

      // 2) Not an exact verified match → try live web prices (Context.dev), keep local as fallback.
      if (local.matchType !== 'exact' && contextDevAvailable()) {
        setStage('web');
        try {
          let web;
          try {
            web = await findWebComparison(scanned);
          } catch (first) {
            if (first?.kind === 'no_key') throw first;
            web = await findWebComparison(scanned); // one retry: web answers vary
          }
          final = { ...web, scanned, photoUri: photo.uri };
        } catch (e) {
          if (local.matchType === 'none') final.webError = e?.message;
        }
      }
      setResult(final);
      setScreen('result');
    } catch (e) {
      setError(e?.message || 'Something went wrong. Please try again.');
      setScreen('error');
    }
  };

  const demo = () => {
    setResult(getDemoResult());
    setScreen('result');
  };

  const handleSwitch = async (r) => {
    setHistory(await recordSwitch(r));
  };

  const openSaved = (item) => {
    setSavedItem(item);
    setScreen('saved');
  };

  const stats = computeStats(history);
  const showNav = TABS.includes(screen);

  let content;
  switch (screen) {
    case 'scan':
      content = <ScanScreen onCapture={() => analyze('camera')} onUpload={() => analyze('library')} onBack={() => goTab('home')} />;
      break;
    case 'analyzing':
      content = <AnalyzingScreen photoUri={photoUri} stage={stage} />;
      break;
    case 'result':
      content = (
        <ResultScreen
          key={`${result?.pair?.id}-${result?.photoUri}`}
          result={result}
          onSwitch={handleSwitch}
          onHome={() => goTab('home')}
          onScanAgain={() => goTab('scan')}
          onBack={() => setScreen(tab)}
        />
      );
      break;
    case 'saved':
      content = (
        <ResultScreen
          key={savedItem.id}
          mode="saved"
          savedDate={formatDate(savedItem.date)}
          result={savedItem.result}
          onHome={() => goTab('home')}
          onScanAgain={() => goTab('scan')}
          onBack={() => setScreen(tab)}
        />
      );
      break;
    case 'error':
      content = <ErrorScreen message={error} onRetry={() => analyze(lastSource)} onDemo={demo} onHome={() => goTab('home')} />;
      break;
    case 'history':
      content = <HistoryScreen history={history} stats={stats} onOpen={openSaved} onScan={() => goTab('scan')} />;
      break;
    case 'settings':
      content = (
        <SettingsScreen
          onReset={async () => {
            await resetAll();
            refresh();
          }}
        />
      );
      break;
    default:
      content = (
        <HomeScreen
          stats={stats}
          history={history}
          onScan={() => goTab('scan')}
          onUpload={() => analyze('library')}
          onDemo={demo}
          onOpenHistoryItem={openSaved}
          onSeeAll={() => goTab('history')}
        />
      );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.vanilla }}>
      {content}
      {showNav && <BottomNav active={screen} onChange={goTab} />}
    </View>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ Fredoka_600SemiBold, Fredoka_700Bold, Nunito_600SemiBold, Nunito_800ExtraBold, Nunito_900Black });

  // Pink splash until fonts are ready (falls back to system font if loading fails).
  if (!fontsLoaded && !fontError) return <View style={{ flex: 1, backgroundColor: colors.pinkMilk }} />;

  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <AppInner />
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
