// Strawberry Candycore building blocks (RN versions of the CSS recipes):
// radial background + sprinkles + die-cut stickers, cotton cloud, SVG icing drips,
// glossy cards, glossy pills, candy titles.
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, Ellipse, RadialGradient, Rect, Stop, Path, Circle } from 'react-native-svg';
import { fonts } from '../theme';

export const C = {
  hot: '#FF1689',
  deep: '#E60073',
  magentaText: '#C9006B',
  bubble: '#FF65B5',
};

// ---------- App canvas: radial-gradient(circle at 50% 15%, #FFF5F9, #FFE0EE 45%, #FFC4DF) ----------
export function RadialCanvas() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
      <Defs>
        <RadialGradient id="bg" cx="50%" cy="15%" rx="95%" ry="95%" fx="50%" fy="15%">
          <Stop offset="0" stopColor="#FFF5F9" />
          <Stop offset="0.45" stopColor="#FFE0EE" />
          <Stop offset="1" stopColor="#FFC4DF" />
        </RadialGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#bg)" />
    </Svg>
  );
}

// ---------- Sprinkles + sparkles (fixed pseudo-random so they never jump) ----------
const SPRINKLE_COLORS = ['#FF1689', '#FFBAFF', '#FF65B5', '#FFFFFF', '#FF3DAB', '#E60073'];
const rnd = (n) => {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};
const SPRINKLES = Array.from({ length: 40 }, (_, i) => ({
  left: `${Math.round(rnd(i) * 96)}%`,
  top: `${Math.round(rnd(i + 100) * 97)}%`,
  rot: `${Math.round(rnd(i + 200) * 180)}deg`,
  color: SPRINKLE_COLORS[i % SPRINKLE_COLORS.length],
  sparkle: i % 7 === 3,
}));

export function Sprinkles({ opacity = 0.6, count = 40 }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {SPRINKLES.slice(0, count).map((s, i) =>
        s.sparkle ? (
          <Text key={i} style={{ position: 'absolute', left: s.left, top: s.top, fontSize: 14, color: i % 2 ? '#FFBAFF' : '#FFFFFF', opacity: 0.95, textShadowColor: '#FF65B5', textShadowRadius: 4, textShadowOffset: { width: 0, height: 0 } }}>✦</Text>
        ) : (
          <View
            key={i}
            style={{
              position: 'absolute', left: s.left, top: s.top, opacity,
              width: 4.5, height: 13, borderRadius: 4, backgroundColor: s.color, transform: [{ rotate: s.rot }],
            }}
          />
        )
      )}
    </View>
  );
}

// ---------- Die-cut sticker: white border 3px + pink shadow ----------
export function Sticker({ emoji, size = 40, rotate = '0deg', style }) {
  return (
    <View
      pointerEvents="none"
      style={[
        {
          width: size, height: size, borderRadius: size / 2, backgroundColor: '#FFF0F7',
          alignItems: 'center', justifyContent: 'center', transform: [{ rotate }],
          borderWidth: 3, borderColor: '#FFFFFF',
          shadowColor: '#FF1689', shadowOpacity: 0.2, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 5,
        },
        style,
      ]}
    >
      <Text style={{ fontSize: size * 0.52 }}>{emoji}</Text>
    </View>
  );
}

// ---------- Fluffy cotton cloud (SVG) ----------
export function CottonCloud({ width = 280, style }) {
  const h = width * 0.42;
  return (
    <Svg width={width} height={h} viewBox="0 0 280 118" style={style} pointerEvents="none">
      <Defs>
        <RadialGradient id="puff" cx="40%" cy="30%" r="75%">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#FFE3F0" />
        </RadialGradient>
      </Defs>
      {[
        [48, 78, 44, 36], [92, 52, 50, 46], [150, 44, 56, 50], [206, 60, 48, 42], [240, 84, 38, 30],
        [70, 92, 52, 26], [140, 92, 70, 28], [210, 94, 50, 24],
      ].map(([cx, cy, rx, ry], i) => (
        <Ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#puff)" />
      ))}
    </Svg>
  );
}

