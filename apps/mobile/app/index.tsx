import { Link } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

const navy = "#142744";
const red = "#c52d35";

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
  page: { padding: 24, paddingTop: 34, paddingBottom: 48, gap: 18 },
  brandMark: { width: 64, height: 64, borderRadius: 18, backgroundColor: navy, alignItems: "center", justifyContent: "center", borderBottomWidth: 5, borderBottomColor: red },
  brandLetters: { color: "#fff", fontSize: 25, fontWeight: "900", letterSpacing: -2 },
  eyebrow: { color: red, fontSize: 11, fontWeight: "800", letterSpacing: 1.1, marginTop: 8 },
  title: { color: navy, fontSize: 34, lineHeight: 40, fontWeight: "800", letterSpacing: -0.8 },
  copy: { color: "#526176", fontSize: 16, lineHeight: 25 },
  primary: { overflow: "hidden", backgroundColor: red, color: "#fff", padding: 17, borderRadius: 12, textAlign: "center", fontWeight: "800" },
  secondary: { overflow: "hidden", backgroundColor: "#fff", color: navy, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: "#dbe2ec", textAlign: "center", fontWeight: "800" },
  notice: { backgroundColor: "#eaf0f7", padding: 18, borderRadius: 14, gap: 8, marginTop: 8 },
  noticeTitle: { color: navy, fontSize: 15, fontWeight: "800" },
  noticeCopy: { color: "#526176", fontSize: 13, lineHeight: 20 },
  footer: { color: "#8290a3", fontSize: 12, textAlign: "center", marginTop: 12 }
});
