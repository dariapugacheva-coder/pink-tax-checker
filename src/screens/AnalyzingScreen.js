import { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { Background } from '../components/Layout';
import { CandyTitle, CottonCloud } from '../components/Candy';
import Pinky from '../components/Pinky';
import { colors, fonts, radius, space } from '../theme';
import { useSettings } from '../services/settings';

export default function AnalyzingScreen({ photoUri, stage = 'recognize' }) {
  const { settings } = useSettings();
  const spin = useRef(new Animated.Value(0)).current;
  const twinkle = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!settings.animations) return;
    const a = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 1600, easing: Easing.linear, useNativeDriver: true }));
    const b = Animated.loop(
      Animated.sequence([
        Animated.timing(twinkle, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(twinkle, { toValue: 0, duration: 700, useNativeDriver: true }),
      ])
    );
    a.start();
    b.start();
    return () => {
      a.stop();
      b.stop();
    };
  }, [spin, twinkle, settings.animations]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Background>
      <View style={styles.center}>
        {photoUri ? <Image source={{ uri: photoUri }} style={styles.photo} /> : null}
        <View style={styles.orbit}>
          <Animated.View style={[styles.ring, { transform: [{ rotate }] }]}>
            <Text style={[styles.orbitItem, { top: -12 }]}>🍓</Text>
            <Text style={[styles.orbitItem, { bottom: -12 }]}>✨</Text>
          </Animated.View>
          <CottonCloud width={200} style={{ position: 'absolute', bottom: 18 }} />
          <Pinky size={130} />
        </View>
        <Animated.Text style={[styles.sparkle, { opacity: twinkle }]}>✦ ✧ ✦</Animated.Text>
        <CandyTitle size={28} style={{ marginTop: 8, textAlign: 'center' }}>{stage === 'web' ? 'Checking live prices...' : 'Finding your best deal...'}</CandyTitle>
        <Text style={styles.sub}>{stage === 'web' ? 'Not on our verified list, so we are searching real store prices for it and an equivalent. This can take up to 30 seconds.' : 'Comparing products and calculating your savings.'}</Text>
      </View>
    </Background>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.lg },
  photo: { width: 84, height: 84, borderRadius: radius.md, borderWidth: 3, borderColor: colors.white, marginBottom: space.lg },
  orbit: { width: 200, height: 200, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 200, height: 200, borderRadius: 100, borderWidth: 3, borderColor: '#FFFFFF', borderStyle: 'dashed', alignItems: 'center' },
  orbitItem: { position: 'absolute', fontSize: 22 },
  sparkle: { fontSize: 20, color: colors.bubblegum, marginTop: 10 },
  title: { fontFamily: fonts.display, fontSize: 24, color: colors.raspberry, marginTop: 6, textAlign: 'center' },
  sub: { fontFamily: fonts.body, fontSize: 14, color: colors.raspberrySoft, marginTop: 6, textAlign: 'center' },
});
