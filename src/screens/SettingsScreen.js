import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CandyToggle } from '../components/Candy';
import { Ionicons } from '@expo/vector-icons';
import { Background, SectionTitle, TopBar } from '../components/Layout';
import Pinky from '../components/Pinky';
import CandyButton from '../components/CandyButton';
import { useNavSpace } from '../components/BottomNav';
import { card, colors, fonts, space } from '../theme';
import { useSettings } from '../services/settings';
import { celebrate } from '../services/feedback';
import { priceSource } from '../utils/match';
import appJson from '../../app.json';

export default function SettingsScreen({ onReset }) {
  const navSpace = useNavSpace();
  const { settings, update } = useSettings();

  const confirmReset = () =>
    Alert.alert('Reset savings & history?', 'Your piggy bank goes back to $0.00 and all saved victories are deleted.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: onReset },
    ]);

  return (
    <Background>
      <TopBar title="Settings" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: navSpace }}>
        <SectionTitle>Preferences</SectionTitle>
        <View style={{ gap: 12 }}>
          <Row
            icon="musical-notes"
            title="Sound"
            sub="Sweet chime when you save money"
            value={settings.sound}
            onChange={(v) => {
              update({ sound: v });
              if (v) celebrate({ sound: true });
            }}
          />
          <Row icon="sparkles" title="Animations" sub="Confetti, bouncing Pinky, counters" value={settings.animations} onChange={(v) => update({ animations: v })} />
        </View>

        <SectionTitle style={{ marginTop: space.lg }}>Your data</SectionTitle>
        <CandyPanel>
          <Text style={styles.body}>Savings and history are stored only on this phone.</Text>
          <CandyButton variant="berry" icon="trash" title="Reset savings & history" onPress={confirmReset} style={{ marginTop: 14 }} />
        </CandyPanel>

        <SectionTitle style={{ marginTop: space.lg }}>About</SectionTitle>
        <CandyPanel style={styles.about}>
          <Pinky size={72} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.aboutTitle}>Pink Tax Checker 🍓</Text>
            <Text style={styles.body}>
              Products marketed to women often cost more than equivalent alternatives. Snap a product, compare price per unit, keep the difference.
            </Text>
          </View>
        </CandyPanel>
        <CandyPanel style={{ marginTop: 12 }}>
          <Info label="Version" value={appJson.expo.version} />
          <Info label="Price data" value={priceSource} />
          <Info label="Made at" value="Draki Pink Hackathon, SF" />
        </CandyPanel>
      </ScrollView>
    </Background>
  );
}

function CandyPanel({ children, style }) {
  return (
    <View style={styles.panelShadow}>
      <LinearGradient colors={['#FFFFFF', '#FFF0F7']} style={[styles.panel, style]}>
        <View style={styles.panelGloss} />
        {children}
      </LinearGradient>
    </View>
  );
}

function Row({ icon, title, sub, value, onChange }) {
  return (
    <CandyPanel style={styles.row}>
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={18} color={colors.strawberry} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowSub}>{sub}</Text>
      </View>
      <CandyToggle value={value} onValueChange={onChange} accessibilityLabel={title} />
    </CandyPanel>
  );
}

function Info({ label, value }) {
  return (
    <View style={styles.info}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panelShadow: { borderRadius: 26, shadowColor: '#FF65B5', shadowOpacity: 0.18, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 5 },
  panel: { borderRadius: 26, padding: space.md, borderWidth: 2, borderColor: '#FFFFFF', overflow: 'hidden' },
  panelGloss: { position: 'absolute', top: 0, left: 0, right: 0, height: 18, backgroundColor: 'rgba(255,255,255,0.7)' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#FFE6F2', borderWidth: 2, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.raspberry },
  rowSub: { fontFamily: fonts.body, fontSize: 12, color: colors.raspberrySoft },
  sep: { height: 1, backgroundColor: colors.pinkMilk, marginLeft: 64 },
  body: { fontFamily: fonts.body, fontSize: 13.5, color: colors.raspberry, lineHeight: 19 },
  about: { flexDirection: 'row', alignItems: 'center' },
  aboutTitle: { fontFamily: fonts.display, fontSize: 19, color: colors.raspberry, marginBottom: 2 },
  info: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  infoLabel: { fontFamily: fonts.body, fontSize: 13.5, color: colors.raspberrySoft },
  infoValue: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: colors.raspberry },
});
