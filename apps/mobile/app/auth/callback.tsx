import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { supabase } from "../../lib/supabase";

export default function AuthCallbackScreen() {
  const params = useLocalSearchParams<{ code?: string; error_description?: string }>();
  const [message, setMessage] = useState("Verifying your email link…");

  useEffect(() => {
    let active = true;
    async function finish() {
      if (params.error_description) {
        setMessage("The verification link could not be completed.");
        Alert.alert("Verification issue", String(params.error_description));
        return;
      }
      if (!supabase || !params.code) {
        setMessage("No verification code was found. Open the newest link from your email.");
        return;
      }
      const { error } = await supabase.auth.exchangeCodeForSession(String(params.code));
      if (!active) return;
      if (error) {
        setMessage("This link may have expired. Request a new verification email.");
        Alert.alert("Verification failed", error.message);
      } else {
        setMessage("Your account is verified. You can now continue.");
        router.replace("/");
      }
    }
    void finish();
    return () => { active = false; };
  }, [params.code, params.error_description]);

  return <View style={styles.page}><ActivityIndicator size="large" color="#C6A04A" /><Text style={styles.text}>{message}</Text></View>;
}
const styles = StyleSheet.create({ page: { flex: 1, alignItems: "center", justifyContent: "center", padding: 28, gap: 18, backgroundColor: "#F7F6F2" }, text: { color: "#343434", fontSize: 16, textAlign: "center", lineHeight: 24 } });
