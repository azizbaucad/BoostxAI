import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import { ToastContainer } from "@/components/ui/toast";
import ServiceWorkerRegistrar from "@/components/pwa/service-worker-registrar";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-body",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "BoostxAI — Votre marque, impossible à ignorer",
    template: "%s | BoostxAI",
  },
  description:
    "La plateforme IA premium qui multiplie par 10 la visibilité de votre marque sur X. Conçue pour les champions africains.",
  keywords: ["IA", "X", "Twitter", "marketing", "Afrique", "contenu", "viral"],
  authors: [{ name: "BoostxAI" }],
  creator: "BoostxAI",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "BoostxAI" },
  icons: {
    icon: "/logo.svg",
    apple: "/logo.svg",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFBFD" },
    { media: "(prefers-color-scheme: dark)", color: "#0A0A0D" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <head>
        {/* Sets data-theme before first paint to prevent FOUC */}
        <Script
          id="theme-script"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');var d=window.matchMedia('(prefers-color-scheme:dark)').matches;var theme=t||(d?'dark':'light');document.documentElement.setAttribute('data-theme',theme);document.documentElement.classList.add(theme+'-mode');}catch(e){}})();`,
          }}
        />
      </head>
      <body className={`min-h-full antialiased overflow-x-hidden ${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
        <Providers>
          {children}
          <ToastContainer />
          <ServiceWorkerRegistrar />
        </Providers>
      </body>
    </html>
  );
}
