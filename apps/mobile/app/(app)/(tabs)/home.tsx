import { useRouter } from "expo-router";
import { Bell, UserRound } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Amount, Banner, Button, Card, Chip, Muted, Screen, Title } from "../../../src/components/ui";
import { quarterFigures, sumType } from "../../../src/demo/actions";
import { useShop } from "../../../src/demo/ShopContext";
import { palette } from "../../../src/theme/palette";
import { space } from "../../../src/theme/tokens";
import { periodKeyOf, todayIst, cmp08DueDate, daysBetween, formatINR } from "../../../../../packages/gst-core/src/index.ts";

export default function HomeScreen() {
  const { shop } = useShop();
  const router = useRouter();
  const { t } = useTranslation();
  if (!shop) return null;
  const today = todayIst();
  const period = periodKeyOf(today);
  const due = cmp08DueDate(period);
  const figures = quarterFigures(shop, period);
  const low = shop.items.filter((item) => item.qtyOnHand > 0 && item.qtyOnHand <= item.reorderLevel).length;
  const drafts = shop.transactions.filter((txn) => txn.status === "draft").length;
  const blurry = shop.documents.filter((doc) => doc.status === "needs_retake").length;

  return (
    <Screen>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: space.md }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 18, fontWeight: "700", color: palette.onSurface }}>{shop.business.tradeName}</Text>
          <Muted>GSTIN verified</Muted>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Inbox" onPress={() => router.push("/inbox")} style={{ minWidth: 48, minHeight: 48, alignItems: "center", justifyContent: "center" }}>
          <Bell color={palette.onSurface} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Menu" onPress={() => router.push("/settings")} style={{ minWidth: 48, minHeight: 48, alignItems: "center", justifyContent: "center" }}>
          <UserRound color={palette.onSurface} />
        </Pressable>
      </View>
      {shop.business.id === "own" ? null : <Banner>{t("demoBanner")}</Banner>}
      <Title>{t("goodDay", { name: shop.business.ownerName })}</Title>
      <Card>
        <Muted>{t("tapAndSpeak")}</Muted>
        <Text style={{ fontSize: 16, lineHeight: 24, color: palette.onSurface }}>"Sold 2 chargers for ₹1,000"</Text>
        <Button label={t("speak")} onPress={() => router.push("/assistant")} />
        <Muted>{t("voiceLater")}</Muted>
      </Card>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
        <Chip label={t("recordSale")} />
        <Pressable onPress={() => router.push("/bills")}><Chip label={t("scanBill")} /></Pressable>
        <Pressable onPress={() => router.push("/insights")}><Chip label={t("today")} /></Pressable>
      </View>
      <Card>
        <Text style={{ fontWeight: "700", fontSize: 16 }}>{t("today")}</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.lg }}>
          <View style={{ minWidth: 120 }}><Muted>{t("sales")}</Muted><Amount paise={sumType(shop, "sale", today)} /></View>
          <View style={{ minWidth: 120 }}><Muted>{t("purchases")}</Muted><Amount paise={sumType(shop, "purchase", today)} /></View>
          <View style={{ minWidth: 120 }}><Muted>{t("expenses")}</Muted><Amount paise={sumType(shop, "expense", today)} /></View>
        </View>
      </Card>
      <Card>
        <Text style={{ fontWeight: "700", fontSize: 16 }}>{t("needsAttention")}</Text>
        <Text style={{ fontSize: 16, lineHeight: 24 }}>Quarterly GST due {due} · {Math.max(0, daysBetween(today, due))} days · tax so far {formatINR(figures.totalPayablePaise)}</Text>
        {drafts > 0 ? <Text style={{ fontSize: 16, lineHeight: 24 }}>{drafts} entry waiting for confirmation</Text> : null}
        {blurry > 0 ? <Text style={{ fontSize: 16, lineHeight: 24 }}>{blurry} bill needs a clearer photo</Text> : null}
        {low > 0 ? <Text style={{ fontSize: 16, lineHeight: 24 }}>{low} items running low</Text> : null}
        <Button label={t("prepareReturn")} onPress={() => router.push(`/gst/return/${period}`)} />
      </Card>
    </Screen>
  );
}
