import { useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Background, CategoryBadge } from '../components/Layout';
import { C, CandyCard, CandyTitle, CottonCloud, Frost, GlossPill, IcingDrips, Ribbon, Sticker, WhitePill } from '../components/Candy';
import Pinky from '../components/Pinky';
import CountUp from '../components/CountUp';
import CandyButton from '../components/CandyButton';
import { useNavSpace } from '../components/BottomNav';
import { fonts } from '../theme';

export default function HomeScreen({ stats, history, onScan, onUpload, onDemo, onOpenHistoryItem, onSeeAll }) {
  const insets = useSafeAreaInsets();
  const navSpace = useNavSpace();
  const pinky = useRef(null);
  const avg = stats.switches ? stats.total / stats.switches : 0;

  return (
    <Background stickers={false}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: navSpace }}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Brand header */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <CandyTitle size={32}>Pink Tax Checker</CandyTitle>
            <Ribbon label="KEEP THE PINK • LOSE THE TAX" style={{ marginTop: 4 }} />
          </View>
          <Sticker emoji="🍓" size={46} rotate="14deg" />
        </View>

        {/* 2. Pinky hero */}
        <View style={styles.hero}>
          <CottonCloud width={290} style={styles.cloud} />
          <Sticker emoji="🍒" size={40} rotate="-14deg" style={styles.stL} />
          <Sticker emoji="💖" size={34} rotate="10deg" style={styles.stR} />
          <Text style={[styles.spark, { left: 70, top: 46, fontSize: 20 }]}>✦</Text>
          <Text style={[styles.spark, { right: 72, top: 120, fontSize: 16, color: '#FFBAFF' }]}>✦</Text>
          <Pressable onPress={() => pinky.current?.jump()} accessibilityLabel="Pinky the piggy bank" style={styles.pinkyWrap}>
            <Pinky ref={pinky} size={156} />
          </Pressable>
          <View style={styles.bubble}>
            <Text style={styles.bubbleText}>{stats.total > 0 ? 'Yay! More money for us 💗' : "Hi, I'm Pinky! Let's catch some pink tax 💗"}</Text>
            <View style={styles.bubbleTail} />
          </View>
        </View>

        {/* 3. Lifetime savings card with melting icing */}
        <View style={styles.savingsWrap}>
          <View style={styles.savingsShadow}>
            <LinearGradient colors={['#FFBAFF', '#FF3DAB', '#E60073']} locations={[0, 0.48, 1]} style={styles.savings}>
              <LinearGradient colors={['rgba(255,255,255,0.8)', 'rgba(255,255,255,0)']} style={styles.innerRim} pointerEvents="none" />
              <LinearGradient colors={['rgba(255,255,255,0.55)', 'rgba(255,255,255,0.02)']} style={styles.arc} pointerEvents="none" />
              <View style={[styles.dot, { top: 18, left: 24, width: 8, height: 8 }]} />
              <View style={[styles.dot, { top: 30, left: 36, width: 4, height: 4 }]} />
              <View style={[styles.dot, { top: 22, right: 30, width: 6, height: 6 }]} />
              <Text style={styles.savingsLabel}>LIFETIME SAVINGS</Text>
              <CountUp value={stats.total} style={styles.savingsValue} />
              <View style={styles.statsRow}>
                <Stat label="this week" value={`$${stats.week.toFixed(2)}`} />
                <Stat label="switches" value={String(stats.switches)} />
                <Stat label="avg saved" value={`$${avg.toFixed(2)}`} />
              </View>
            </LinearGradient>
          </View>
          <IcingDrips color="#E60073" height={48} />
        </View>

        {/* 4. Actions */}
        <CandyButton size="xl" icon="camera" title="SCAN A PRODUCT" subtitle="Find the pink tax in seconds ✨" onPress={onScan} style={{ marginTop: 56 }} />
        <View style={styles.grid}>
          <CandyButton variant="bubblegum" icon="sparkles" title="TRY DEMO" onPress={onDemo} style={styles.half} />
          <CandyButton variant="cotton" icon="images" title="UPLOAD" onPress={onUpload} style={styles.half} />
        </View>

        {/* 5. Recent victories */}
        <View style={styles.sectionHeader}>
          <CandyTitle size={24} color={C.magentaText}>Recent victories</CandyTitle>
          {history.length > 0 && (
            <Pressable onPress={onSeeAll} hitSlop={8} accessibilityLabel="See all victories">
              <WhitePill label="SEE ALL" />
            </Pressable>
          )}
        </View>

        {history.length === 0 ? (
          <CandyCard>
            <View style={styles.emptyRow}>
              <Sticker emoji="🎀" size={50} rotate="-8deg" />
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={styles.emptyTitle}>No victories yet</Text>
                <Text style={styles.emptyText}>Switch to a cheaper twin and it lands here.</Text>
              </View>
            </View>
          </CandyCard>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingRight: 12, paddingVertical: 8 }}>
            {history.slice(0, 8).map((h) => (
              <Pressable key={h.id} onPress={() => onOpenHistoryItem(h)}>
                <CandyCard style={{ width: 150 }} padding={14}>
                  <CategoryBadge category={h.result.pair.category} size={46} />
                  <Text style={styles.recentName} numberOfLines={2}>{h.result.pair.pink.brand} {h.result.pair.pink.name}</Text>
                  <GlossPill label={`+$${h.savings.toFixed(2)}`} style={{ marginTop: 8 }} size={16} />
                </CandyCard>
              </Pressable>
            ))}
          </ScrollView>
        )}
      </ScrollView>
    </Background>
  );
}

