import { useRouter } from "expo-router";
import { OnboardingWizard } from "../../src/onboarding/Wizard";
import { useShop } from "../../src/demo/ShopContext";

export default function SetupScreen() {
  const { startOwnShop } = useShop();
  const router = useRouter();
  return (
    <OnboardingWizard
      mode="create"
      onDone={(shop) => {
        if (!shop) {
          router.replace("/welcome");
          return;
        }
        void startOwnShop(shop).then(() => router.replace("/home"));
      }}
    />
  );
}
