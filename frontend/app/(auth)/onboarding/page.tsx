import type { Metadata } from "next";
import { OnboardingWizard } from "./onboarding-wizard";

export const metadata: Metadata = { title: "Bienvenue sur BoostxAI" };

export default function OnboardingPage() {
  return <OnboardingWizard />;
}
