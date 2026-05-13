import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BarChart3, Edit3, Shield, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BoostxAI — Votre marque, impossible à ignorer",
};

const STATS = [
  { value: "+847%", label: "Croissance followers" },
  { value: "2.4M", label: "Impressions/mois" },
  { value: "94/100", label: "Viral Score moyen" },
  { value: "< 3s", label: "Génération contenu" },
];

const FEATURES = [
  {
    icon: Edit3,
    title: "Génération IA",
    desc: "Créez du contenu viral en secondes grâce à notre IA entraînée sur les meilleures marques africaines.",
  },
  {
    icon: TrendingUp,
    title: "Viral Predictor",
    desc: "Connaissez votre score viral avant de publier. 9 facteurs analysés en temps réel.",
  },
  {
    icon: BarChart3,
    title: "Analytics Hub",
    desc: "Mesurez l'impact de chaque post. Insights IA pour optimiser votre stratégie.",
  },
  {
    icon: Shield,
    title: "Brand Safety",
    desc: "Chaque contenu est validé contre votre voix de marque avant publication.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg-base text-text-primary">
      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 z-[200] border-b border-border-strong bg-bg-base/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="font-display font-bold text-xl tracking-tight">
            Boost<span className="text-brand-500">x</span>AI
          </span>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm text-text-secondary hover:text-text-primary transition-colors"
            >
              Se connecter
            </Link>
            <Link href="/signup" className={cn(buttonVariants({ variant: "primary", size: "sm" }))}>
              Démarrer gratuitement →
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        <div className="absolute inset-0 gradient-hero pointer-events-none" />
        <div className="relative max-w-5xl mx-auto text-center">
          <Badge variant="brand" className="mb-6 mx-auto inline-flex">
            <Edit3 className="h-3 w-3" />
            Plateforme IA Premium — Phase Beta
          </Badge>
          <h1 className="font-display font-extrabold leading-[1.05] tracking-[-2px] mb-6">
            <span className="text-[clamp(40px,6vw,72px)] block text-text-primary">
              Vous possédez votre marque.
            </span>
            <span className="text-[clamp(40px,6vw,72px)] block bg-gradient-to-r from-brand-500 via-brand-600 to-brand-400 bg-clip-text text-transparent">
              Nous la rendons impossible à ignorer.
            </span>
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto mb-10 leading-relaxed">
            La plateforme IA premium qui multiplie par 10 la visibilité de votre
            marque sur X. Conçue pour les champions africains.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full max-w-sm mx-auto sm:max-w-none">
            <Link href="/signup" className={cn(buttonVariants({ variant: "primary", size: "lg" }), "justify-center")}>
              Démarrer gratuitement →
            </Link>
            <Link href="/dashboard" className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "justify-center")}>
              Voir la démo
            </Link>
          </div>
          <div className="flex items-center justify-center gap-6 mt-12">
            <div className="flex gap-6 overflow-x-auto py-2 px-1 no-scrollbar">
              {["Djamo", "Orange Sénégal", "Thunes", "LemFi", "Yoco"].map((brand) => (
                <div key={brand} className="min-w-[120px] flex items-center justify-center px-4 py-2 rounded-lg bg-bg-subtle border border-border-strong text-text-secondary font-semibold text-lg grayscale">
                  <span className="sr-only">{brand}</span>
                  <span aria-hidden className="uppercase tracking-wider">{brand}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-6 border-y border-border-strong">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {STATS.map(({ value, label }) => (
            <div key={label}>
              <p className="font-display font-bold text-4xl text-brand-400 mb-2">{value}</p>
              <p className="text-sm text-text-secondary">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display font-bold text-4xl text-text-primary mb-4">
              Tout ce dont votre marque a besoin
            </h2>
            <p className="text-text-secondary text-lg">
              Une plateforme complète, IA-native, conçue pour la croissance africaine.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="p-6 rounded-xl border border-border-strong bg-bg-elevated hover:border-border-strong transition-colors group"
              >
                <div className="h-10 w-10 rounded-lg bg-brand-500/15 flex items-center justify-center mb-4 group-hover:bg-brand-500/20 transition-colors">
                  <Icon className="h-5 w-5 text-brand-400" />
                </div>
                <h3 className="font-display font-semibold text-lg text-text-primary mb-2">
                  {title}
                </h3>
                <p className="text-text-secondary text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="p-12 rounded-2xl border border-brand-500/20 bg-bg-elevated relative overflow-hidden">
            <div className="absolute inset-0 gradient-hero opacity-50 pointer-events-none" />
            <div className="relative">
              <h2 className="font-display font-bold text-3xl text-text-primary mb-4">
                Rejoignez 500+ marques africaines qui dominent X.
              </h2>
              <p className="text-text-secondary mb-8">14 jours gratuits, sans carte bancaire.</p>
              <Link href="/signup" className={cn(buttonVariants({ variant: "primary", size: "xl" }))}>
                Démarrer maintenant →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-border-strong">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="font-display font-bold text-text-primary">
              Boost<span className="text-brand-500">x</span>AI
            </span>
            <span className="text-sm text-text-tertiary">© 2026 BoostxAI</span>
          </div>

          <div className="flex gap-6 items-center text-sm text-text-tertiary">
            <Link href="/privacy" className="hover:text-text-secondary transition-colors">Confidentialité</Link>
            <Link href="/terms" className="hover:text-text-secondary transition-colors">CGU</Link>
            <a href="mailto:contact@boostxai.com" className="hover:text-text-secondary transition-colors">Contact</a>
            <a href="https://twitter.com/boostxai" target="_blank" rel="noreferrer" className="hover:text-text-secondary transition-colors">Twitter</a>
            <Link href="/waitlist" className="hover:text-text-secondary transition-colors">Waitlist</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
