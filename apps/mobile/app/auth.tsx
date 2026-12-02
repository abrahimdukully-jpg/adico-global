import { useState } from "react";
import { Link, router } from "expo-router";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

const navy = "#343434";
const red = "#C6A04A";
const redirectTo = "adicoglobal://auth/callback";

export default function AuthScreen() {
  const [mode, setMode] = useState<"signin" | "signup" | "reset">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [country, setCountry] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!supabase || !isSupabaseConfigured) {
      Alert.alert("Setup required", "The app's secure connection is not configured yet. Please try again later.");
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      Alert.alert("Check your email", "Enter a valid email address.");
      return;
    }
    if (mode !== "reset" && password.length < 8) {
      Alert.alert("Password too short", "Use at least 8 characters.");
      return;
    }
    if (mode === "signup" && country.trim().length < 2) {\n      Alert.alert("Country required", "Enter the country where you plan to operate.");\n      return;\n    }\n    if (mode === "signup" && fullName.trim().length < 2) {
      Alert.alert("Name required", "Enter your full name.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { emailRedirectTo: redirectTo, data: { full_name: fullName.trim(), country_of_operation: country.trim() } },
        });
        if (error) throw error;
        Alert.alert("Check your email", "We have requested an email confirmation. Open the verification link on this device to activate your ADICo Global account. Retailer access remains subject to ADICo approval.");
        setMode("signin");
      } else if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) throw error;
        router.replace("/");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo });
        if (error) throw error;
        Alert.alert("Password reset email sent", "If an account exists for this address, a reset link will be sent.");
        setMode("signin");
      }
    } catch (error) {
      Alert.alert("Unable to continue", error instanceof Error ? error.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <View style={styles.brand}><Text style={styles.brandText}>AD</Text></View>
        <Text style={styles.eyebrow}>ADICO GLOBAL ACCOUNT</Text>
        <Text style={styles.title}>{mode === "signup" ? "Create your account" : mode === "reset" ? "Reset your password" : "Welcome back"}</Text>
        <Text style={styles.subtitle}>{mode === "signup" ? "Register to access the ADICo Global retailer network." : mode === "reset" ? "We will send a password reset link to your email." : "Sign in to continue to ADICo Global."}</Text>
        {mode === "signup" && <>
          <Text style={styles.label}>Full name</Text>
          <TextInput value={fullName} onChangeText={setFullName} placeholder="Your full name" autoCapitalize="words" style={styles.input} />
          <Text style={styles.label}>Country of operation</Text>
          <View style={styles.countryRow}>
            <Pressable onPress={() => setCountry("LR")} style={[styles.country, country === "LR" && styles.countryActive]}><Text style={[styles.countryText, country === "LR" && styles.countryTextActive]}>Liberia</Text></Pressable>
            <Pressable onPress={() => setCountry("NO")} style={[styles.country, country === "NO" && styles.countryActive]}><Text style={[styles.countryText, country === "NO" && styles.countryTextActive]}>Norway</Text></Pressable>
          </View>
          <Text style={styles.note}>New registrations are retailer accounts by default. Submission does not mean retailer approval. Additional countries will be enabled as local operations become ready.</Text>
        </>}
        <Text style={styles.label}>Email address</Text>
        <TextInput value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} style={styles.input} />
        {mode !== "reset" && <>
          <Text style={styles.label}>Password</Text>
          <TextInput value={password} onChangeText={setPassword} placeholder="At least 8 characters" secureTextEntry autoCapitalize="none" style={styles.input} />
        </>}
        <Pressable disabled={busy} onPress={submit} style={[styles.button, busy && styles.disabled]}>
          <Text style={styles.buttonText}>{busy ? "Please wait…" : mode === "signup" ? "Create account" : mode === "reset" ? "Send reset link" : "Sign in"}</Text>
        </Pressable>
        {mode === "signin" && <Pressable onPress={() => setMode("reset")}><Text style={styles.link}>Forgot password?</Text></Pressable>}
        <Pressable onPress={() => setMode(mode === "signup" ? "signin" : "signup")}><Text style={styles.link}>{mode === "signup" ? "Already have an account? Sign in" : "New to ADICo Global? Create an account"}</Text></Pressable>
        <Link href="/" style={styles.back}>← Back to home</Link>
        <Text style={styles.foot}>ADICo Global · Connecting People. Creating Opportunities.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#F7F6F2" },
  page: { padding: 24, paddingTop: 30, paddingBottom: 48, gap: 12 },
  brand: { width: 56, height: 56, borderRadius: 28, backgroundColor: navy, borderBottomWidth: 4, borderWidth: 2, borderColor: red, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  brandText: { color: "#fff", fontWeight: "900", fontSize: 23 },
  eyebrow: { color: red, fontWeight: "800", fontSize: 11, letterSpacing: 1.1 },
  title: { color: navy, fontSize: 30, fontWeight: "800" },
  subtitle: { color: "#777773", lineHeight: 22, marginBottom: 8 },
  label: { color: navy, fontWeight: "700", marginTop: 6 },
  input: { backgroundColor: "#fff", borderColor: "#DED9CC", borderWidth: 1, borderRadius: 10, padding: 14, color: navy },
  countryRow: { flexDirection: "row", gap: 10 },
  country: { flex: 1, borderWidth: 1, borderColor: "#dbe2ec", backgroundColor: "#fff", borderRadius: 10, padding: 13, alignItems: "center" },
  countryActive: { borderColor: navy, backgroundColor: "#EEECE5" },
  countryText: { color: "#526176", fontWeight: "700" },
  countryTextActive: { color: navy },
  note: { color: "#777773", fontSize: 12, lineHeight: 18 },
  button: { backgroundColor: red, borderRadius: 11, padding: 16, alignItems: "center", marginTop: 8 },
  disabled: { opacity: 0.6 },
  buttonText: { color: "#fff", fontWeight: "800" },
  link: { color: navy, fontWeight: "700", textAlign: "center", padding: 8 },
  back: { color: "#64748b", textAlign: "center", padding: 8 },
  foot: { color: "#8B877D", fontSize: 11, textAlign: "center", marginTop: 18 },
});
