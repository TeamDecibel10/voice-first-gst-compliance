import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Amount, Button, Card, Chip, Muted, Screen } from "../../../src/components/ui";
import { useShop } from "../../../src/demo/ShopContext";
import { palette } from "../../../src/theme/palette";
import { space } from "../../../src/theme/tokens";
import type { Transaction } from "../../../../../packages/demo-seed/src/types.ts";

const SEGMENTS = ["sale", "purchase", "expense"] as const;

export default function RecordsScreen() {
  const { shop } = useShop();
  const router = useRouter();
  const { t } = useTranslation();
  const [segment, setSegment] = useState<(typeof SEGMENTS)[number]>("sale");
  const rows = useMemo(() => {
    if (!shop) return [];
    return shop.transactions.filter((txn) => txn.type === segment).slice(0, 40);
  }, [shop, segment]);
  if (!shop) return null;
  const total = rows.filter((row) => row.status === "confirmed").reduce((sum, row) => sum + row.totalPaise, 0);

  return (
    <Screen>
      <View style={{ flexDirection: "row", gap: space.sm }}>
        {SEGMENTS.map((item) => (
          <Pressable key={item} onPress={() => setSegment(item)} style={{ flex: 1, minHeight: 48, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: segment === item ? palette.primary : palette.surface, borderWidth: 1, borderColor: palette.border }}>
            <Text style={{ color: segment === item ? palette.onPrimary : palette.onSurface, fontWeight: "600" }}>{t(item === "sale" ? "sales" : item === "purchase" ? "purchases" : "expenses")}</Text>
          </Pressable>
        ))}
      </View>
      <Button label={t("addRecord")} onPress={() => router.push(`/records/new?type=${segment}`)} />
      <Muted>{rows.length} shown · </Muted>
      <Amount paise={total} />
      {rows.map((row) => (
        <RecordRow key={row.id} row={row} party={shop.parties.find((party) => party.id === row.partyId)?.name ?? (row.notes || "Walk-in")} onPress={() => router.push(`/records/${row.id}`)} />
      ))}
    </Screen>
  );
}

function RecordRow({ row, party, onPress }: { row: Transaction; party: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress}>
      <Card>
        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: space.md }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: palette.onSurface }}>{party}</Text>
            <Muted>{row.occurredOn}{row.docNumber ? ` · ${row.docNumber}` : ""}</Muted>
          </View>
          <Amount paise={row.totalPaise} />
        </View>
        <View style={{ flexDirection: "row", gap: space.sm, flexWrap: "wrap" }}>
          <Chip label={row.status} tone={row.status === "confirmed" ? "info" : row.status === "draft" ? "warning" : "danger"} />
          {row.duePaise > 0 ? <Chip label="Unpaid" tone="warning" /> : <Chip label="Paid" tone="info" />}
          {row.source === "voice" ? <Chip label="From voice" tone="info" /> : null}
          {row.source === "scan" ? <Chip label="From scan" tone="info" /> : null}
        </View>
      </Card>
    </Pressable>
  );
}
