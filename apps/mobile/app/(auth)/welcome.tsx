import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Banner, Button, Muted, Screen, Title } from "../../src/components/ui";
import { config } from "../../src/config";
import { useShop } from "../../src/demo/ShopContext";
import { palette } from "../../src/theme/palette";
import { space } from "../../src/theme/tokens";

export default function WelcomeScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { startDemo } = useShop();
  const configured = config.supabaseConfigured;

  return (
    <Screen>
      <View style={{ paddingTop: insets.top, gap: space.lg }}>
        <Pressable
          style={{ alignSelf: "flex-end", backgroundColor: palette.surface, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: palette.border }}
          onPress={() => {
            const order = ["en", "hi", "te"];
            const next = order[(order.indexOf(i18n.language) + 1) % order.length] ?? "en";
            void i18n.changeLanguage(next);
          }}
        >
          <Text style={{ fontWeight: "600", color: palette.onSurface }}>English / हिन्दी / తెలుగు</Text>
        </Pressable>
        <View style={{ alignSelf: "center", width: 96, height: 96, borderRadius: 16, backgroundColor: palette.surfaceVariant, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontWeight: "700", color: palette.onSurface }}>GST</Text>
        </View>
        <Title>{t("appName")}</Title>
        <Text style={{ fontSize: 20, lineHeight: 28, fontWeight: "700", color: palette.onSurface }}>{t("promise")}</Text>
        <Muted>{t("promiseDetail")}</Muted>
        {configured ? null : <Banner>{t("runningWithoutSecrets")}</Banner>}
        <Button label={t("logIn")} disabled={!configured} onPress={() => router.push("/login")} />
        <Button label={t("signUp")} kind="secondary" disabled={!configured} onPress={() => router.push("/signup")} />
        <Button
          label={t("tryDemo")}
          kind="demo"
          onPress={() => {
            void startDemo().then(() => router.replace("/home"));
          }}
        />
        <Button label={t("setupShop")} kind="secondary" onPress={() => router.push("/setup")} />
        {config.showHandshake ? <Button label={t("handshake")} kind="secondary" onPress={() => router.push("/dev/handshake")} /> : null}
        <Muted>Need setup help? {config.supportEmail || "support@example.com"}</Muted>
      </View>
    </Screen>
  );
}
