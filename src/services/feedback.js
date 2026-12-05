import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';

let player = null;

// Success chime + haptic. Both fail silently: feedback must never break the app.
export async function celebrate({ sound }) {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {}
  if (!sound) return;
  try {
    if (!player) {
      await setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
      player = createAudioPlayer(require('../../assets/chime.wav'));
    }
    await player.seekTo(0);
    player.play();
  } catch {}
}

export function tap() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}
