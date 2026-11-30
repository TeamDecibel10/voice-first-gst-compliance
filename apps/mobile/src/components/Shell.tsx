import { Href, usePathname, useRouter } from "expo-router";
import { Home, Landmark, Mic, Package, ScrollText } from "lucide-react-native";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { palette } from "../theme/palette";
import { breakpointFor, space } from "../theme/tokens";

const TABS: { href: Href; label: "home" | "records" | "stock" | "gst"; icon: typeof Home }[] = [
  { href: "/home", label: "home", icon: Home },
  { href: "/records", label: "records", icon: ScrollText },
  { href: "/stock", label: "stock", icon: Package },
  { href: "/gst", label: "gst", icon: Landmark },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { width } = useWindowDimensions();
  const mode = breakpointFor(width);
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useTranslation();
  const expanded = mode === "expanded";
  const contentMax = mode === "medium" ? 720 : mode === "expanded" ? 1200 : undefined;

  return (
    <View style={[styles.root, expanded && styles.row, { paddingTop: insets.top }]}>
      {expanded ? <Rail pathname={pathname} onPress={(href) => router.push(href)} /> : null}
      <View style={[styles.main, contentMax ? { maxWidth: contentMax, alignSelf: "center", width: "100%" } : null]}>{children}</View>
      {expanded ? (
        <View style={styles.dock}>
          <Text style={styles.dockTitle}>{t("speak")}</Text>
          <Text style={styles.dockBody}>{t("voiceLater")}</Text>
          <Pressable style={styles.dockButton} onPress={() => router.push("/assistant")}>
            <Text style={styles.dockButtonText}>{t("speak")}</Text>
          </Pressable>
        </View>
      ) : (
        <View style={[styles.tabs, { paddingBottom: Math.max(insets.bottom, 8) }]}>
          {TABS.slice(0, 2).map((tab) => (
            <TabButton key={tab.label} tab={tab} active={pathname.startsWith(String(tab.href))} label={t(tab.label)} onPress={() => router.push(tab.href)} />
          ))}
          <Pressable accessibilityRole="button" accessibilityLabel={t("speak")} style={styles.mic} onPress={() => router.push("/assistant")}>
            <Mic color={palette.onPrimary} size={26} />
          </Pressable>
          {TABS.slice(2).map((tab) => (
            <TabButton key={tab.label} tab={tab} active={pathname.startsWith(String(tab.href))} label={t(tab.label)} onPress={() => router.push(tab.href)} />
          ))}
        </View>
      )}
    </View>
  );
}

function Rail({ pathname, onPress }: { pathname: string; onPress: (href: Href) => void }) {
  const { t } = useTranslation();
  return (
    <View style={styles.rail}>
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const active = pathname.startsWith(String(tab.href));
        return (
          <Pressable key={tab.label} style={[styles.railItem, active && styles.railActive]} onPress={() => onPress(tab.href)}>
            <Icon color={active ? palette.onPrimary : palette.onSurface} size={20} />
            <Text style={[styles.railLabel, active && styles.railLabelActive]}>{t(tab.label)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function TabButton({
  tab,
  active,
  label,
  onPress,
}: {
  tab: (typeof TABS)[number];
  active: boolean;
  label: string;
  onPress: () => void;
}) {
  const Icon = tab.icon;
  return (
    <Pressable accessibilityRole="button" style={styles.tab} onPress={onPress}>
      <Icon color={active ? palette.primary : palette.onSurfaceMuted} size={20} />
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.background },
  row: { flexDirection: "row" },
  main: { flex: 1 },
  tabs: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
    borderTopWidth: 1,
    borderTopColor: palette.divider,
    backgroundColor: palette.surface,
    paddingTop: space.sm,
    minHeight: 64,
  },
  tab: { minWidth: 64, minHeight: 48, alignItems: "center", justifyContent: "center", gap: 2 },
  tabLabel: { fontSize: 12, color: palette.onSurfaceMuted, fontWeight: "600" },
  tabLabelActive: { color: palette.primary },
  mic: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: palette.mic,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -28,
  },
  rail: { width: 220, borderRightWidth: 1, borderRightColor: palette.border, padding: space.lg, gap: space.sm, backgroundColor: palette.surface },
  railItem: { minHeight: 48, borderRadius: 8, paddingHorizontal: space.md, flexDirection: "row", alignItems: "center", gap: space.sm },
  railActive: { backgroundColor: palette.primary },
  railLabel: { fontSize: 16, fontWeight: "600", color: palette.onSurface },
  railLabelActive: { color: palette.onPrimary },
  dock: { width: 360, borderLeftWidth: 1, borderLeftColor: palette.border, padding: space.lg, gap: space.md, backgroundColor: palette.surface },
  dockTitle: { fontSize: 20, fontWeight: "700", color: palette.onSurface },
  dockBody: { fontSize: 16, lineHeight: 24, color: palette.onSurfaceMuted },
  dockButton: { minHeight: 52, borderRadius: 8, backgroundColor: palette.primary, alignItems: "center", justifyContent: "center" },
  dockButtonText: { color: palette.onPrimary, fontWeight: "600", fontSize: 16 },
});
