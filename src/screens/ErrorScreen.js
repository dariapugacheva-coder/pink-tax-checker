import { StyleSheet, Text, View } from 'react-native';
import { Background, TopBar } from '../components/Layout';
import { CandyTitle } from '../components/Candy';
import Pinky from '../components/Pinky';
import CandyButton from '../components/CandyButton';
import { card, colors, fonts, space } from '../theme';

export default function ErrorScreen({ message, onRetry, onDemo, onHome }) {
  return (
    <Background>
      <TopBar title="Oops" onBack={onHome} />
      <View style={styles.center}>
        <Pinky size={120} />
        <CandyTitle size={28} style={{ marginTop: 10 }}>Sticky situation 🍬</CandyTitle>
        <View style={[card, styles.card]}>
          <Text style={styles.msg}>{message}</Text>
        </View>
        <CandyButton icon="refresh" title="Try again" onPress={onRetry} style={styles.btn} />
        <CandyButton variant="secondary" icon="sparkles" title="Show demo product" onPress={onDemo} style={styles.btn} />
        <CandyButton variant="cotton" icon="home" title="Back home" onPress={onHome} style={styles.btn} />
      </View>
    </Background>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.lg, paddingBottom: 60 },
  title: { fontFamily: fonts.display, fontSize: 24, color: colors.raspberry, marginTop: 10 },
  card: { padding: space.md, marginVertical: space.md, alignSelf: 'stretch' },
  msg: { fontFamily: fonts.body, color: colors.raspberry, fontSize: 14.5, textAlign: 'center' },
  btn: { alignSelf: 'stretch', marginTop: 12 },
});