// ---------- Melting icing drips (SVG), attach under a card ----------
const DRIPS = [
  [30, 15, 30], [72, 11, 18], [112, 17, 40], [160, 12, 22], [205, 15, 34], [250, 11, 16], [292, 16, 38], [334, 12, 20],
];
export function IcingDrips({ color = '#FF007F', height = 52 }) {
  // viewBox width 360; scallops along the top edge + rounded drips.
  let scallops = '';
  for (let x = 0; x <= 360; x += 24) scallops += `M${x - 13},0 A13,10 0 0 0 ${x + 13},0 Z `;
  const drips = DRIPS.map(([cx, w, len]) => {
    const r = w / 2;
    return `M${cx - r - 6},0 C${cx - r},2 ${cx - r},6 ${cx - r},10 L${cx - r},${len} A${r},${r} 0 0 0 ${cx + r},${len} L${cx + r},10 C${cx + r},6 ${cx + r},2 ${cx + r + 6},0 Z`;
  }).join(' ');
  return (
    <View pointerEvents="none" style={[styles.drips, { height, bottom: -height + 2 }]}>
      <Svg width="100%" height={height} viewBox="0 0 360 60" preserveAspectRatio="none">
        <Rect x="0" y="-4" width="360" height="6" fill={color} />
        <Path d={scallops} fill={color} />
        <Path d={drips} fill={color} />
        {DRIPS.map(([cx, w, len], i) => (
          <Ellipse key={i} cx={cx - w * 0.18} cy={len - 2} rx={w * 0.13} ry={w * 0.2} fill="#FFFFFF" opacity={0.55} />
        ))}
      </Svg>
    </View>
  );
}

// ---------- Glossy content card ----------
export function CandyCard({ children, style, padding = 16 }) {
  return (
    <View style={[styles.cardShadow, style]}>
      <LinearGradient colors={['#FFFFFF', '#FFF5FA']} style={[styles.card, { padding }]}>
        {children}
      </LinearGradient>
    </View>
  );
}

// ---------- Glossy pink pill (price tags, badges) ----------
export function GlossPill({ label, style, size = 14 }) {
  return (
    <LinearGradient colors={['#FFBAFF', '#FF52A8', '#FF1689']} locations={[0, 0.35, 1]} style={[styles.gpill, style]}>
      <View style={styles.gpillGloss} />
      <Text style={[styles.gpillText, { fontSize: size }]}>{label}</Text>
    </LinearGradient>
  );
}

// ---------- White glossy pill (SEE ALL) ----------
export function WhitePill({ label, style }) {
  return (
    <LinearGradient colors={['#FFFFFF', '#FFEBF4']} style={[styles.wpill, style]}>
      <Text style={styles.wpillText}>{label}</Text>
    </LinearGradient>
  );
}

// ---------- Solid hot-pink subtitle pill ----------
export function Ribbon({ label, style }) {
  return (
    <View style={[styles.ribbon, style]}>
      <Text style={styles.ribbonText}>{label}</Text>
    </View>
  );
}

// ---------- Candy heading: Fredoka 700, #E60073, text-shadow 0 2px 0 #FFF ----------
export function CandyTitle({ children, size = 32, style, color = C.deep }) {
  return (
    <Text style={[{ fontFamily: fonts.display, fontSize: size, color, textShadowColor: '#FFFFFF', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 0 }, style]}>
      {children}
    </Text>
  );
}

// ---------- Frosted translucent stat container ----------
export function Frost({ children, style }) {
  return <View style={[styles.frost, style]}>{children}</View>;
}

// ---------- Glossy 3D circle (active tab, icon badges) ----------
export function GlossCircle({ size = 40, children, style }) {
  return (
    <LinearGradient colors={['#FFBAFF', '#FF3DAB', '#E60073']} locations={[0, 0.5, 1]} style={[{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 2, borderColor: '#FFBAFF' }, style]}>
      <View style={{ position: 'absolute', top: 3, left: size * 0.2, right: size * 0.2, height: size * 0.32, borderRadius: size, backgroundColor: 'rgba(255,255,255,0.55)' }} />
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  drips: { position: 'absolute', left: 0, right: 0 },
  cardShadow: { borderRadius: 28, shadowColor: '#FF65B5', shadowOpacity: 0.16, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 5 },
  card: { borderRadius: 28, borderWidth: 2, borderColor: '#FFFFFF', overflow: 'hidden' },
  gpill: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, overflow: 'hidden', borderWidth: 1.5, borderColor: '#FFBAFF' },
  gpillGloss: { position: 'absolute', top: 2, left: 8, right: 8, height: '40%', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.45)' },
  gpillText: { fontFamily: fonts.display, color: '#FFFFFF' },
  wpill: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, borderWidth: 2, borderColor: '#FFFFFF',
    shadowColor: '#FF65B5', shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
  wpillText: { fontFamily: fonts.display, fontSize: 13, color: C.magentaText, letterSpacing: 0.8 },
  ribbon: { alignSelf: 'flex-start', backgroundColor: C.hot, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999 },
  ribbonText: { fontFamily: fonts.black, fontSize: 12, letterSpacing: 2, color: '#FFFFFF' },
  frost: { backgroundColor: 'rgba(255,255,255,0.22)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.45)', borderRadius: 20 },
});

