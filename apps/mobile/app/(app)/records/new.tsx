import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Button, Card, Field, Muted, Screen, Title } from "../../../src/components/ui";
import { addManualTransaction } from "../../../src/demo/actions";
import { useShop } from "../../../src/demo/ShopContext";
import { palette } from "../../../src/theme/palette";
import { space } from "../../../src/theme/tokens";
import type { Transaction } from "../../../../../packages/demo-seed/src/types.ts";

export default function NewRecordScreen() {
  const params = useLocalSearchParams<{ type?: string }>();
  const type = params.type === "purchase" || params.type === "expense" ? params.type : "sale";
  const { shop, replaceShop } = useShop();
  const router = useRouter();
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [qty, setQty] = useState("1");
  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState<Transaction["paymentMode"]>("upi");
  const [category, setCategory] = useState("General");
  const [error, setError] = useState("");
  if (!shop) return null;
  const matches = shop.items.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()) || item.sku.toLowerCase().includes(query.toLowerCase())).slice(0, 6);
  const selected = matches[0];

  return (
    <Screen>
      <Title>{t("addRecord")}</Title>
      <Muted>{type}</Muted>
      {type === "expense" ? (
        <Field label="Category" value={category} onChangeText={setCategory} />
      ) : (
        <>
          <Field label="Item" value={query} onChangeText={setQuery} placeholder="Search the catalogue" />
          {selected ? <Card><Text style={{ fontWeight: "700" }}>{selected.name}</Text><Muted>{selected.qtyOnHand} in stock</Muted></Card> : <Muted>Type an item name.</Muted>}
          <Field label="Quantity" value={qty} onChangeText={setQty} keyboard="numeric" />
        </>
      )}
      <Field label="Amount (₹)" value={amount} onChangeText={setAmount} keyboard="numeric" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
        {(["cash", "upi", "card", "credit"] as const).map((item) => (
          <Pressable key={item} onPress={() => setMode(item)} style={{ minHeight: 48, paddingHorizontal: 14, borderRadius: 8, justifyContent: "center", backgroundColor: mode === item ? palette.primary : palette.surface, borderWidth: 1, borderColor: palette.border }}>
            <Text style={{ color: mode === item ? palette.onPrimary : palette.onSurface, fontWeight: "600" }}>{item}</Text>
          </Pressable>
        ))}
      </View>
      {error ? <Text style={{ color: palette.danger, fontSize: 16 }}>{error}</Text> : null}
      <Button
        label={t("save")}
        onPress={() => {
          const result = addManualTransaction(shop, {
            type,
            itemId: selected?.id,
            qty: Number(qty) || 1,
            amountRupees: Number(amount),
            mode,
            expenseCategory: category,
            partyId: mode === "credit" ? "party:c0" : "party:walkin",
          });
          if (result.error === "filed_period") {
            setError(t("filedPeriod"));
            return;
          }
          if (result.error) {
            setError("Check the amount and the item.");
            return;
          }
          replaceShop(result.shop);
          router.back();
        }}
      />
      <Button label={t("cancel")} kind="secondary" onPress={() => router.back()} />
    </Screen>
  );
}
