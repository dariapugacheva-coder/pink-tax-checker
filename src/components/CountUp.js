import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Text } from 'react-native';
import { useSettings } from '../services/settings';

// Animates a dollar amount from its previous value to the new one.
export default function CountUp({ value, style }) {
  const { settings } = useSettings();
  const anim = useRef(new Animated.Value(value)).current;
  const [shown, setShown] = useState(value);

  useEffect(() => {
    if (!settings.animations) {
      anim.setValue(value);
      setShown(value);
      return;
    }
    const id = anim.addListener(({ value: v }) => setShown(v));
    Animated.timing(anim, { toValue: value, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return () => anim.removeListener(id);
  }, [value, anim, settings.animations]);

  return <Text style={style}>${shown.toFixed(2)}</Text>;
}
