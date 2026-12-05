import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Background, TopBar } from '../components/Layout';
import { CandyShutter, CandyTitle } from '../components/Candy';
import CandyButton from '../components/CandyButton';
import { useNavSpace } from '../components/BottomNav';
import { colors, fonts, radius, shadow, space } from '../theme';
import { useSettings } from '../services/settings';
import { tap } from '../services/feedback';

// Scanner screen: pink frame + capture button that opens the phone camera, gallery as backup.
export default function ScanScreen({ onCapture, onUpload, onBack }) {
  const navSpace = useNavSpace();
  const { settings } = useSettings();
  const beam = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!settings.animations) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(beam, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(beam, { toValue: 0, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [beam, settings.animations]);

  const beamY = beam.interpolate({ inputRange: [0, 1], outputRange: [8, 232] });

  return (
    <Background decorations={false}>
      <TopBar title="Scan a product" onBack={onBack} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: navSpace, alignItems: 'center' }}>
        <CandyTitle size={28} style={{ textAlign: 'center', marginTop: 4 }}>Let's find the pink tax!</CandyTitle>
        <Text style={styles.instruction}>Place the product or its price tag inside the frame.</Text>

        <Pressable
          style={styles.frame}
          onPress={() => {
            tap();
            onCapture();
          }}
          accessibilityLabel="Open camera"
        >
          <View style={[styles.corner, styles.tl]} />
          <View style={[styles.corner, styles.tr]} />
          <View style={[styles.corner, styles.bl]} />
          <View style={[styles.corner, styles.br]} />
          <Animated.View style={[styles.beam, { transform: [{ translateY: beamY }] }]} />
          <Ionicons name="scan-outline" size={64} color={colors.cottonCandy} />
          <Text style={styles.frameHint}>Tap to open camera</Text>
          <Text style={[styles.cornerBerry, { top: -12, left: -10 }]}>🍓</Text>
          <Text style={[styles.cornerBerry, { bottom: -12, right: -10 }]}>🍓</Text>
        </Pressable>

        <View style={{ marginTop: space.lg }}>
          <CandyShutter
            size={70}
            accessibilityLabel="Take photo"
            onPress={() => {
              tap();
              onCapture();
            }}
          >
            <Ionicons name="camera" size={32} color={colors.white} />
          </CandyShutter>
        </View>

        <CandyButton variant="bubblegum" icon="images" title="Choose from gallery" onPress={onUpload} style={{ alignSelf: 'stretch', marginTop: space.lg }} />

        <View style={styles.tips}>
          <Tip icon="sunny-outline" text="Good light helps the AI read the label." />
          <Tip icon="flash-outline" text="Need flash? Use the flash button in your camera." />
          <Tip icon="pricetag-outline" text="A clear brand name and size gives the best match." />
        </View>
      </ScrollView>
    </Background>
  );
}

function Tip({ icon, text }) {
  return (
    <View style={styles.tip}>
      <Ionicons name={icon} size={18} color={colors.strawberry} />
      <Text style={styles.tipText}>{text}</Text>
    </View>
  );
}

const C = 34;
const styles = StyleSheet.create({
  headline: { fontFamily: fonts.display, fontSize: 24, color: colors.raspberry, marginTop: 6, textAlign: 'center' },
  instruction: { fontFamily: fonts.body, fontSize: 14, color: colors.raspberrySoft, textAlign: 'center', marginTop: 4, marginBottom: space.lg },
  frame: {
    width: 260, height: 260, borderRadius: radius.lg, backgroundColor: 'rgba(255,255,255,0.75)', borderWidth: 2, borderColor: '#FFFFFF',
    alignItems: 'center', justifyContent: 'center',
  },
  corner: { position: 'absolute', width: C, height: C, borderColor: colors.strawberry },
  tl: { top: 0, left: 0, borderTopWidth: 5, borderLeftWidth: 5, borderTopLeftRadius: radius.lg },
  tr: { top: 0, right: 0, borderTopWidth: 5, borderRightWidth: 5, borderTopRightRadius: radius.lg },
  bl: { bottom: 0, left: 0, borderBottomWidth: 5, borderLeftWidth: 5, borderBottomLeftRadius: radius.lg },
  br: { bottom: 0, right: 0, borderBottomWidth: 5, borderRightWidth: 5, borderBottomRightRadius: radius.lg },
  beam: { position: 'absolute', top: 0, left: 18, right: 18, height: 3, borderRadius: 2, backgroundColor: colors.bubblegum, opacity: 0.8 },
  frameHint: { fontFamily: fonts.bodyBold, color: colors.bubblegum, fontSize: 13, marginTop: 6 },
  cornerBerry: { position: 'absolute', fontSize: 20 },
  shutterOuter: { marginTop: space.lg, width: 84, height: 84, borderRadius: 42, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#FFFFFF' },
  shutterInner: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.strawberry, alignItems: 'center', justifyContent: 'center' },
  tips: { alignSelf: 'stretch', marginTop: space.lg, gap: 10, backgroundColor: '#FFFFFF', borderRadius: 28, padding: 16, borderWidth: 2, borderColor: '#FFFFFF', shadowColor: '#FF65B5', shadowOpacity: 0.16, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 4 },
  tip: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tipText: { fontFamily: fonts.body, fontSize: 13, color: colors.raspberry, flex: 1 },
});
