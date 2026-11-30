import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Banner, Button, Card, Muted, Screen, Title } from "../../../src/components/ui";
import { config } from "../../../src/config";
import { useShop } from "../../../src/demo/ShopContext";
import { palette } from "../../../src/theme/palette";
import { space } from "../../../src/theme/tokens";

export default function SettingsScreen() {
  const { resetDemo, clearDemo, shop } = useShop();
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const [done, setDone] = useState(false);
  return (
    <Screen>
      <Title>{t("settings")}</Title>
      {shop ? <Banner>{t("demoBanner")}</Banner> : null}
      <Card>
        <Muted>Language</Muted>
        <View style={{ flexDirection: "row", gap: space.sm }}>
          {(["en", "hi", "te"] as const).map((lang) => (
            <Pressable key={lang} onPress={() => void i18n.changeLanguage(lang)} style={{ minHeight: 48, paddingHorizontal: 16, borderRadius: 8, justifyContent: "center", backgroundColor: i18n.language === lang ? palette.primary : palette.surface, borderWidth: 1, borderColor: palette.border }}>
              <Text style={{ color: i18n.language === lang ? palette.onPrimary : palette.onSurface, fontWeight: "600" }}>{lang}</Text>
            </Pressable>
          ))}
        </View>
      </Card>
      <Button label="Inbox" kind="secondary" onPress={() => router.push("/inbox")} />
      <Button label={t("scanBill")} kind="secondary" onPress={() => router.push("/bills")} />
      <Button label="Set up a shop (practice)" kind="secondary" onPress={() => router.push("/onboarding")} />
      <Button label={t("parties")} kind="secondary" onPress={() => router.push("/parties")} />
      <Button label={t("reports")} kind="secondary" onPress={() => router.push("/reports")} />
      <Button label={t("insights")} kind="secondary" onPress={() => router.push("/insights")} />
      {shop?.business.id === "own" ? null : (
        <Button
          label={t("resetDemo")}
          onPress={() => {
            void resetDemo().then(() => setDone(true));
          }}
        />
      )}
      {done ? <Muted>{t("resetDone")}</Muted> : null}
      {config.showHandshake ? <Button label={t("handshake")} kind="secondary" onPress={() => router.push("/dev/handshake")} /> : null}
      <Button
        label="Log out"
        kind="secondary"
        onPress={() => {
          void clearDemo().then(() => router.replace("/welcome"));
        }}
      />
      <Muted>Version 0.2.0 · Voice and bill review run in scripted mode until a provider key is set.</Muted>
    </Screen>
  );
}
