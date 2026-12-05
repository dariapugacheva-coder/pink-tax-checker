import AsyncStorage from '@react-native-async-storage/async-storage';

const HISTORY_KEY = 'ptc_history_v2';
const SCANS_KEY = 'ptc_scan_count';

export async function getHistory() {
  try {
    const v = await AsyncStorage.getItem(HISTORY_KEY);
    return v ? JSON.parse(v) : [];
  } catch {
    return [];
  }
}

export async function getScanCount() {
  try {
    return parseInt((await AsyncStorage.getItem(SCANS_KEY)) || '0', 10) || 0;
  } catch {
    return 0;
  }
}

export async function incrementScanCount() {
  const n = (await getScanCount()) + 1;
  await AsyncStorage.setItem(SCANS_KEY, String(n)).catch(() => {});
  return n;
}

// Stats are derived from history so they can never drift out of sync.
export function computeStats(history) {
  const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
  const total = history.reduce((s, h) => s + (h.savings || 0), 0);
  const week = history.filter((h) => new Date(h.date).getTime() >= weekAgo).reduce((s, h) => s + (h.savings || 0), 0);
  return {
    total: Math.round(total * 100) / 100,
    week: Math.round(week * 100) / 100,
    switches: history.length,
  };
}

// Save a full result snapshot so History can reopen it later.
export async function recordSwitch(result) {
  const history = await getHistory();
  history.unshift({
    id: `${result.pair.id}_${Date.now()}`,
    date: new Date().toISOString(),
    savings: result.comparison.savings,
    result: {
      pair: result.pair,
      comparison: result.comparison,
      matchType: result.matchType,
      scannedSide: result.scannedSide,
      scanned: result.scanned || null,
      photoUri: result.photoUri || null,
      isDemo: !!result.isDemo,
    },
  });
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 100))).catch(() => {});
  return history;
}

export async function resetAll() {
  await AsyncStorage.multiRemove([HISTORY_KEY, SCANS_KEY, 'ptc_total_savings', 'ptc_history']).catch(() => {});
}
