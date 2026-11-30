import { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, ViewStyle } from "react-native";
import { palette } from "../theme/palette";
import { radius, space } from "../theme/tokens";

export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  if (!scroll) return <View style={styles.screen}>{children}</View>;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

export function Title({ children }: { children: ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Muted({ children }: { children: ReactNode }) {
  return <Text style={styles.muted}>{children}</Text>;
}

export function Amount({ paise, light = false }: { paise: number; light?: boolean }) {
  const negative = paise < 0;
  const abs = Math.abs(Math.trunc(paise));
  const rupees = Math.floor(abs / 100);
  const text = `${negative ? "-" : ""}₹${group(rupees)}`;
  return <Text style={[styles.amount, light && styles.amountLight]}>{text}</Text>;
}

function group(n: number): string {
  const s = String(n);
  if (s.length <= 3) return s;
  return s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + s.slice(-3);
}

export function Button({
  label,
  onPress,
  kind = "primary",
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  kind?: "primary" | "secondary" | "demo";
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, kind === "secondary" && styles.secondary, kind === "demo" && styles.demo, disabled && styles.disabled]}
    >
      <Text style={[styles.buttonLabel, kind !== "primary" && styles.buttonLabelDark, disabled && styles.buttonLabelMuted]}>{label}</Text>
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Chip({ label, tone = "neutral" }: { label: string; tone?: "neutral" | "info" | "warning" | "danger" }) {
  return (
    <View style={[styles.chip, tone === "info" && styles.chipInfo, tone === "warning" && styles.chipWarn, tone === "danger" && styles.chipDanger]}>
      <Text style={styles.chipText}>{label}</Text>
    </View>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  keyboard = "default",
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  keyboard?: "default" | "numeric" | "email-address";
  placeholder?: string;
}) {
  return (
    <View style={{ gap: space.xs }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboard}
        placeholder={placeholder}
        placeholderTextColor={palette.onSurfaceMuted}
        style={styles.input}
      />
    </View>
  );
}

export function Banner({ children, tone = "demo" }: { children: ReactNode; tone?: "demo" | "info" }) {
  return (
    <View style={[styles.banner, tone === "info" && styles.bannerInfo]}>
      <Text style={styles.bannerText}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  scroll: { padding: space.lg, gap: space.lg, paddingBottom: space.xxxl },
  title: { fontSize: 24, lineHeight: 32, fontWeight: "700", color: palette.onSurface },
  muted: { fontSize: 16, lineHeight: 24, color: palette.onSurfaceMuted },
  amount: { fontSize: 22, lineHeight: 28, fontWeight: "700", color: palette.onSurface, fontVariant: ["tabular-nums"] },
  amountLight: { color: palette.onPrimary },
  button: {
    minHeight: 52,
    borderRadius: radius.sm,
    backgroundColor: palette.primary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: space.lg,
  },
  secondary: { backgroundColor: palette.surface, borderWidth: 1.5, borderColor: palette.primary },
  demo: { backgroundColor: palette.demoBanner },
  disabled: { opacity: 0.45 },
  buttonLabel: { color: palette.onPrimary, fontSize: 16, fontWeight: "600" },
  buttonLabelDark: { color: palette.onSurface },
  buttonLabelMuted: { color: palette.onSurfaceMuted },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: palette.border,
    padding: space.lg,
    gap: space.sm,
  },
  chip: { alignSelf: "flex-start", borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: palette.surfaceVariant },
  chipInfo: { backgroundColor: palette.successContainer },
  chipWarn: { backgroundColor: palette.warningContainer },
  chipDanger: { backgroundColor: palette.dangerContainer },
  chipText: { fontSize: 12, fontWeight: "600", color: palette.onSurface },
  fieldLabel: { fontSize: 14, fontWeight: "600", color: palette.onSurface },
  input: {
    minHeight: 52,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: palette.divider,
    backgroundColor: palette.surfaceVariant,
    paddingHorizontal: space.md,
    fontSize: 16,
    color: palette.onSurface,
  },
  banner: { backgroundColor: palette.demoBanner, borderRadius: radius.sm, padding: space.md },
  bannerInfo: { backgroundColor: palette.info },
  bannerText: { color: palette.onDemoBanner, fontSize: 14, fontWeight: "600", lineHeight: 20 },
});
