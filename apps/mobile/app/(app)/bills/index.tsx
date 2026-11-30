import { useRouter } from "expo-router";
import { Pressable, Text } from "react-native";
import { SAMPLE_BILLS } from "../../../../../packages/assistant/src/index.ts";
import { Card, Muted, Screen, Title } from "../../../src/components/ui";
import { palette } from "../../../src/theme/palette";

export default function BillsScreen() {
  const router = useRouter();
  return (
    <Screen>
      <Title>Scan a bill</Title>
      <Muted>With no vision key, these sample bills open the same review you would see after a photo. Handwritten lines are never saved on their own.</Muted>
      {SAMPLE_BILLS.map((bill) => (
        <Pressable key={bill.id} onPress={() => router.push(`/bills/${bill.id}`)}>
          <Card>
            <Text style={{ fontSize: 16, fontWeight: "700", color: palette.onSurface }}>{bill.title}</Text>
            <Muted>{bill.style}</Muted>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}
