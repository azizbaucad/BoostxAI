import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Politique de confidentialité — BoostxAI" };

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-bg-base text-text-primary">
      <nav className="fixed top-0 inset-x-0 z-[200] border-b border-border-strong bg-bg-base/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-display font-bold text-xl tracking-tight">
            Boost<span className="text-brand-500">x</span>AI
          </Link>
          <Link href="/login" className="text-sm text-text-secondary hover:text-text-primary transition-colors">
            Se connecter
          </Link>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 pt-32 pb-24">
        <h1 className="font-display font-bold text-3xl md:text-4xl text-text-primary mb-3">
          Politique de confidentialité
        </h1>
        <p className="text-text-tertiary text-sm mb-10">Dernière mise à jour : 10 mai 2026</p>

        <div className="space-y-10 text-text-secondary leading-relaxed">
          <section>
            <h2 className="font-display font-semibold text-xl text-text-primary mb-3">1. Données collectées</h2>
            <p>
              BoostxAI collecte uniquement les données nécessaires au fonctionnement du service : nom,
              adresse e-mail professionnelle, nom de marque et données d'utilisation de la plateforme.
              Aucune donnée sensible (carte bancaire) n'est stockée directement — les paiements sont
              traités par notre prestataire certifié PCI-DSS.
            </p>
          </section>

          <section>
            <h2 className="font-display font-semibold text-xl text-text-primary mb-3">2. Utilisation des données</h2>
            <p>
              Vos données sont utilisées exclusivement pour fournir et améliorer le service BoostxAI,
              vous envoyer des communications liées au compte, et générer des analyses IA personnalisées
              à votre marque. Vos données ne sont jamais vendues à des tiers.
            </p>
          </section>

          <section>
            <h2 className="font-display font-semibold text-xl text-text-primary mb-3">3. Hébergement & sécurité</h2>
            <p>
              Les données sont hébergées sur des infrastructures cloud situées dans l'Union Européenne,
              chiffrées au repos (AES-256) et en transit (TLS 1.3). L'accès est limité aux membres de
              l'équipe ayant besoin d'en connaître.
            </p>
          </section>

          <section>
            <h2 className="font-display font-semibold text-xl text-text-primary mb-3">4. Cookies</h2>
            <p>
              Nous utilisons des cookies techniques indispensables au fonctionnement de la session et des
              cookies analytiques anonymisés pour mesurer l'usage de la plateforme. Vous pouvez les
              désactiver depuis les paramètres de votre navigateur.
            </p>
          </section>

          <section>
            <h2 className="font-display font-semibold text-xl text-text-primary mb-3">5. Vos droits</h2>
            <p>
              Conformément au RGPD, vous disposez d'un droit d'accès, de rectification, de suppression et
              de portabilité de vos données. Pour exercer ces droits, contactez-nous à{" "}
              <a href="mailto:privacy@boostxai.com" className="text-brand-400 hover:underline">
                privacy@boostxai.com
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="font-display font-semibold text-xl text-text-primary mb-3">6. Contact</h2>
            <p>
              Pour toute question relative à cette politique, vous pouvez nous écrire à{" "}
              <a href="mailto:privacy@boostxai.com" className="text-brand-400 hover:underline">
                privacy@boostxai.com
              </a>{" "}
              ou via le formulaire disponible dans votre espace client.
            </p>
          </section>
        </div>

        <div className="mt-16 pt-8 border-t border-border-strong flex flex-wrap gap-4 text-sm text-text-tertiary">
          <Link href="/" className="hover:text-text-secondary transition-colors">Accueil</Link>
          <Link href="/terms" className="hover:text-text-secondary transition-colors">CGU</Link>
          <Link href="/login" className="hover:text-text-secondary transition-colors">Se connecter</Link>
        </div>
      </main>
    </div>
  );
}
