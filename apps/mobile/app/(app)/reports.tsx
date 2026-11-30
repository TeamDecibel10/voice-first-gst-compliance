import { Platform, Share } from "react-native";
import { Button, Card, Muted, Screen, Title } from "../../src/components/ui";
import { useShop } from "../../src/demo/ShopContext";

export default function ReportsScreen() {
  const { shop } = useShop();
  if (!shop) return null;
  const csv = ["date,type,party,amount_paise,status"]
    .concat(shop.transactions.slice(0, 500).map((txn) => [txn.occurredOn, txn.type, txn.partyId ?? "", txn.totalPaise, txn.status].join(",")))
    .join("\n");

  return (
    <Screen>
      <Title>Reports</Title>
      <Muted>Sales register for this device. Staff limits apply once a signed-in shop exists.</Muted>
      <Card>
        <Button
          label="Share sales register (CSV)"
          onPress={() => {
            if (Platform.OS === "web") {
              const blob = new Blob([csv], { type: "text/csv" });
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.download = "decibel-sales.csv";
              link.click();
              return;
            }
            void Share.share({ message: csv });
          }}
        />
      </Card>
    </Screen>
  );
}