export { Circle };

// ---------- 3D candy shutter (round button with lip) ----------
import { useEffect as _useEffect, useRef as _useRef } from 'react';
import { Animated as _Animated, Pressable as _Pressable } from 'react-native';
export function CandyShutter({ size = 76, onPress, children, accessibilityLabel }) {
  const press = _useRef(new _Animated.Value(0)).current;
  const lip = 7;
  const y = press.interpolate({ inputRange: [0, 1], outputRange: [0, lip - 2] });
  return (
    <_Pressable
      onPressIn={() => _Animated.timing(press, { toValue: 1, duration: 90, useNativeDriver: true }).start()}
      onPressOut={() => _Animated.spring(press, { toValue: 0, speed: 22, bounciness: 14, useNativeDriver: true }).start()}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={{ width: size + 14, height: size + 14 + lip, alignItems: 'center' }}
    >
      {/* white ring */}
      <View style={{ position: 'absolute', top: 0, width: size + 14, height: size + 14, borderRadius: size, backgroundColor: '#FFFFFF', shadowColor: '#FF1689', shadowOpacity: 0.35, shadowRadius: 14, shadowOffset: { width: 0, height: 10 }, elevation: 8 }} />
      {/* lip */}
      <View style={{ position: 'absolute', top: 7 + lip, width: size, height: size, borderRadius: size / 2, backgroundColor: '#B8005C' }} />
      <_Animated.View style={{ position: 'absolute', top: 7, transform: [{ translateY: y }] }}>
        <GlossCircle size={size}>{children}</GlossCircle>
      </_Animated.View>
    </_Pressable>
  );
}

// ---------- Chunky glossy candy toggle ----------
export function CandyToggle({ value, onValueChange, accessibilityLabel }) {
  const anim = _useRef(new _Animated.Value(value ? 1 : 0)).current;
  _useEffect(() => {
    _Animated.spring(anim, { toValue: value ? 1 : 0, useNativeDriver: false, speed: 18, bounciness: 10 }).start();
  }, [value, anim]);
  const x = anim.interpolate({ inputRange: [0, 1], outputRange: [3, 29] });
  const bg = anim.interpolate({ inputRange: [0, 1], outputRange: ['#FFD6E9', '#FF3DAB'] });
  return (
    <_Pressable onPress={() => onValueChange(!value)} accessibilityRole="switch" accessibilityState={{ checked: value }} accessibilityLabel={accessibilityLabel} hitSlop={8}>
      <_Animated.View style={{ width: 62, height: 36, borderRadius: 18, backgroundColor: bg, borderWidth: 2, borderColor: value ? '#FFBAFF' : '#FFFFFF', overflow: 'hidden' }}>
        <View style={{ position: 'absolute', top: 2, left: 8, right: 8, height: 10, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.45)' }} />
        <_Animated.View style={{ position: 'absolute', top: 2, left: x, width: 28, height: 28, borderRadius: 14, overflow: 'hidden', shadowColor: '#B8005C', shadowOpacity: 0.35, shadowRadius: 3, shadowOffset: { width: 0, height: 2 }, elevation: 3 }}>
          <LinearGradient colors={['#FFFFFF', '#FFE6F4']} style={{ flex: 1, borderRadius: 14, borderWidth: 1.5, borderColor: '#FFFFFF' }}>
            <View style={{ position: 'absolute', top: 3, left: 6, width: 10, height: 6, borderRadius: 4, backgroundColor: '#FFFFFF' }} />
          </LinearGradient>
        </_Animated.View>
      </_Animated.View>
    </_Pressable>
  );
}
