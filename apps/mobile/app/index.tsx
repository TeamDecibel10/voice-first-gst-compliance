import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useShop } from "../src/demo/ShopContext";
import { palette } from "../src/theme/palette";

export default function Index() {
  const { ready, shop } = useShop();
  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: palette.background }}>
        <ActivityIndicator color={palette.primary} />
      </View>
    );
  }
  if (shop) return <Redirect href="/home" />;
  return <Redirect href="/welcome" />;
}
