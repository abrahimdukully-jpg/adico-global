import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerStyle: { backgroundColor: "#ffffff" }, headerTintColor: "#15233d", headerTitleStyle: { fontWeight: "700" }, contentStyle: { backgroundColor: "#f6f8fb" } }}>
        <Stack.Screen name="index" options={{ title: "ADICo Global" }} />
        <Stack.Screen name="auth" options={{ title: "Account", headerBackTitle: "Back" }} />
        <Stack.Screen name="auth/callback" options={{ title: "Verify account", headerBackVisible: false }} />
        <Stack.Screen name="catalogue" options={{ title: "Product catalogue" }} />
        <Stack.Screen name="retailer" options={{ title: "Retailer network" }} />
      </Stack>
    </>
  );
}
