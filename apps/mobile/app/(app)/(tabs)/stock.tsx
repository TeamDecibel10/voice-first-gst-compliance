import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Amount, Card, Chip, Muted, Screen, Title } from "../../../src/components/ui";
import { useShop } from "../../../src/demo/ShopContext";
import { palette } from "../../../src/theme/palette";
import { space } from "../../../src/theme/tokens";

export default function StockScreen() {
  const { shop } = useShop();
  const router = useRouter();
  const { t } = useTranslation();
  const [filter, setFilter] = useState<"all" | "low" | "out">("all");
  const rows = useMemo(() => {
    if (!shop) return [];
    return shop.items.filter((item) => {
      if (filter === "low") return item.qtyOnHand > 0 && item.qtyOnHand <= item.reorderLevel;
      if (filter === "out") return item.qtyOnHand <= 0;
      return true;
    });
  }, [shop, filter]);
  if (!shop) return null;
  const value = shop.items.reduce((sum, item) => sum + Math.max(0, item.qtyOnHand) * item.avgCostPaise, 0);
  const low = shop.items.filter((item) => item.qtyOnHand > 0 && item.qtyOnHand <= item.reorderLevel).length;
  const out = shop.items.filter((item) => item.qtyOnHand <= 0).length;

  return (
    <Screen>
      <Title>{t("stock")}</Title>
      <Card>
        <Muted>{shop.items.length} items</Muted>
        <Amount paise={Math.round(value)} />
        <View style={{ flexDirection: "row", gap: space.sm, flexWrap: "wrap" }}>
          <Chip label={`${low} low`} tone="warning" />
          <Chip label={`${out} out`} tone="danger" />
        </View>
      </Card>
      <View style={{ flexDirection: "row", gap: space.sm }}>
        {(["all", "low", "out"] as const).map((item) => (
          <Pressable key={item} onPress={() => setFilter(item)} style={{ minHeight: 48, paddingHorizontal: 16, borderRadius: 999, justifyContent: "center", backgroundColor: filter === item ? palette.primary : palette.surface, borderWidth: 1, borderColor: palette.border }}>
            <Text style={{ color: filter === item ? palette.onPrimary : palette.onSurface, fontWeight: "600" }}>{item}</Text>
          </Pressable>
        ))}
      </View>
      {rows.slice(0, 40).map((item) => (
        <Pressable key={item.id} onPress={() => router.push(`/stock/${encodeURIComponent(item.id)}`)}>
          <Card>
            <View style={{ flexDirection: "row", justifyContent: "space-between", gap: space.md }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontWeight: "700", color: palette.onSurface }}>{item.name}</Text>
                <Muted>{item.sku}</Muted>
              </View>
              <Text style={{ fontSize: 20, fontWeight: "700", color: item.qtyOnHand <= 0 ? palette.danger : palette.onSurface }}>{item.qtyOnHand}</Text>
            </View>
            {item.qtyOnHand <= 0 ? <Chip label="Out of stock" tone="danger" /> : item.qtyOnHand <= item.reorderLevel ? <Chip label="Low stock" tone="warning" /> : <Chip label="Healthy" tone="info" />}
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}
