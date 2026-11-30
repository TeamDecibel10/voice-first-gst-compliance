import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { sampleBill } from "../../../../../packages/assistant/src/index.ts";
import { Amount, Button, Card, Chip, Muted, Screen, Title } from "../../../src/components/ui";
import { addManualTransaction, addStockedPurchase, attachDocument } from "../../../src/demo/actions";
import { useShop } from "../../../src/demo/ShopContext";
import { palette } from "../../../src/theme/palette";

export default function BillReviewScreen() {
  const { sampleId } = useLocalSearchParams<{ sampleId: string }>();
  const bill = sampleBill(String(sampleId));
  const { shop, replaceShop } = useShop();
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [saved, setSaved] = useState("");
  if (!bill || !shop) return null;
  const item = bill.lines[0]?.sku ? shop.items.find((row) => row.sku === bill.lines[0]?.sku) : undefined;

  const save = () => {
    if (bill.outcome === "retake" || bill.outcome === "duplicate" || bill.outcome === "split") return;
    if (bill.questions.length && !checked) {
      setSaved("Confirm the unclear lines first.");
      return;
    }
    if (bill.outcome === "attachment") {
      replaceShop(attachDocument(shop, bill.title, bill.note));
      setSaved("Attached. No purchase was created.");
      return;
    }
    if (bill.outcome === "expense") {
      const next = addManualTransaction(shop, {
        type: "expense",
        amountRupees: bill.totalPaise / 100,
        mode: "upi",
        expenseCategory: bill.title.includes("electric") ? "Electricity" : "Shop",
        note: bill.invoiceNo ?? bill.title,
        source: "scan",
      });
      if (next.error || !next.shop) {
        setSaved("The expense was not saved.");
        return;
      }
      replaceShop(attachDocument(next.shop, bill.title, bill.note));
      setSaved("Saved as an expense. The bill is attached.");
      return;
    }
    if (!item) {
      setSaved("This sample item is not in the shop catalogue.");
      return;
    }
    const party = shop.parties.find((row) => row.name === bill.partyName);
    const next = addStockedPurchase(shop, {
      id: `scan:${bill.id}:${Date.now()}`,
      itemId: item.id,
      qty: bill.lines[0]?.qty ?? 1,
      totalPaise: bill.totalPaise,
      partyId: party?.id ?? null,
      invoiceNo: bill.invoiceNo ?? `KACHHA-${Date.now()}`,
      source: "scan",
      kind: bill.outcome === "purchase_return" ? "purchase_return" : "purchase",
    });
    if (next.error === "duplicate") {
      setSaved("That invoice is already recorded.");
      return;
    }
    replaceShop(attachDocument(next.shop, bill.title, bill.note));
    setSaved(bill.outcome === "purchase_return" ? "Purchase return saved. Stock went down." : "Purchase saved. Stock went up. The bill is attached.");
  };

  return (
    <Screen>
      <Title>{bill.title}</Title>
      <Muted>{bill.style} · {bill.partyName}</Muted>
      <Card>
        <Text style={{ fontSize: 16, lineHeight: 24, color: palette.onSurface }}>{bill.note}</Text>
        {bill.invoiceNo ? <Muted>Invoice {bill.invoiceNo}</Muted> : null}
        {bill.lines.map((line) => (
          <Text key={line.description} style={{ fontSize: 16, lineHeight: 24, color: palette.onSurface }}>
            {line.qty} × {line.description}
          </Text>
        ))}
        {bill.totalPaise ? <Amount paise={bill.totalPaise} /> : null}
        {bill.lines.some((line) => line.confidence === "low") ? <Chip label="Check this line" tone="warning" /> : null}
      </Card>
      {bill.questions.map((question) => (
        <Card key={question}><Text style={{ fontSize: 16, lineHeight: 24, color: palette.onSurface }}>{question}</Text></Card>
      ))}
      {bill.outcome === "duplicate" ? <Chip label="Already recorded" tone="danger" /> : null}
      {bill.outcome === "retake" ? <Chip label="Take the photo again" tone="warning" /> : null}
      {bill.questions.length ? <Button label={checked ? "Unclear lines checked" : "The unclear lines are correct"} kind="secondary" onPress={() => setChecked(true)} /> : null}
      {bill.outcome === "retake" || bill.outcome === "duplicate" || bill.outcome === "split" ? null : <Button label="Save" onPress={save} />}
      <Button label="Type this bill instead" kind="secondary" onPress={() => router.push("/records/new?type=purchase")} />
      {saved ? <Muted>{saved}</Muted> : null}
    </Screen>
  );
}
