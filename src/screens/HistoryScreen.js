import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Background, CategoryBadge, TopBar } from '../components/Layout';
import { CandyTitle, CottonCloud, GlossPill, IcingDrips } from '../components/Candy';
import Pinky from '../components/Pinky';
import CandyButton from '../components/CandyButton';
import { useNavSpace } from '../components/BottomNav';
import { card, colors, fonts, gradients, radius, shadow, space } from '../theme';

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export default function HistoryScreen({ history, stats, onOpen, onScan }) {
  const navSpace = useNavSpace();

  const header = (
    <View style={{ marginBottom: 40 }}>
    <LinearGradient colors={gradients.savingsCard} locations={[0, 0.48, 1]} style={[styles.summary, shadow]}>
      <LinearGradient colors={['rgba(255,255,255,0.55)', 'rgba(255,255,255,0.02)']} style={styles.gloss} />
      <View>
        <Text style={styles.sumLabel}>TOTAL SAVED</Text>
        <Text style={styles.sumValue}>${stats.total.toFixed(2)}</Text>
      </View>
      <View style={styles.sumRight}>
        <Text style={styles.sumCount}>{stats.switches}</Text>
        <Text style={styles.sumLabel}>{stats.switches === 1 ? 'SWITCH' : 'SWITCHES'}</Text>
      </View>
    </LinearGradient>
    <IcingDrips color="#E60073" height={40} />
    </View>
  );

  return (
    <Background>
      <TopBar title="My pink tax victories" />
      {history.length === 0 ? (
        <View style={[styles.empty, { paddingBottom: navSpace }]}>
          <View style={{ alignItems: 'center', justifyContent: 'flex-end', height: 170 }}>
            <CottonCloud width={240} style={{ position: 'absolute', bottom: 0 }} />
            <Pinky size={140} style={{ marginBottom: 18 }} />
          </View>
          <CandyTitle size={28}>Pinky is waiting!</CandyTitle>
          <Text style={styles.emptyText}>Every time you switch to a cheaper equivalent, it's saved here.</Text>
          <CandyButton icon="camera" title="Scan your first product" onPress={onScan} style={{ alignSelf: 'stretch', marginTop: space.lg }} />
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(h) => h.id}
          ListHeaderComponent={header}
          contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: navSpace, gap: 12 }}
          renderItem={({ item }) => {
            const { pair, photoUri, isDemo } = item.result;
            return (
              <Pressable onPress={() => onOpen(item)} style={({ pressed }) => [card, styles.item, pressed && { opacity: 0.8 }]}>
                {photoUri ? <Image source={{ uri: photoUri }} style={styles.thumb} /> : <CategoryBadge category={pair.category} size={52} />}
                <View style={styles.itemBody}>
                  <Text style={styles.pinkName} numberOfLines={1}>{pair.pink.brand} {pair.pink.name}</Text>
                  <View style={styles.arrowRow}>
                    <Ionicons name="arrow-forward" size={13} color={colors.bubblegum} />
                    <Text style={styles.altName} numberOfLines={1}>{pair.alt.brand} {pair.alt.name}</Text>
                  </View>
                  <Text style={styles.date}>{formatDate(item.date)}{isDemo ? ' · demo' : ''}</Text>
                </View>
                <GlossPill label={`+$${item.savings.toFixed(2)}`} size={15} style={{ alignSelf: 'center' }} />
              </Pressable>
            );
          }}
        />
      )}
    </Background>
  );
}

const styles = StyleSheet.create({
  gloss: { position: 'absolute', top: 6, left: 20, right: 20, height: 40, borderRadius: 999 },
  summary: { borderRadius: 32, overflow: 'hidden', padding: space.md + 2, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  sumLabel: { fontFamily: fonts.black, fontSize: 11, letterSpacing: 1.3, color: colors.white },
  sumValue: { fontFamily: fonts.display, fontSize: 42, color: colors.white, textShadowColor: 'rgba(160,0,75,0.4)', textShadowOffset: { width: 0, height: 3 }, textShadowRadius: 0 },
  sumRight: { alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: radius.md, paddingHorizontal: 16, paddingVertical: 8 },
  sumCount: { fontFamily: fonts.display, fontSize: 28, color: colors.white },
  item: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  thumb: { width: 52, height: 52, borderRadius: radius.sm },
  itemBody: { flex: 1, marginHorizontal: 12 },
  pinkName: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.raspberry },
  arrowRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  altName: { fontFamily: fonts.body, fontSize: 13, color: colors.raspberrySoft, flex: 1 },
  date: { fontFamily: fonts.body, fontSize: 11.5, color: colors.bubblegum, marginTop: 3 },
  saved: { fontFamily: fonts.display, fontSize: 19, color: colors.strawberry },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.lg },
  emptyTitle: { fontFamily: fonts.display, fontSize: 24, color: colors.raspberry, marginTop: 10 },
  emptyText: { fontFamily: fonts.body, fontSize: 14, color: colors.raspberrySoft, textAlign: 'center', marginTop: 6 },
});
