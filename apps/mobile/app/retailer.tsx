import { Link } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

export default function RetailerScreen() {
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.eyebrow}>ADICo RETAILER NETWORK</Text>
      <Text style={styles.title}>Grow your retail business with ADICo Global.</Text>
      <Text style={styles.copy}>
        ADICo works with approved retailers to make selected consumer products available
        through online and physical sales channels.
      </Text>
      <View style={styles.panel}>
        <Text style={styles.panelTitle}>How the network works</Text>
        <Text style={styles.item}>01  Submit a retailer application.</Text>
        <Text style={styles.item}>02  ADICo reviews eligibility and local readiness.</Text>
        <Text style={styles.item}>03  Approved retailers receive onboarding and product information.</Text>
        <Text style={styles.item}>04  Sales and eligible commissions are recorded under the retailer agreement.</Text>
      </View>
      <Text style={styles.note}>
        Retailer registration is not yet open in every country. Country availability, commission
        calculations, product range, payments and fulfilment will be confirmed before applications
        are accepted in each market.
      </Text>
      <Link href="https://adico-global.com/retailer-interest" style={styles.button}>Visit retailer enquiry page  →</Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 22, gap: 17 },
  eyebrow: { color: "#c52d35", fontWeight: "800", fontSize: 11, letterSpacing: 1.1, marginTop: 8 },
  title: { color: "#142744", fontSize: 30, lineHeight: 36, fontWeight: "800" },
  copy: { color: "#526176", fontSize: 15, lineHeight: 24 },
  panel: { backgroundColor: "#fff", padding: 18, borderRadius: 14, gap: 14, borderWidth: 1, borderColor: "#e4e9f0" },
  panelTitle: { color: "#142744", fontWeight: "800", fontSize: 17 },
  item: { color: "#526176", lineHeight: 22 },
  note: { color: "#6b7280", fontSize: 12, lineHeight: 19 },
  button: { backgroundColor: "#c52d35", color: "#fff", padding: 16, borderRadius: 12, textAlign: "center", fontWeight: "800", overflow: "hidden" }
});
