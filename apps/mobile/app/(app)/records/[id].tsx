import { useLocalSearchParams, useRouter } from "expo-router";
import { Text } from "react-native";
import { useTranslation } from "react-i18next";
import { Amount, Banner, Button, Card, Muted, Screen, Title } from "../../../src/components/ui";
import { addManualTransaction, periodLocked, voidTransaction } from "../../../src/demo/actions";
import { useShop } from "../../../src/demo/ShopContext";
import { palette } from "../../../src/theme/palette";

export default function RecordDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { shop, replaceShop } = useShop();
  const router = useRouter();
  const { t } = useTranslation();
  const txn = shop?.transactions.find((row) => row.id === id);
  if (!shop || !txn) return <Screen><Title>Record not found</Title></Screen>;
  const locked = periodLocked(shop, txn.occurredOn) && txn.status === "confirmed";
  const party = shop.parties.find((row) => row.id === txn.partyId)?.name ?? "Walk-in";

  return (
    <Screen>
      <Title>{party}</Title>
      <Muted>{txn.occurredOn} · {txn.type} · {txn.status}</Muted>
      <Amount paise={txn.totalPaise} />
      {txn.docNumber ? <Muted>{txn.docNumber}</Muted> : null}
      {locked ? <Banner>{t("filedPeriod")}</Banner> : null}
      <Card>
        {txn.lines.map((line) => (
          <Text key={line.id} style={{ fontSize: 16, lineHeight: 24, color: palette.onSurface }}>{line.qty} × {line.description}</Text>
        ))}
        {txn.lines.length === 0 ? <Muted>{txn.notes || txn.expenseCategory || "Amount only"}</Muted> : null}
      </Card>
      {txn.status === "confirmed" && !locked ? (
        <Button
          label="Cancel this entry"
          kind="secondary"
          onPress={() => {
            const result = voidTransaction(shop, txn.id);
            if (!result.error) {
              replaceShop(result.shop);
              router.back();
            }
          }}
        />
      ) : null}
      {locked ? (
        <Button
          label={t("lateEntry")}
          onPress={() => {
            const result = addManualTransaction(shop, {
              type: txn.type === "purchase" || txn.type === "expense" ? txn.type : "sale",
              amountRupees: txn.totalPaise / 100,
              mode: txn.paymentMode,
              occurredOn: txn.occurredOn,
              note: "Late entry",
              lateEntry: true,
            });
            if (!result.error) replaceShop(result.shop);
          }}
        />
      ) : null}
    </Screen>
  );
}
