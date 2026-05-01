import { OnboardingProvider } from "@/components/onboarding/OnboardingProvider";
import { SimPageShell } from "@/components/sim/SimPageShell";

export default function SimPage() {
  return (
    <OnboardingProvider>
      <SimPageShell />
    </OnboardingProvider>
  );
}
