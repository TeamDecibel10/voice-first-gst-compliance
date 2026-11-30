import { Href, useRouter } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { isSpokenYes } from "../../../../packages/assistant/src/index.ts";
import { Button, Card, Field, Muted, Screen, Title } from "../../src/components/ui";
import { addManualTransaction, addReminder, addStockedPurchase, addStockedSale, adjustStock, voidTransaction } from "../../src/demo/actions";
import { useShop } from "../../src/demo/ShopContext";
import { palette } from "../../src/theme/palette";
import type { ShopSnapshot } from "../../../../packages/demo-seed/src/types.ts";
import { runTurn, type PendingAction } from "../../src/voice/turn";

function applyAction(shop: ShopSnapshot, action: PendingAction, via: "voice" | "tap", invoice: string): { shop: ShopSnapshot; reply: string; done: boolean } {
  if (action.tier >= 2 && via === "voice") {
    return { shop, reply: "Tap Approve. Saying yes does not delete a sale.", done: false };
  }
  if (action.kind === "sale") {
    const saved = addStockedSale(shop, { id: action.id, lines: action.lines, mode: action.mode, source: "voice" });
    if (saved.error) return { shop, reply: "That quarter is already filed, so this sale was not saved.", done: false };
    return { shop: saved.shop, reply: `Saved. ${action.summary}.`, done: true };
  }
  if (action.kind === "expense") {
    const saved = addManualTransaction(shop, { type: "expense", amountRupees: action.rupees, mode: "cash", expenseCategory: action.category, source: "voice" });
    if (saved.error) return { shop, reply: "The expense was not saved.", done: false };
    return { shop: saved.shop, reply: `Saved. ${action.summary}.`, done: true };
  }
  if (action.kind === "purchase") {
    const number = invoice.trim();
    if (!number) return { shop, reply: "Type the supplier invoice number before saving.", done: false };
    const saved = addStockedPurchase(shop, {
      id: action.id,
      itemId: action.itemId,
      qty: action.qty,
      totalPaise: action.rupees * 100,
      partyId: action.partyId,
      invoiceNo: number,
      source: "voice",
    });
    if (saved.error === "duplicate") return { shop, reply: "That invoice number is already in your purchases.", done: false };
    return { shop: saved.shop, reply: `Saved. ${action.summary}. Invoice ${number}.`, done: true };
  }
  if (action.kind === "reminder") return { shop: addReminder(shop, action.title), reply: "Saved. The reminder is in your inbox.", done: true };
  if (action.kind === "adjust") {
    const saved = adjustStock(shop, action.itemId, -action.qty);
    if (saved.error) return { shop, reply: "That item was not found.", done: false };
    return { shop: saved.shop, reply: `Saved. ${action.summary}.`, done: true };
  }
  const saved = voidTransaction(shop, action.txnId);
  if (saved.error) return { shop, reply: "That sale could not be deleted. A filed quarter stays locked.", done: false };
  return { shop: saved.shop, reply: "Deleted. The stock from that sale is back.", done: true };
}

export default function AssistantScreen() {
  const { shop, replaceShop } = useShop();
  const router = useRouter();
  const [text, setText] = useState("");
  const [reply, setReply] = useState("Type what you would say. With no speech key, the words stay on screen.");
  const [lastReply, setLastReply] = useState("");
  const [pending, setPending] = useState<PendingAction[]>([]);
  const [armed, setArmed] = useState<string | null>(null);
  const [invoice, setInvoice] = useState("");
  if (!shop) return null;

  const commit = (action: PendingAction, via: "voice" | "tap") => {
    const saved = applyAction(shop, action, via, invoice);
    if (action.tier >= 2 && via === "voice") setArmed(action.id);
    if (saved.done) {
      replaceShop(saved.shop);
      setPending((rows) => rows.filter((row) => row.id !== action.id));
      setArmed(null);
      setInvoice("");
    }
    setReply(saved.reply);
  };

  const ask = () => {
    const said = text.trim();
    if (!said) return;
    if (isSpokenYes(said) && pending.length) {
      const tier2 = pending.find((row) => row.tier >= 2);
      if (tier2) {
        setArmed(tier2.id);
        setReply("Tap Approve. Saying yes does not delete a sale.");
        setText("");
        return;
      }
      let current = shop;
      let message = "";
      const left: PendingAction[] = [];
      for (const action of pending) {
        const saved = applyAction(current, action, "voice", invoice);
        message = saved.reply;
        if (!saved.done) {
          left.push(action);
          break;
        }
        current = saved.shop;
      }
      replaceShop(current);
      setPending(left);
      setReply(message);
      setText("");
      return;
    }
    const result = runTurn(shop, said, pending);
    const nextReply = /\brepeat\b|phir se|malli/.test(said.toLowerCase()) ? lastReply || reply : result.reply;
    setLastReply(nextReply);
    setReply(nextReply);
    setPending(result.pending);
    setArmed(null);
    setText("");
    if (result.navigate) router.push(result.navigate as Href);
  };

  return (
    <Screen>
      <Title>Decibel</Title>
      <Muted>Scripted assistant. No speech key, so type the words. A sale is saved only after yes.</Muted>
      <Card>
        <Text style={{ fontSize: 16, lineHeight: 24, color: palette.onSurface }}>{reply}</Text>
      </Card>
      {pending.map((action) => (
        <Card key={action.id}>
          <Text style={{ fontSize: 16, fontWeight: "700", color: palette.onSurface }}>{action.summary}</Text>
          <Muted>{action.tier === 1 ? "Say yes or tap Yes, save." : "Tap Approve. A spoken yes is not enough."}</Muted>
          {action.kind === "purchase" ? <Field label="Supplier invoice number" value={invoice} onChangeText={setInvoice} placeholder="DTA-2627-1186" /> : null}
          <Button
            label={action.tier === 1 ? "Yes, save" : "Approve"}
            kind={armed === action.id ? "demo" : "primary"}
            onPress={() => commit(action, "tap")}
          />
          <Button label="Cancel" kind="secondary" onPress={() => setPending((rows) => rows.filter((row) => row.id !== action.id))} />
        </Card>
      ))}
      <Field label="What would you say?" value={text} onChangeText={setText} placeholder="Sold 2 boAt earphones for 760 cash" />
      <Button label="Ask" onPress={ask} />
      <Button label="Type the form instead" kind="secondary" onPress={() => router.push("/records/new")} />
    </Screen>
  );
}
