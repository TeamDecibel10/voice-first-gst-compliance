import { Redirect, Slot, usePathname, useRouter } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppShell } from "../../src/components/Shell";
import { useShop } from "../../src/demo/ShopContext";
import { palette } from "../../src/theme/palette";

const TAB_ROOTS = new Set(["/home", "/records", "/stock", "/gst"]);

export default function AppLayout() {
  const { ready, shop } = useShop();
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  if (!ready) return null;
  if (!shop) return <Redirect href="/welcome" />;
  const onTab = TAB_ROOTS.has(pathname);
  const showMic = !onTab && !pathname.startsWith("/assistant");
  return (
    <AppShell>
      <Slot />
      {showMic && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Speak"
          style={[styles.fab, { bottom: insets.bottom + 16 }]}
          onPress={() => router.push("/assistant")}
        >
          <Text style={styles.fabText}>Mic</Text>
        </Pressable>
      )}
    </AppShell>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    right: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: palette.mic,
    alignItems: "center",
    justifyContent: "center",
  },
  fabText: { color: palette.onPrimary, fontWeight: "700", fontSize: 12 },
});