function Stat({ label, value }) {
  return (
    <Frost style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Frost>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center' },

  hero: { alignItems: 'center', marginTop: 8, height: 236, justifyContent: 'flex-end' },
  cloud: { position: 'absolute', bottom: 14 },
  pinkyWrap: { marginBottom: 22 },
  stL: { position: 'absolute', left: 4, top: 96 },
  stR: { position: 'absolute', right: 10, top: 66 },
  spark: { position: 'absolute', color: '#FFFFFF' },
  bubble: {
    position: 'absolute', top: 6, right: 6, maxWidth: 176, backgroundColor: '#FFFFFF', borderRadius: 20,
    paddingHorizontal: 13, paddingVertical: 9,
    shadowColor: '#FF1689', shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4,
  },
  bubbleText: { fontFamily: fonts.bodyBold, fontSize: 14, color: C.magentaText },
  bubbleTail: { position: 'absolute', bottom: -6, left: 30, width: 14, height: 14, backgroundColor: '#FFFFFF', transform: [{ rotate: '45deg' }] },

  savingsWrap: { marginTop: 2 },
  savingsShadow: { borderRadius: 32, shadowColor: '#FF1689', shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 16 }, elevation: 10 },
  savings: { borderRadius: 32, paddingTop: 18, paddingBottom: 16, paddingHorizontal: 16, alignItems: 'center', overflow: 'hidden' },
  innerRim: { position: 'absolute', top: 0, left: 0, right: 0, height: 14 },
  arc: { position: 'absolute', top: 6, left: 22, right: 22, height: 46, borderRadius: 999 },
  dot: { position: 'absolute', borderRadius: 8, backgroundColor: '#FFFFFF', opacity: 0.9 },
  savingsLabel: { fontFamily: fonts.black, fontSize: 13, color: '#FFFFFF', letterSpacing: 2.2 },
  savingsValue: {
    fontFamily: fonts.display, fontSize: 58, color: '#FFFFFF', marginTop: -2,
    textShadowColor: 'rgba(160,0,75,0.4)', textShadowOffset: { width: 0, height: 3 }, textShadowRadius: 0,
  },
  statsRow: { flexDirection: 'row', gap: 8, marginTop: 4, alignSelf: 'stretch' },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 8 },
  statValue: { fontFamily: fonts.display, fontSize: 18, color: '#FFFFFF' },
  statLabel: { fontFamily: fonts.bodyBold, fontSize: 12.5, color: '#FFFFFF' },

  grid: { flexDirection: 'row', gap: 12, marginTop: 14 },
  half: { flex: 1 },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 28, marginBottom: 8 },
  emptyRow: { flexDirection: 'row', alignItems: 'center' },
  emptyTitle: { fontFamily: fonts.display, fontSize: 19, color: C.magentaText },
  emptyText: { fontFamily: fonts.bodyBold, fontSize: 14.5, color: '#D0458A', marginTop: 2 },
  recentName: { fontFamily: fonts.bodyBold, fontSize: 14, color: C.magentaText, marginTop: 8, minHeight: 38 },
});
