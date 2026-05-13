import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Conditions Générales d'Utilisation — BoostxAI" };

export default function TermsPage() {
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
          Conditions Générales d'Utilisation
        </h1>
        <p className="text-text-tertiary text-sm mb-10">Dernière mise à jour : 10 mai 2026</p>

        <div className="space-y-10 text-text-secondary leading-relaxed">
          <section>
            <h2 className="font-display font-semibold text-xl text-text-primary mb-3">1. Objet</h2>
            <p>
              Les présentes Conditions Générales d'Utilisation (CGU) régissent l'accès et l'utilisation
              de la plateforme SaaS BoostxAI, éditée par BoostxAI SAS. En créant un compte, vous
              acceptez sans réserve les présentes CGU dans leur version en vigueur.
            </p>
          </section>

          <section>
            <h2 className="font-display font-semibold text-xl text-text-primary mb-3">2. Accès au service</h2>
            <p>
              L'accès à BoostxAI est réservé aux professionnels. Vous garantissez que les informations
              fournies lors de l'inscription sont exactes et à jour. Toute utilisation du compte par un
              tiers non autorisé est de votre responsabilité.
            </p>
          </section>

          <section>
            <h2 className="font-display font-semibold text-xl text-text-primary mb-3">3. Propriété intellectuelle</h2>
            <p>
              Le contenu généré par l'IA de BoostxAI à partir de vos inputs vous appartient. BoostxAI
              conserve la propriété des modèles, algorithmes et de la plateforme dans leur ensemble.
              Vous concédez à BoostxAI un droit d'utilisation non-exclusif des données d'entraînement
              anonymisées, dans le seul but d'améliorer le service.
            </p>
          </section>

          <section>
            <h2 className="font-display font-semibold text-xl text-text-primary mb-3">4. Abonnement & facturation</h2>
            <p>
              Les plans d'abonnement sont facturés mensuellement ou annuellement selon votre choix.
              Tout mois commencé est dû intégralement. En cas de résiliation, votre accès est maintenu
              jusqu'à la fin de la période facturée en cours. Aucun remboursement partiel n'est accordé.
            </p>
          </section>

          <section>
            <h2 className="font-display font-semibold text-xl text-text-primary mb-3">5. Responsabilités</h2>
            <p>
              BoostxAI met tout en œuvre pour garantir une disponibilité du service de 99,5% par mois.
              BoostxAI ne saurait être tenu responsable des contenus publiés par l'utilisateur sur les
              réseaux sociaux, ni des conséquences découlant de l'utilisation des contenus générés.
              L'utilisateur est seul responsable de la conformité de ses publications aux règles des
              plateformes tierces et à la législation applicable.
            </p>
          </section>

          <section>
            <h2 className="font-display font-semibold text-xl text-text-primary mb-3">6. Résiliation</h2>
            <p>
              Vous pouvez résilier votre abonnement à tout moment depuis la section Abonnement de votre
              espace client. BoostxAI se réserve le droit de suspendre ou de résilier votre accès en cas
              de violation des présentes CGU, sans préavis ni remboursement.
            </p>
          </section>

          <section>
            <h2 className="font-display font-semibold text-xl text-text-primary mb-3">7. Droit applicable</h2>
            <p>
              Les présentes CGU sont soumises au droit français. Tout litige sera soumis à la juridiction
              exclusive des tribunaux compétents du ressort de Paris, sauf disposition légale contraire.
            </p>
          </section>
        </div>

        <div className="mt-16 pt-8 border-t border-border-strong flex flex-wrap gap-4 text-sm text-text-tertiary">
          <Link href="/" className="hover:text-text-secondary transition-colors">Accueil</Link>
          <Link href="/privacy" className="hover:text-text-secondary transition-colors">Confidentialité</Link>
          <Link href="/login" className="hover:text-text-secondary transition-colors">Se connecter</Link>
        </div>
      </main>
    </div>
  );
}
