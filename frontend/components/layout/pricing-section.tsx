'use client';

import { useState } from 'react';
import { Check, Zap, Users, Image as ImageIcon, Wind, FileText, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button-variants';
import Link from 'next/link';

const PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    price: 29,
    description: 'Parfait pour débuter votre croissance sur X',
    buttonText: 'Commencer gratuitement',
    buttonVariant: 'secondary' as const,
    features: [
      { icon: Zap, text: 'Génération IA (100 posts/mois)' },
      { icon: Sparkles, text: '500 crédits IA inclus' },
      { icon: Users, text: 'Jusqu\'à 3 marques' },
      { icon: Wind, text: 'Analytics de base' },
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 89,
    description: 'Obtenez plus de portée et d\'engagement',
    buttonText: 'Passer à Pro',
    buttonVariant: 'primary' as const,
    mostPopular: true,
    features: [
      { icon: Zap, text: 'Génération IA (500 posts/mois)' },
      { icon: Sparkles, text: '2 000 crédits IA inclus' },
      { icon: Users, text: 'Jusqu\'à 10 marques' },
      { icon: ImageIcon, text: 'Création d\'images par IA' },
      { icon: Wind, text: 'Analytics avancés & API' },
      { icon: FileText, text: 'Support prioritaire' },
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 299,
    description: 'Solution complète pour les grandes équipes',
    buttonText: 'Contacter la vente',
    buttonVariant: 'secondary' as const,
    features: [
      { icon: Zap, text: 'Génération illimitée' },
      { icon: Sparkles, text: '10 000 crédits IA inclus' },
      { icon: Users, text: 'Marques illimitées' },
      { icon: Wind, text: 'Modèles IA personnalisés' },
      { icon: FileText, text: 'SLA garanti & Support dédié' },
    ],
  },
];

export function PricingSection() {
  const [isAnnual, setIsAnnual] = useState(false);

  return (
    <section id="pricing" className="py-24 px-6 relative overflow-hidden bg-bg-base">
      {/* Background Glows similar to Grok/Radiant */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-brand-500/[0.02] blur-[140px] rounded-full" />
      </div>

      <div className="relative max-w-7xl mx-auto flex flex-col items-center">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <img src="/logo.svg" alt="BoostxAI" className="w-10 h-10" />
            <h2 className="text-3xl md:text-4xl font-display font-bold tracking-tighter text-text-primary">
              BoostxAI <span className="italic text-brand-500">Premium</span>
            </h2>
          </div>
          <p className="text-base text-text-secondary max-w-2xl mx-auto font-medium">
            Libérez toute la puissance de l'IA pour votre marque.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                "relative flex flex-col p-8 rounded-[32px] border transition-all duration-300 group hover:translate-y-[-2px]",
                "bg-bg-elevated backdrop-blur-xl border-border-base shadow-sm",
                plan.mostPopular ? "ring-1 ring-brand-500/20 shadow-lg" : "hover:border-border-strong"
              )}
            >
              {plan.mostPopular && (
                <div className="absolute top-6 right-6 px-3 py-1 rounded-full bg-brand-500 text-[9px] font-black uppercase tracking-widest text-white">
                  Plus populaire
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-base font-bold text-text-secondary mb-1 uppercase tracking-widest">{plan.name}</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-text-primary tracking-tight">
                    ${isAnnual ? Math.floor(plan.price * 0.8) : plan.price}
                  </span>
                  <span className="text-[10px] font-bold text-text-tertiary uppercase tracking-widest">USD/mois</span>
                </div>
                <p className="mt-3 text-xs font-medium text-text-primary/80 leading-relaxed max-w-[200px]">
                  {plan.description}
                </p>
              </div>

              <Link
                href="/signup"
                className={cn(
                  "w-full py-3.5 rounded-full font-bold text-[10px] uppercase tracking-[0.2em] transition-all mb-8 text-center",
                  plan.buttonVariant === 'primary' 
                    ? "bg-text-primary text-text-inverse hover:opacity-90 shadow-lg" 
                    : "bg-bg-subtle text-text-primary hover:bg-bg-muted border border-border-base"
                )}
              >
                {plan.buttonText}
              </Link>

              <div className="space-y-4">
                {plan.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-xs text-text-secondary group-hover:text-text-primary transition-colors">
                    <div className="w-7 h-7 rounded-full bg-bg-subtle flex items-center justify-center shrink-0 border border-border-base">
                      <feature.icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-medium">{feature.text}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Annual Billing Toggle */}
        <div className="mt-16 flex items-center gap-4">
          <span className={cn("text-sm font-bold uppercase tracking-widest", !isAnnual ? "text-text-primary" : "text-text-tertiary")}>
            Mensuel
          </span>
          <button
            onClick={() => setIsAnnual(!isAnnual)}
            className="relative w-14 h-7 rounded-full bg-white/10 border border-white/10 transition-colors"
          >
            <div
              className={cn(
                "absolute top-1 w-5 h-5 rounded-full bg-white transition-all duration-300",
                isAnnual ? "left-8" : "left-1"
              )}
            />
          </button>
          <div className="flex items-center gap-2">
            <span className={cn("text-sm font-bold uppercase tracking-widest", isAnnual ? "text-text-primary" : "text-text-tertiary")}>
              Annuel
            </span>
            <span className="px-2 py-0.5 rounded bg-brand-500/10 text-brand-500 text-[10px] font-black uppercase tracking-tighter">
              -20%
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
