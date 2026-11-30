import { useLocalSearchParams } from "expo-router";
import { Text } from "react-native";
import { Amount, Card, Muted, Screen, Title } from "../../../src/components/ui";
import { useShop } from "../../../src/demo/ShopContext";
import { palette } from "../../../src/theme/palette";

export default function ItemScreen() {
  const { itemId } = useLocalSearchParams<{ itemId: string }>();
  const { shop } = useShop();
  const item = shop?.items.find((row) => row.id === decodeURIComponent(itemId ?? ""));
  if (!item || !shop) return <Screen><Title>Item not found</Title></Screen>;
  const moves = shop.transactions.filter((txn) => txn.lines.some((line) => line.itemId === item.id)).slice(0, 12);
  return (
    <Screen>
      <Title>{item.name}</Title>
      <Muted>{item.sku} · {item.hsn}</Muted>
      <Card>
        <Muted>On hand</Muted>
        <Text style={{ fontSize: 28, fontWeight: "700", color: palette.onSurface }}>{item.qtyOnHand} {item.unit}</Text>
        <Muted>Selling price</Muted>
        <Amount paise={item.salePricePaise} />
        <Muted>Average cost</Muted>
        <Amount paise={item.avgCostPaise} />
      </Card>
      <Title>Recent movements</Title>
      {moves.map((txn) => (
        <Card key={txn.id}>
          <Text style={{ fontWeight: "600" }}>{txn.type} · {txn.occurredOn}</Text>
          <Muted>{txn.docNumber ?? txn.supplierInvoiceNo ?? txn.status}</Muted>
        </Card>
      ))}
    </Screen>
  );
}
