import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { categoryIcon, fonts } from '../theme';
import { C, CandyTitle, RadialCanvas, Sprinkles, Sticker } from './Candy';

// App canvas: radial pink gradient + sprinkles + 2–3 floating die-cut stickers.
export function Background({ children, decorations = true, stickers = true }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.fill}>
      <StatusBar style="dark" />
      <RadialCanvas />
      {decorations && <Sprinkles />}
      {decorations && stickers && (
        <>
          <Sticker emoji="🍒" size={34} rotate="-12deg" style={{ position: 'absolute', left: -6, top: insets.top + 300 }} />
          <Sticker emoji="💗" size={30} rotate="12deg" style={{ position: 'absolute', right: -4, top: insets.top + 470 }} />
        </>
      )}
      {children}
    </View>
  );
}

export function TopBar({ title, onBack, right }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
      {onBack ? (
        <Pressable onPress={onBack} hitSlop={10} accessibilityLabel="Back">
          <LinearGradient colors={['#FFFFFF', '#FFEBF4']} style={styles.back}>
            <Ionicons name="chevron-back" size={22} color={C.deep} />
          </LinearGradient>
        </Pressable>
      ) : (
        <View style={styles.spacer} />
      )}
      <CandyTitle size={24} style={styles.topTitle}>{title}</CandyTitle>
      <View style={styles.spacer}>{right}</View>
    </View>
  );
}

export function SectionTitle({ children, style }) {
  return <CandyTitle size={22} color={C.magentaText} style={[{ marginBottom: 10 }, style]}>{children}</CandyTitle>;
}

// Product category icon on a soft glossy candy tile.
export function CategoryBadge({ category, size = 44, inverted }) {
  return (
    <LinearGradient
      colors={inverted ? ['rgba(255,255,255,0.45)', 'rgba(255,255,255,0.2)'] : ['#FFE6F2', '#FFC9E3']}
      style={[styles.catBadge, { width: size, height: size, borderRadius: size / 2.4 }]}
    >
      <View style={[styles.catGloss, { borderRadius: size }]} />
      <MaterialCommunityIcons name={categoryIcon[category] || categoryIcon.other} size={size * 0.55} color={inverted ? '#FFFFFF' : C.hot} />
    </LinearGradient>
  );
}

// Comparison status as a glossy pill (strong) or white pill (neutral).
export function StatusPill({ label, tone = 'pink' }) {
  if (tone === 'strong') {
    return (
      <LinearGradient colors={['#FFBAFF', '#FF52A8', '#FF1689']} locations={[0, 0.35, 1]} style={[styles.pill, styles.pillShadow, { borderWidth: 1.5, borderColor: '#FFBAFF' }]}>
        <View style={styles.pillGloss} />
        <Text style={[styles.pillText, { color: '#FFFFFF' }]}>{label}</Text>
      </LinearGradient>
    );
  }
  return (
    <LinearGradient colors={['#FFFFFF', '#FFEBF4']} style={[styles.pill, styles.pillShadow, { borderWidth: 2, borderColor: '#FFFFFF' }]}>
      <Text style={[styles.pillText, { color: C.magentaText }]}>{label}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 6 },
  back: {
    width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FFFFFF',
    shadowColor: '#FF65B5', shadowOpacity: 0.3, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
  spacer: { width: 42, alignItems: 'flex-end' },
  topTitle: { flex: 1, textAlign: 'center' },
  catBadge: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 1.5, borderColor: '#FFFFFF' },
  catGloss: { position: 'absolute', top: 2, left: '18%', right: '18%', height: '30%', backgroundColor: 'rgba(255,255,255,0.6)' },
  pill: { alignSelf: 'center', paddingHorizontal: 16, paddingVertical: 7, borderRadius: 999, overflow: 'hidden' },
  pillShadow: { shadowColor: '#FF1689', shadowOpacity: 0.25, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  pillGloss: { position: 'absolute', top: 2, left: 10, right: 10, height: '42%', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.45)' },
  pillText: { fontFamily: fonts.display, fontSize: 14, letterSpacing: 1 },
});
