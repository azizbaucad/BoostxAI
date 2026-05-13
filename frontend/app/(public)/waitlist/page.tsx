import type { Metadata } from "next";
import { WaitlistForm } from "./waitlist-form";

export const metadata: Metadata = {
  title: "Rejoindre la Beta — BoostxAI",
  description: "Rejoignez la liste d'attente BoostxAI et obtenez un accès prioritaire à la beta.",
};

export default function WaitlistPage() {
  return (
    <main className="min-h-screen bg-bg-base flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md space-y-8">
        {/* Logo */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 mb-6">
            <div className="h-10 w-10 rounded-xl bg-brand-500 flex items-center justify-center">
              <span className="text-white font-black text-lg">B</span>
            </div>
            <span className="font-display font-bold text-xl text-text-primary">BoostxAI</span>
          </div>
          <h1 className="text-3xl font-display font-bold text-text-primary leading-tight">
            Votre marque,<br />
            <span className="text-brand-400">impossible à ignorer.</span>
          </h1>
          <p className="mt-3 text-text-secondary text-sm leading-relaxed">
            La plateforme IA qui multiplie par 10 la visibilité des marques africaines sur X.
            Rejoignez la beta — accès limité.
          </p>
        </div>

        {/* Social proof */}
        <div className="flex items-center justify-center gap-6 text-xs text-text-tertiary">
          <span>🇸🇳 🇨🇮 🇳🇬 🇬🇭 🇰🇪</span>
          <span className="h-4 w-px bg-border-base" />
          <span>+500 marques en attente</span>
        </div>

        <WaitlistForm />

        <p className="text-center text-xs text-text-tertiary">
          Vous avez un code d&apos;invitation ?{" "}
          <a href="/signup" className="text-brand-400 hover:underline">
            Créer un compte →
          </a>
        </p>
      </div>
    </main>
  );
}
