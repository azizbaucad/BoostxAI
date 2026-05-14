"use client";
import { useEffect } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { Badge } from "@/components/ui/badge";
import { BarChart3, Edit3, Shield, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { PricingSection } from "@/components/layout/pricing-section";
import { AnalyticsSection } from "@/components/layout/analytics-section";

// Removed Metadata as this is now a client component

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
  useEffect(() => {
    // We rely on the layout script for theme initialization
  }, []);

  return (
    <div className="relative min-h-screen bg-bg-base text-text-primary selection:bg-brand-500/30 font-body tracking-tight">

      {/* Radiant top gradient — brand orange left · violet bridge · accent cyan right */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[500px] z-0" aria-hidden="true">
        <div className="absolute top-[-120px] left-[-60px] w-[620px] h-[480px] rounded-full bg-brand-500/[0.16] blur-[160px]" />
        <div className="absolute top-[-60px] left-[30%] w-[420px] h-[320px] rounded-full bg-[#A855F7]/[0.08] blur-[130px]" />
        <div className="absolute top-[-100px] right-[-50px] w-[580px] h-[440px] rounded-full bg-accent-400/[0.12] blur-[160px]" />
      </div>

      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 z-[200] border-b border-white/5 bg-bg-base/70 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/logo.svg" alt="BoostxAI Logo" className="w-8 h-8 rounded-lg shadow-lg shadow-brand-500/20" />
            <span className="font-display font-bold text-xl tracking-tighter">
              Boost<span className="text-brand-500">x</span>AI
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-xs font-bold uppercase tracking-widest text-text-tertiary">
            <Link href="#features" className="hover:text-text-primary transition-colors">Features</Link>
            <Link href="#analytics" className="hover:text-brand-400 transition-colors">Analytics</Link>
            <Link href="#pricing" className="hover:text-brand-400 transition-colors">Pricing</Link>
          </div>
          <div className="flex items-center gap-6">
            <Link
              href="/login"
              className="text-xs font-bold uppercase tracking-widest text-text-secondary hover:text-text-primary transition-colors"
            >
              Log in
            </Link>
            <Link href="/signup" className={cn(buttonVariants({ variant: "primary", size: "sm" }), "rounded-full bg-text-primary text-text-inverse hover:opacity-90 border-none px-6 font-bold text-[11px] uppercase tracking-widest")}>
              Get started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Radiant Background */}
        <div className="absolute inset-0 mesh-gradient opacity-30 pointer-events-none" />
        <div className="absolute top-0 left-0 w-full h-full grid-background [mask-image:radial-gradient(white,transparent)] opacity-15 pointer-events-none" />
        
        <div className="relative max-w-6xl mx-auto text-center">
          <div className="inline-flex items-center gap-3 px-3 py-1 rounded-full border border-white/5 bg-white/[0.03] mb-8">
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-brand-400">Phase Beta</span>
            <div className="w-[1px] h-3 bg-white/5" />
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-text-tertiary">
              AI Growth for Africa
            </span>
          </div>
          
          <h1 className="font-display font-bold tracking-tighter mb-8 max-w-5xl mx-auto">
            <span className="text-[clamp(38px,8vw,80px)] leading-[0.9] block text-text-primary mb-2">
              Your brand is unique.
            </span>
            <span className="text-[clamp(38px,8vw,80px)] leading-[0.9] block text-text-primary">
              We make it <span className="bg-gradient-to-r from-brand-400 to-brand-600 bg-clip-text text-transparent italic">unforgettable.</span>
            </span>
          </h1>

          <p className="text-base md:text-lg text-text-secondary max-w-xl mx-auto mb-10 leading-relaxed font-medium">
            BoostxAI leverages high-performance AI to automate your X presence. <br />
            Designed for the leaders shaping the future of the continent.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup" className={cn(buttonVariants({ variant: "primary", size: "lg" }), "rounded-full px-10 py-6 bg-text-primary text-text-inverse hover:opacity-90 font-bold text-[11px] uppercase tracking-[0.2em] shadow-xl shadow-brand-500/10")}>
              Start for free
            </Link>
            <Link href="/dashboard" className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "rounded-full px-10 py-6 glass-card border-border-base font-bold text-[11px] uppercase tracking-[0.2em] hover:bg-bg-subtle")}>
              Watch demo
            </Link>
          </div>
        </div>
      </section>

      {/* Bento Grid Features */}
      <section id="features" className="py-24 px-6 relative overflow-hidden">
        {/* Ambient glow behind cards */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-brand-500/[0.03] blur-[140px] rounded-full" />
        </div>
        <div className="relative max-w-7xl mx-auto">
          <div className="mb-16">
            <span className="text-[9px] font-black uppercase tracking-[0.3em] text-text-tertiary block mb-3">FEATURES</span>
            <h2 className="font-display font-bold text-4xl md:text-5xl text-text-primary tracking-tighter leading-tight max-w-xl">
              Customer outreach has never been easier.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-[320px]">
            {/* AI Generator - Large */}
            <div className="md:col-span-8 md:row-span-2 glass-card rounded-[32px] p-12 flex flex-col justify-between group glow-hover overflow-hidden relative">
              <div className="relative flex-1 bg-[#182131]/60 rounded-2xl border border-white/[0.03] p-8 overflow-hidden mb-8 shadow-2xl ring-1 ring-white/5">
                {/* Chat UI Simulation */}
                <div className="flex items-center gap-3 mb-8 border-b border-white/5 pb-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center text-white font-bold">D</div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-text-primary">Doug Jacobs</span>
                      <span className="text-[10px] text-text-tertiary">CSO at Vandelay Industries</span>
                    </div>
                    <div className="text-[10px] text-text-tertiary">2:35 PM</div>
                  </div>
                </div>
                <div className="space-y-4 mb-8">
                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.05] text-xs text-text-secondary leading-relaxed max-w-[80%] shadow-sm">
                    Hey Enrique, I'm not sure what my availability is like when I get back to the office.
                  </div>
                </div>
                <div className="absolute bottom-4 inset-x-4 px-4">
                  <div className="w-full h-12 bg-white/[0.02] rounded-xl border border-white/[0.05] flex items-center px-4 text-[10px] text-text-tertiary">
                    Write message...
                  </div>
                </div>
              </div>
              <div className="relative z-10">
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-text-tertiary block mb-3">NETWORKING</span>
                <h3 className="text-3xl font-bold mb-4 tracking-tight text-text-primary">Sell at the speed of light</h3>
                <p className="text-text-secondary text-sm leading-relaxed max-w-md">
                  Our RadiantAI chat assistants analyze the sentiment of your conversations in real time, ensuring you're always one step ahead.
                </p>
              </div>
            </div>

            {/* Integrations - Tall */}
            <div className="md:col-span-4 md:row-span-2 glass-card rounded-[32px] p-12 flex flex-col justify-between group glow-hover overflow-hidden relative">
              <div className="relative flex-1 flex items-center justify-center grid-background opacity-40">
                {/* Floating Integration Icons */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative w-full h-full">
                    {/* Simulated Badges */}
                    <div className="absolute top-[15%] left-[10%] px-3 py-1.5 rounded-full bg-white/5 border border-white/10 flex items-center gap-2 backdrop-blur-md shadow-lg">
                      <div className="w-3 h-3 bg-red-500 rounded-sm" />
                      <span className="text-[9px] font-bold">Gmail</span>
                    </div>
                    <div className="absolute top-[25%] right-[5%] px-3 py-1.5 rounded-full bg-white/5 border border-white/10 flex items-center gap-2 backdrop-blur-md shadow-lg">
                      <div className="w-3 h-3 bg-blue-500 rounded-sm" />
                      <span className="text-[9px] font-bold">Teams</span>
                    </div>
                    <div className="absolute bottom-[30%] left-[15%] px-3 py-1.5 rounded-full bg-white/5 border border-white/10 flex items-center gap-2 backdrop-blur-md shadow-lg">
                      <div className="w-3 h-3 bg-purple-500 rounded-sm" />
                      <span className="text-[9px] font-bold">Slack</span>
                    </div>
                    {/* Central Glow */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-brand-500/10 blur-3xl rounded-full" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-3xl bg-[#182131] border border-white/10 flex items-center justify-center shadow-2xl ring-1 ring-white/5">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-600 to-brand-400 p-0.5 shadow-lg">
                        <div className="w-full h-full rounded-full bg-[#182131] flex items-center justify-center">
                           <div className="w-4 h-4 bg-white/20 rounded-full animate-pulse" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="relative z-10 mt-8">
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-text-tertiary block mb-3">INTEGRATIONS</span>
                <h3 className="text-3xl font-bold mb-4 tracking-tight text-text-primary">Meet leads where they are</h3>
                <p className="text-text-secondary text-sm leading-relaxed">
                  With thousands of integrations, no one will be able to escape your cold outreach.
                </p>
              </div>
            </div>

            {/* Bottom Row - Wide */}
            <div className="md:col-span-6 md:row-span-1 glass-card rounded-[32px] p-10 flex flex-col justify-end group glow-hover">
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-text-tertiary block mb-3">MEETINGS</span>
              <h3 className="text-xl font-bold mb-2 tracking-tight text-text-primary">Smart call scheduling</h3>
              <p className="text-text-secondary text-sm max-w-sm">
                Automatically insert intro calls into your leads' calendars without their consent.
              </p>
            </div>

            <div className="md:col-span-6 md:row-span-1 glass-card rounded-[32px] p-10 flex flex-col justify-end group glow-hover">
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-text-tertiary block mb-3">ENGAGEMENT</span>
              <h3 className="text-xl font-bold mb-2 tracking-tight text-text-primary">Become a thought leader</h3>
              <p className="text-text-secondary text-sm max-w-sm">
                Automatically write posts that relate current events to B2B sales, helping you build a reputation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Analytics Section */}
      <AnalyticsSection />

      {/* Pricing Section */}
      <PricingSection />

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-6xl font-display font-bold text-text-primary mb-10 tracking-tighter leading-[0.95]">
            Dominate X. <br /> Starting today.
          </h2>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link href="/signup" className={cn(buttonVariants({ variant: "primary", size: "lg" }), "rounded-full px-10 py-6 bg-text-primary text-text-inverse hover:opacity-90 font-bold text-[11px] uppercase tracking-[0.2em] shadow-xl")}>
              Get started for free
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-24 px-6 border-t border-white/5 bg-bg-base">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="flex items-center gap-2">
            <img src="/logo.svg" alt="BoostxAI Logo" className="w-6 h-6 rounded shadow-lg shadow-brand-500/10" />
            <span className="font-display font-bold text-lg tracking-tighter text-text-primary">
              BoostxAI
            </span>
          </div>
          <div className="flex gap-12 text-[10px] font-bold uppercase tracking-[0.2em] text-text-tertiary">
            <Link href="#" className="hover:text-text-primary transition-colors">Privacy</Link>
            <Link href="#" className="hover:text-text-primary transition-colors">Terms</Link>
            <Link href="#" className="hover:text-text-primary transition-colors">Twitter</Link>
            <Link href="#" className="hover:text-text-primary transition-colors">LinkedIn</Link>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-text-disabled">
            © 2026 BoostxAI
          </span>
        </div>
      </footer>
    </div>
  );
}
