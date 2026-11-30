import { Text } from "react-native";
import { Amount, Card, Muted, Screen, Title } from "../../src/components/ui";
import { sumType } from "../../src/demo/actions";
import { useShop } from "../../src/demo/ShopContext";
import { todayIst } from "../../../../packages/gst-core/src/index.ts";

export default function InsightsScreen() {
  const { shop } = useShop();
  if (!shop) return null;
  const month = todayIst().slice(0, 7);
  const inMonth = (on: string) => on.startsWith(month);
  const sales = shop.transactions.filter((txn) => txn.type === "sale" && txn.status === "confirmed" && inMonth(txn.occurredOn)).reduce((sum, txn) => sum + txn.totalPaise, 0);
  const purchases = shop.transactions.filter((txn) => txn.type === "purchase" && txn.status === "confirmed" && inMonth(txn.occurredOn)).reduce((sum, txn) => sum + txn.totalPaise, 0);
  const expenses = shop.transactions.filter((txn) => txn.type === "expense" && txn.status === "confirmed" && inMonth(txn.occurredOn)).reduce((sum, txn) => sum + txn.totalPaise, 0);
  const cogs = shop.transactions
    .filter((txn) => txn.type === "sale" && txn.status === "confirmed" && inMonth(txn.occurredOn))
    .reduce((sum, txn) => sum + txn.lines.reduce((lineSum, line) => lineSum + line.qty * line.unitCostPaise, 0), 0);
  return (
    <Screen>
      <Title>Insights</Title>
      <Muted>This month · estimate</Muted>
      <Card><Muted>Sales</Muted><Amount paise={sales} /></Card>
      <Card><Muted>Purchases</Muted><Amount paise={purchases} /></Card>
      <Card><Muted>Expenses</Muted><Amount paise={expenses} /></Card>
      <Card>
        <Muted>Gross profit (estimate)</Muted>
        <Amount paise={sales - cogs} />
        <Text>Net sales minus the cost stored on each sale line. No depreciation.</Text>
      </Card>
      <Card><Muted>Today's sales</Muted><Amount paise={sumType(shop, "sale", todayIst())} /></Card>
    </Screen>
  );
}
