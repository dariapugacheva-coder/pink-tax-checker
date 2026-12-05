import { useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { fonts } from '../theme';
import { tap } from '../services/feedback';

// Candy materials (from the Strawberry Candycore spec).
const MATERIALS = {
  // .candy-btn-primary
  strawberry: { face: ['#FFBAFF', '#FF3DAB', '#E60073'], loc: [0, 0.48, 1], lip: '#B8005C', border: '#FF85C2', text: '#FFFFFF', glow: 'rgba(255,22,137,1)', glowOpacity: 0.4, r: 32 },
  // TRY DEMO
  bubblegum: { face: ['#FFBAFF', '#FF8AC6', '#FF3DAB'], loc: [0, 0.35, 1], lip: '#C71570', border: '#FFA3D3', text: '#FFFFFF', glow: 'rgba(255,22,137,1)', glowOpacity: 0.32, r: 26 },
  // UPLOAD (white marshmallow)
  // Reset: glossy candy-coral / berry
  berry: { face: ['#FFC2DA', '#FF6B9A', '#E8336B'], loc: [0, 0.45, 1], lip: '#B3164A', border: '#FF9DBB', text: '#FFFFFF', glow: 'rgba(232,51,107,1)', glowOpacity: 0.35, r: 26 },
  cotton: { face: ['#FFFFFF', '#FFF3FF', '#FFE3F1'], loc: [0, 0.4, 1], lip: '#F5B8D5', border: '#FFFFFF', text: '#C9006B', glow: 'rgba(255,101,181,1)', glowOpacity: 0.25, r: 26 },
};

const SIZES = {
  xl: { h: 76, lip: 8, font: 24, icon: 26 },
  lg: { h: 62, lip: 7, font: 20, icon: 22 },
  md: { h: 54, lip: 6, font: 17, icon: 19 },
  sm: { h: 44, lip: 5, font: 14.5, icon: 16 },
};

/**
 * 3D glossy candy button: face sits on a solid dark-pink lip (box-shadow 0 Npx 0),
 * soft glow underneath, inner white rim, specular gloss pill on top.
 * Press: face sinks into the lip (translateY) with a springy squish.
 */
export default function CandyButton({ title, subtitle, icon, onPress, variant = 'strawberry', size = 'md', disabled, style }) {
  const key = { primary: 'strawberry', secondary: 'bubblegum', soft: 'cotton' }[variant] || variant;
  const m = MATERIALS[key] || MATERIALS.strawberry;
  const s = SIZES[size] || SIZES.md;
  const r = size === 'sm' ? 22 : m.r;
  const press = useRef(new Animated.Value(0)).current;

  const down = () => Animated.timing(press, { toValue: 1, duration: 90, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  const up = () => Animated.spring(press, { toValue: 0, useNativeDriver: true, speed: 22, bounciness: 14 }).start();

  const faceY = press.interpolate({ inputRange: [0, 1], outputRange: [0, s.lip - 2] });
  const glowOpacity = press.interpolate({ inputRange: [0, 1], outputRange: [m.glowOpacity, m.glowOpacity * 0.6] });
  const white = m.text === '#FFFFFF';

  return (
    <View style={[{ height: s.h + s.lip }, style, disabled && { opacity: 0.55 }]}>
      <Pressable
        onPressIn={down}
        onPressOut={up}
        onPress={() => {
          tap();
          onPress?.();
        }}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={title}
        style={{ flex: 1 }}
      >
        {/* glow: 0 14px 24px rgba(255,22,137,.4) */}
        <Animated.View style={[styles.glow, { top: s.lip, borderRadius: r, shadowColor: m.glow, shadowOpacity: glowOpacity }]} />
        {/* 3D lip: 0 8px 0 #B8005C */}
        <View style={[styles.lip, { top: s.lip, borderRadius: r, backgroundColor: m.lip }]} />
        {/* face */}
        <Animated.View style={[styles.faceWrap, { height: s.h, borderRadius: r, transform: [{ translateY: faceY }] }]}>
          <LinearGradient colors={m.face} locations={m.loc} style={[styles.face, { borderRadius: r, borderColor: m.border }]}>
            {/* inset 0 3px 6px rgba(255,255,255,.7) — inner top rim */}
            <LinearGradient colors={['rgba(255,255,255,0.7)', 'rgba(255,255,255,0)']} style={[styles.rim, { borderTopLeftRadius: r, borderTopRightRadius: r }]} pointerEvents="none" />
            {/* ::before specular gloss pill */}
            <LinearGradient
              colors={['rgba(255,255,255,0.75)', 'rgba(255,255,255,0.05)']}
              style={[styles.gloss, { height: s.h * 0.38 }]}
              pointerEvents="none"
            />
            <View style={styles.row}>
              {icon ? <Ionicons name={icon} size={s.icon} color={m.text} style={styles.icon} /> : null}
              <Text style={[styles.title, { fontSize: s.font, color: m.text }, white && styles.shadowText]} numberOfLines={1} adjustsFontSizeToFit>
                {title}
              </Text>
            </View>
            {subtitle ? <Text style={[styles.subtitle, { color: m.text }, white && styles.shadowText]}>{subtitle}</Text> : null}
          </LinearGradient>
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  glow: { position: 'absolute', left: 6, right: 6, bottom: 0, backgroundColor: '#FF1689', shadowRadius: 12, shadowOffset: { width: 0, height: 8 }, elevation: 10 },
  lip: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  faceWrap: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
  face: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, borderWidth: 2 },
  rim: { position: 'absolute', top: 0, left: 0, right: 0, height: 8 },
  gloss: { position: 'absolute', top: 6, left: 16, right: 16, borderRadius: 999 },
  row: { flexDirection: 'row', alignItems: 'center' },
  icon: { marginRight: 9 },
  title: { fontFamily: 'Fredoka_700Bold', letterSpacing: 0.4 },
  subtitle: { fontFamily: fonts.bodyBold, fontSize: 13, marginTop: 0, opacity: 0.97 },
  shadowText: { textShadowColor: 'rgba(160,0,75,0.45)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 2 },
});
