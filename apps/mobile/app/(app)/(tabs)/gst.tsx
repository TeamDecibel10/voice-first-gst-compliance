import { useRouter } from "expo-router";
import { Text } from "react-native";
import { useTranslation } from "react-i18next";
import { Amount, Banner, Button, Card, Muted, Screen, Title } from "../../../src/components/ui";
import { quarterFigures } from "../../../src/demo/actions";
import { useShop } from "../../../src/demo/ShopContext";
import { cmp08DueDate, daysBetween, formatINR, periodKeyOf, todayIst } from "../../../../../packages/gst-core/src/index.ts";
import { palette } from "../../../src/theme/palette";

export default function GstScreen() {
  const { shop } = useShop();
  const router = useRouter();
  const { t } = useTranslation();
  if (!shop) return null;
  const today = todayIst();
  const period = periodKeyOf(today);
  const figures = quarterFigures(shop, period);
  const due = cmp08DueDate(period);
  const history = shop.returns.filter((row) => row.status === "filed");

  return (
    <Screen>
      <Title>{t("gst")}</Title>
      <Banner tone="info">{shop.business.tradeName} · {shop.business.scheme} · {shop.business.gstin || "No GSTIN"}</Banner>
      {shop.business.scheme === "regular" ? (
        <Card>
          <Text style={{ fontSize: 18, fontWeight: "700", color: palette.onSurface }}>Monthly GST (GSTR-1 and GSTR-3B)</Text>
          <Muted>Tax invoices, outward supplies, and input credit.</Muted>
          <Button label="Open regular returns" onPress={() => router.push("/gst/regular")} />
        </Card>
      ) : (
        <Card>
          <Text style={{ fontSize: 18, fontWeight: "700", color: palette.onSurface }}>Quarterly GST payment (CMP-08)</Text>
          <Muted>{period} · due {due} · {Math.max(0, daysBetween(today, due))} days left</Muted>
          <Amount paise={figures.totalPayablePaise} />
          <Muted>Sales taxable so far</Muted>
          <Amount paise={figures.taxablePaise} />
          <Button label={t("practiceFiling")} onPress={() => router.push(`/gst/return/${period}`)} />
          <Muted>{t("nothingSent")}</Muted>
        </Card>
      )}
      <Card>
        <Text style={{ fontWeight: "700", fontSize: 16 }}>History</Text>
        {history.map((row) => (
          <Text key={row.id} style={{ fontSize: 16, lineHeight: 24, color: palette.onSurface }}>
            {row.returnType} {row.periodKey} · {row.isPractice ? "Filed (practice)" : "Filed"} · {row.arn}
          </Text>
        ))}
      </Card>
      <Card>
        <Text style={{ fontWeight: "700" }}>Supplier-reported purchases</Text>
        {shop.supplierReported.map((row) => (
          <Text key={row.invoiceNo} style={{ fontSize: 16, lineHeight: 24 }}>{row.invoiceNo} · {formatINR(row.totalPaise)} · {row.note}</Text>
        ))}
      </Card>
      <Button label="Regular returns (GSTR-1 and GSTR-3B)" kind="secondary" onPress={() => router.push("/gst/regular")} />
      <Muted>{t("guidance")}</Muted>
    </Screen>
  );
}
