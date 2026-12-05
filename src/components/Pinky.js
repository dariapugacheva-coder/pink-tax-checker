import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Animated, Easing, Image } from 'react-native';
import { useSettings } from '../services/settings';

// Pinky the piggy bank: idle bounce (if animations are on) + a happy jump via ref.jump().
const Pinky = forwardRef(function Pinky({ size = 120, style }, ref) {
  const { settings } = useSettings();
  const bounce = useRef(new Animated.Value(0)).current;
  const jumpY = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!settings.animations) {
      bounce.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounce, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(bounce, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [bounce, settings.animations]);

  useImperativeHandle(ref, () => ({
    jump() {
      if (!settings.animations) return;
      Animated.parallel([
        Animated.sequence([
          Animated.timing(jumpY, { toValue: -size * 0.25, duration: 170, useNativeDriver: true }),
          Animated.spring(jumpY, { toValue: 0, bounciness: 18, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(pop, { toValue: 1.15, duration: 170, useNativeDriver: true }),
          Animated.spring(pop, { toValue: 1, bounciness: 14, useNativeDriver: true }),
        ]),
      ]).start();
    },
  }));

  const idleY = bounce.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }); // float: 0 → -8px → 0

  return (
    <Animated.View style={[{ transform: [{ translateY: idleY }, { translateY: jumpY }, { scale: pop }] }, style]}>
      <Image source={require('../../assets/pinky.png')} style={{ width: size, height: size }} resizeMode="contain" accessibilityLabel="Pinky the piggy bank" />
    </Animated.View>
  );
});

export default Pinky;
