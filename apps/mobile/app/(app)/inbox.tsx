import { useRouter } from "expo-router";
import { Pressable, Text } from "react-native";
import { Card, Muted, Screen, Title } from "../../src/components/ui";
import { useShop } from "../../src/demo/ShopContext";
import { palette } from "../../src/theme/palette";

export default function InboxScreen() {
  const { shop } = useShop();
  const router = useRouter();
  if (!shop) return null;
  return (
    <Screen>
      <Title>Inbox</Title>
      <Muted>Reminders live here. On a phone they also schedule locally when notifications are allowed. This web build keeps them in the inbox.</Muted>
      {shop.inbox.map((item) => (
        <Pressable key={item.id} onPress={() => router.push(item.id === "in:2" ? "/bills" : item.route as never)}>
          <Card>
            <Text style={{ fontSize: 16, fontWeight: "700", color: palette.onSurface }}>{item.title}</Text>
            <Muted>{item.body}</Muted>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}
