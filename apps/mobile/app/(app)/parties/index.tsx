import { Text } from "react-native";
import { Amount, Card, Muted, Screen, Title } from "../../../src/components/ui";
import { useShop } from "../../../src/demo/ShopContext";

export default function PartiesScreen() {
  const { shop } = useShop();
  if (!shop) return null;
  return (
    <Screen>
      <Title>Customers and suppliers</Title>
      {shop.parties.filter((party) => !party.name.startsWith("Walk-in")).map((party) => {
        const due = shop.transactions
          .filter((txn) => txn.partyId === party.id && txn.status === "confirmed")
          .reduce((sum, txn) => sum + txn.duePaise, 0);
        return (
          <Card key={party.id}>
            <Text style={{ fontSize: 16, fontWeight: "700" }}>{party.name}</Text>
            <Muted>{party.kind}{party.gstin ? ` · ${party.gstin}` : ""}</Muted>
            {due > 0 ? <Amount paise={due} /> : <Muted>No open balance</Muted>}
          </Card>
        );
      })}
    </Screen>
  );
}
