import { useRef, useState } from 'react';
import { Animated, Dimensions, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ConfettiCannon from 'react-native-confetti-cannon';
import { Background, CategoryBadge, StatusPill, TopBar } from '../components/Layout';
import { CandyTitle, GlossPill, IcingDrips, Sticker, WhitePill } from '../components/Candy';
import Pinky from '../components/Pinky';
import CandyButton from '../components/CandyButton';
import { card, colors, fonts, gradients, radius, shadow, space } from '../theme';
import { getStatus, priceSource, sizeLabel, unitLabel } from '../utils/match';
import { productPrompt, useGeneratedImage } from '../services/runware';
import { Linking, Pressable } from 'react-native';
import { useSettings } from '../services/settings';
import { celebrate } from '../services/feedback';

const CONFETTI_COLORS = [colors.strawberry, colors.bubblegum, colors.cottonCandy, colors.pinkMilk, colors.white, colors.raspberry];
const money = (n) => `$${n.toFixed(2)}`;

/**
 * mode: 'live' (fresh scan, can switch) | 'saved' (opened from History, read-only)
 */
export default function ResultScreen({ result, mode = 'live', savedDate, onSwitch, onHome, onScanAgain, onBack }) {
  const insets = useSafeAreaInsets();
  const { settings } = useSettings();
  const [switched, setSwitched] = useState(false);
  const [fire, setFire] = useState(false);
  const pinky = useRef(null);
  const toast = useRef(new Animated.Value(0)).current;

  const [optIdx, setOptIdx] = useState(0);
  const options = result.options || [];
  // The active comparison = the alternative the user picked (cheapest first by default).
  const active = options[optIdx] ? { ...result, ...options[optIdx], options: undefined } : result;
  const status = getStatus(active);
  const { pair, comparison, scanned, photoUri, isDemo } = active;

  const handleSwitch = async () => {
    if (switched) return; // never double-count
    setSwitched(true);
    if (settings.animations) setFire(true);
    pinky.current?.jump();
    celebrate({ sound: settings.sound });
    Animated.spring(toast, { toValue: 1, useNativeDriver: true, bounciness: 14 }).start();
    await onSwitch(active);
  };

  const toastStyle = { opacity: toast, transform: [{ scale: toast.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] };

  return (
    <Background decorations={false}>
      <TopBar title={mode === 'saved' ? 'Saved result' : 'Your result'} onBack={onBack} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: insets.bottom + 30 }} showsVerticalScrollIndicator={false}>
        {/* What was scanned */}
        <View style={[card, styles.scannedCard]}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.photo} />
          ) : (
            <CategoryBadge category={pair?.category || scanned?.category || 'other'} size={56} />
          )}
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.scannedLabel}>{isDemo ? 'DEMO PRODUCT' : mode === 'saved' ? `SAVED ${savedDate}` : 'YOU SCANNED'}</Text>
            <Text style={styles.scannedName} numberOfLines={2}>
              {scanned?.brand || scanned?.product_name ? `${scanned.brand} ${scanned.product_name}`.trim() : pair ? `${pair.pink.brand} ${pair.pink.name}` : 'Unknown product'}
            </Text>
          </View>
        </View>

        <View style={{ marginTop: space.md }}>
          <StatusPill label={status.label} tone={status.hasPinkTax ? 'strong' : 'neutral'} />
        </View>

        {status.key === 'no_match' ? (
          <NoMatch onScanAgain={onScanAgain} onHome={onHome} webError={result.webError} />
        ) : (
          <>
            {status.hasPinkTax ? (
              <>
                <CandyTitle size={28} style={styles.headlineC}>Girl, you found a pink tax!</CandyTitle>
                <View style={{ marginBottom: 40 }}>
                <LinearGradient colors={gradients.savingsCard} locations={[0, 0.48, 1]} style={[styles.savings, shadow]}>
                  <LinearGradient colors={['rgba(255,255,255,0.55)', 'rgba(255,255,255,0.02)']} style={styles.gloss} />
                  <View style={[styles.dot, { top: 16, left: 22 }]} />
                  <View style={[styles.dot, { top: 26, left: 34, width: 4, height: 4 }]} />
                  <Text style={styles.savingsLabel}>{mode === 'saved' ? 'YOU SAVED' : 'YOU COULD SAVE'}</Text>
                  <Text style={styles.savingsValue}>{money(comparison.savings)}</Text>
                  <Text style={styles.savingsCaption}>
                    {comparison.percent}% less per {unitLabel(pair.pink.unit)} with the alternative
                  </Text>
                </LinearGradient>
                <IcingDrips color="#E60073" height={42} />
                </View>
              </>
            ) : (
              <>
                <CandyTitle size={26} style={styles.headlineC}>{status.key === 'better_deal' ? 'You already picked the better deal 💗' : 'No real price difference 💗'}</CandyTitle>
                <Text style={styles.subline}>Good pick, your wallet is safe. Here's the honest comparison:</Text>
              </>
            )}

            {/* Choose between alternatives */}
            {options.length > 1 && !switched && (
              <View style={styles.optWrap}>
                <Text style={styles.optTitle}>Choose an alternative</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
                  {options.map((o, i) => {
                    const on = i === optIdx;
                    return (
                      <Pressable key={o.pair.id} onPress={() => setOptIdx(i)} style={[styles.chip, on && styles.chipOn]}>
                        <Text style={[styles.chipBrand, on && { color: '#FFFFFF' }]} numberOfLines={1}>{o.pair.alt.brand || 'Option ' + (i + 1)}</Text>
                        <Text style={[styles.chipPrice, on && { color: '#FFFFFF' }]}>
                          {money(o.pair.alt.price)} · {money(o.comparison.altUnit)}/{unitLabel(o.pair.alt.unit)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            {/* Side-by-side comparison */}
            <View style={styles.compare}>
              <ProductCard label={pair.pinkLabel || 'PINK VERSION'} product={pair.pink} unit={comparison.pinkUnit} category={pair.category} />
              <ProductCard label={status.hasPinkTax ? 'CHEAPER PICK' : 'ALTERNATIVE'} product={pair.alt} unit={comparison.altUnit} category={pair.category} highlight={status.hasPinkTax} />
            </View>

            <View style={[card, styles.why]}>
              <Text style={styles.whyTitle}>Why we matched these</Text>
              <Text style={styles.whyText}>{pair.why_equivalent}</Text>
              <Text style={styles.source}>Prices: {pair.priceLabel || priceSource} · compared per {unitLabel(pair.pink.unit)}</Text>
              {pair.alt.url ? (
                <Pressable onPress={() => Linking.openURL(pair.alt.url).catch(() => {})}>
                  <Text style={styles.link}>View {pair.alt.brand} in store ↗</Text>
                </Pressable>
              ) : null}
              {pair.source === 'web' && (
                <>
                  <Text style={styles.webNote}>Found live on the web, not from our verified list. Prices may vary by store and date.</Text>
                  {(pair.sources || []).slice(0, 3).map((u) => (
                    <Pressable key={u} onPress={() => Linking.openURL(u).catch(() => {})}>
                      <Text style={styles.link} numberOfLines={1}>↗ {u.replace(/^https?:\/\/(www\.)?/, '')}</Text>
                    </Pressable>
                  ))}
                </>
              )}
            </View>

            {status.hasPinkTax && mode === 'live' && (
              <>
                <View style={styles.pinkyRow}>
                  <Pinky ref={pinky} size={76} />
                  <Animated.View style={[styles.toast, toastStyle]}>
                    <Text style={styles.toastText}>+{money(comparison.savings)} SAVED!</Text>
                  </Animated.View>
                </View>
                {!switched ? (
                  <CandyButton size="lg" icon="heart" title="I'LL SWITCH!" subtitle="Keep your money, girl!" onPress={handleSwitch} />
                ) : (
                  <View style={styles.row}>
                    <CandyButton variant="bubblegum" icon="home" title="Home" onPress={onHome} style={styles.half} />
                    <CandyButton icon="camera" title="Scan again" onPress={onScanAgain} style={styles.half} />
                  </View>
                )}
              </>
            )}

            {(!status.hasPinkTax || mode === 'saved') && (
              <View style={[styles.row, { marginTop: space.lg }]}>
                <CandyButton variant="bubblegum" icon="home" title="Home" onPress={onHome} style={styles.half} />
                <CandyButton icon="camera" title="Scan another" onPress={onScanAgain} style={styles.half} />
              </View>
            )}
          </>
        )}
      </ScrollView>

      {fire && (
        <ConfettiCannon
          count={150}
          origin={{ x: Dimensions.get('window').width / 2, y: -20 }}
          colors={CONFETTI_COLORS}
          fadeOut
          explosionSpeed={350}
          fallSpeed={2600}
        />
      )}
    </Background>
  );
}

function ProductCard({ label, product, unit, category, highlight }) {
  // Real store image first; AI render (Runware) only if there is none or it fails to load.
  const [realFailed, setRealFailed] = useState(false);
  const useReal = !!product.image && !realFailed;
  const ai = useGeneratedImage(productPrompt(product, category), !useReal);
  const img = useReal ? product.image : ai;
  const fg = highlight ? colors.white : colors.raspberry;
  return (
    <LinearGradient
      colors={highlight ? gradients.savingsCard : ['#FFFFFF', '#FFF5FA']}
      style={[styles.pCard, highlight ? shadow : card, { borderWidth: 2, borderColor: highlight ? 'rgba(255,255,255,0.6)' : '#FFFFFF' }]}
    >
      <View style={styles.pGloss} />
      {highlight ? <WhitePill label={label} style={styles.pTag} /> : <GlossPill label={label} size={12} style={styles.pTag} />}
      {img ? (
        <View>
          <Image source={{ uri: img }} style={styles.pImg} onError={() => useReal && setRealFailed(true)} />
          <Text style={[styles.aiTag, highlight && { color: '#FFFFFF' }]}>{useReal ? 'store photo' : 'AI image'}</Text>
        </View>
      ) : (
        <CategoryBadge category={category} size={44} inverted={highlight} />
      )}
      <Text style={[styles.pBrand, { color: fg }]} numberOfLines={1}>{product.brand}</Text>
      <Text style={[styles.pName, { color: fg }]} numberOfLines={3}>{product.name}</Text>
      <Text style={[styles.pSize, { color: fg }]}>{sizeLabel(product)}</Text>
      <Text style={[styles.pPrice, { color: fg }]}>{money(product.price)}</Text>
      {product.priceNote ? <Text style={[styles.priceNote, { color: highlight ? '#FFFFFF' : colors.raspberrySoft }]}>{product.priceNote}</Text> : null}
      {highlight ? (
        <WhitePill label={`${money(unit)} / ${unitLabel(product.unit)}`} style={{ marginTop: 6 }} />
      ) : (
        <GlossPill label={`${money(unit)} / ${unitLabel(product.unit)}`} size={13} style={{ marginTop: 6, alignSelf: 'center' }} />
      )}
    </LinearGradient>
  );
}

function NoMatch({ onScanAgain, onHome, webError }) {
  return (
    <View style={{ alignItems: 'center', marginTop: space.md }}>
      <Pinky size={110} />
      <CandyTitle size={26} style={styles.headlineC}>No reliable comparison yet</CandyTitle>
      <Text style={styles.subline}>
        It's not on our verified list{webError ? ', and the live web search came back empty' : ''}. We only show a pink tax when we have real prices, so we won't guess.
      </Text>
      {webError ? <Text style={[styles.subline, { fontSize: 12, marginTop: 4 }]}>{webError}</Text> : null}
      <CandyButton icon="camera" title="Scan another" onPress={onScanAgain} style={{ alignSelf: 'stretch', marginTop: space.lg }} />
      <CandyButton variant="bubblegum" icon="home" title="Back home" onPress={onHome} style={{ alignSelf: 'stretch', marginTop: 12 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  scannedCard: { flexDirection: 'row', alignItems: 'center', padding: 12, marginTop: 4 },
  photo: { width: 56, height: 56, borderRadius: radius.sm },
  scannedLabel: { fontFamily: fonts.black, fontSize: 10.5, letterSpacing: 1.2, color: colors.bubblegum },
  scannedName: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.raspberry, marginTop: 2 },
  headlineC: { textAlign: 'center', marginTop: 16, marginBottom: 4 },
  dot: { position: 'absolute', width: 7, height: 7, borderRadius: 6, backgroundColor: '#FFFFFF', opacity: 0.9 },
  pGloss: { position: 'absolute', top: 4, left: 14, right: 14, height: 30, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.35)' },
  headline: { fontFamily: fonts.display, fontSize: 24, color: colors.raspberry, textAlign: 'center', marginTop: space.md },
  subline: { fontFamily: fonts.body, fontSize: 14, color: colors.raspberrySoft, textAlign: 'center', marginTop: 6 },
  savings: { borderRadius: 32, padding: space.md + 2, alignItems: 'center', marginTop: space.md, overflow: 'hidden' },
  gloss: { position: 'absolute', top: 6, left: 20, right: 20, height: 44, borderRadius: radius.pill },
  savingsLabel: { fontFamily: fonts.black, fontSize: 11, letterSpacing: 1.5, color: colors.white },
  savingsValue: { fontFamily: fonts.display, fontSize: 54, color: colors.white, textShadowColor: 'rgba(160,0,75,0.4)', textShadowOffset: { width: 0, height: 3 }, textShadowRadius: 0 },
  savingsCaption: { fontFamily: fonts.body, fontSize: 13, color: colors.white, textAlign: 'center' },
  compare: { flexDirection: 'row', gap: 12, marginTop: 4 },
  pCard: { flex: 1, borderRadius: 28, padding: 12, alignItems: 'center', overflow: 'hidden' },
  pLabel: { fontFamily: fonts.black, fontSize: 10.5, letterSpacing: 1, marginBottom: 8 },
  optWrap: { marginTop: 14 },
  optTitle: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.raspberry, marginBottom: 4 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#FFD6E9', maxWidth: 190 },
  chipOn: { backgroundColor: colors.strawberry, borderColor: '#FFBAFF' },
  chipBrand: { fontFamily: fonts.display, fontSize: 14, color: colors.raspberry },
  chipPrice: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.strawberry },
  priceNote: { fontFamily: fonts.bodyBold, fontSize: 10.5, textAlign: 'center', marginTop: 2 },
  pImg: { width: 84, height: 84, borderRadius: 22, borderWidth: 2, borderColor: '#FFFFFF' },
  aiTag: { fontFamily: fonts.bodyBold, fontSize: 10, color: colors.raspberrySoft, textAlign: 'center', marginTop: 2 },
  webNote: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.raspberry, marginTop: 6 },
  link: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.strawberry, marginTop: 4, textDecorationLine: 'underline' },
  pTag: { alignSelf: 'center', marginBottom: 10, paddingHorizontal: 10, paddingVertical: 4 },
  pBrand: { fontFamily: fonts.heading, fontSize: 15, marginTop: 8, textAlign: 'center' },
  pName: { fontFamily: fonts.body, fontSize: 12, textAlign: 'center', marginTop: 2, minHeight: 48 },
  pSize: { fontFamily: fonts.bodyBold, fontSize: 12, opacity: 0.85 },
  pPrice: { fontFamily: fonts.display, fontSize: 26, marginTop: 4 },
  pUnit: { fontFamily: fonts.bodyBold, fontSize: 12 },
  why: { padding: space.md, marginTop: space.md },
  whyTitle: { fontFamily: fonts.heading, fontSize: 15, color: colors.raspberry },
  whyText: { fontFamily: fonts.body, fontSize: 13.5, color: colors.raspberry, marginTop: 4, lineHeight: 19 },
  source: { fontFamily: fonts.body, fontSize: 11.5, color: colors.bubblegum, marginTop: 8 },
  pinkyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: 8, minHeight: 86 },
  toast: { backgroundColor: colors.white, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 7, marginLeft: 6, borderWidth: 3, borderColor: colors.strawberry, ...shadow },
  toastText: { fontFamily: fonts.display, color: colors.strawberry, fontSize: 17 },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
});
