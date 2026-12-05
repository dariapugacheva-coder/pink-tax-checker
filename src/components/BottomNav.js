import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, NAV_HEIGHT } from '../theme';
import { C, GlossCircle } from './Candy';
import { tap } from '../services/feedback';

const TABS = [
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'scan', label: 'Scan', icon: 'scan' },
  { key: 'history', label: 'History', icon: 'heart' },
  { key: 'settings', label: 'Settings', icon: 'settings' },
];

// Floating white pill dock; active tab = glossy 3D pink circle.
export default function BottomNav({ active, onChange }) {
  const insets = useSafeAreaInsets();
  return (
    <>
    <LinearGradient
      pointerEvents="none"
      colors={['rgba(255,196,223,0)', 'rgba(255,196,223,0.92)', '#FFC4DF']}
      locations={[0, 0.45, 1]}
      style={[styles.fade, { height: NAV_HEIGHT + Math.max(insets.bottom, 12) + 56 }]}
    />
    <View style={[styles.dock, { bottom: Math.max(insets.bottom, 12) }]}>
      {TABS.map((t) => {
        const on = active === t.key;
        return (
          <Pressable
            key={t.key}
            style={styles.tab}
            onPress={() => {
              tap();
              onChange(t.key);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={t.label}
          >
            {on ? (
              <View style={styles.aura}>
              <GlossCircle size={40} style={styles.activeShadow}>
                <Ionicons name={t.icon} size={20} color="#FFFFFF" />
              </GlossCircle>
              </View>
            ) : (
              <View style={styles.iconOff}>
                <Ionicons name={`${t.icon}-outline`} size={23} color={C.bubble} />
              </View>
            )}
            <Text style={[styles.label, on && styles.labelOn]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
    </>
  );
}

// Space a screen must leave at the bottom so the dock never covers content.
export function useNavSpace() {
  const insets = useSafeAreaInsets();
  return Math.max(110, NAV_HEIGHT + Math.max(insets.bottom, 12) + 46);
}

const styles = StyleSheet.create({
  dock: {
    position: 'absolute', left: 12, right: 12, flexDirection: 'row', paddingVertical: 8,
    borderRadius: 32, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#FFF0FF',
    shadowColor: '#FF1689', shadowOpacity: 0.18, shadowRadius: 15, shadowOffset: { width: 0, height: 10 }, elevation: 14,
  },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  aura: { borderRadius: 26, padding: 3, backgroundColor: 'rgba(255,186,255,0.55)', shadowColor: '#FFBAFF', shadowOpacity: 0.9, shadowRadius: 10, shadowOffset: { width: 0, height: 0 } },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', height: NAV_HEIGHT },
  activeShadow: { shadowColor: '#FF1689', shadowOpacity: 0.4, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } },
  iconOff: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: fonts.bodyBold, fontSize: 12, color: C.bubble, marginTop: 2 },
  labelOn: { fontFamily: fonts.black, color: C.deep },
});
