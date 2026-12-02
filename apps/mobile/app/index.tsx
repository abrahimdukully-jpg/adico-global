import { Link } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

const charcoal = "#343434";
const ash = "#777773";
const gold = "#C6A04A";

export default function HomeScreen() {
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.brandMark}><Text style={styles.brandLetters}>AD</Text></View>
      <Text style={styles.eyebrow}>CONNECTING PEOPLE. CREATING OPPORTUNITIES.</Text>
      <Text style={styles.title}>A connected marketplace for everyday products.</Text>
      <Text style={styles.copy}>Discover consumer products and explore retailer opportunities with ADICo Global. Our marketplace is being prepared for eligible markets around the world.</Text>
      <Link href="/auth" style={styles.primary}>Sign in / Create account  →</Link>
      <Link href="/catalogue" style={styles.secondary}>Explore product catalogue  →</Link>
      <Link href="/retailer" style={styles.secondary}>Retailer opportunities  →</Link>
      <View style={styles.notice}><Text style={styles.noticeTitle}>A marketplace built for local readiness</Text><Text style={styles.noticeCopy}>Product availability, retailer onboarding, payments and delivery depend on local approvals and operational readiness. An enquiry does not guarantee approval.</Text></View>
      <Text style={styles.footer}>Owned and operated by ADICo</Text>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  page: { padding: 24, paddingTop: 34, paddingBottom: 48, gap: 18, backgroundColor: "#F7F6F2" },
  brandMark: { width: 64, height: 64, borderRadius: 32, backgroundColor: charcoal, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: gold },
  brandLetters: { color: gold, fontSize: 25, fontWeight: "900", letterSpacing: -2 },
  eyebrow: { color: gold, fontSize: 11, fontWeight: "800", letterSpacing: 1.1, marginTop: 8 },
  title: { color: charcoal, fontSize: 34, lineHeight: 40, fontWeight: "800", letterSpacing: -0.8 },
  copy: { color: ash, fontSize: 16, lineHeight: 25 },
  primary: { overflow: "hidden", backgroundColor: charcoal, color: gold, padding: 17, borderRadius: 12, textAlign: "center", fontWeight: "800" },
  secondary: { overflow: "hidden", backgroundColor: "#fff", color: charcoal, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: gold, textAlign: "center", fontWeight: "800" },
  notice: { backgroundColor: "#EEECE5", padding: 18, borderRadius: 14, gap: 8, marginTop: 8, borderLeftWidth: 3, borderLeftColor: gold },
  noticeTitle: { color: charcoal, fontSize: 15, fontWeight: "800" },
  noticeCopy: { color: ash, fontSize: 13, lineHeight: 20 },
  footer: { color: ash, fontSize: 12, textAlign: "center", marginTop: 12 }
});
