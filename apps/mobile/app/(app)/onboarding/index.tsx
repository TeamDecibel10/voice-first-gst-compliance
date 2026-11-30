import { useRouter } from "expo-router";
import { OnboardingWizard } from "../../../src/onboarding/Wizard";

export default function OnboardingReplay() {
  const router = useRouter();
  return <OnboardingWizard mode="practice" onDone={() => router.replace("/home")} />;
}
