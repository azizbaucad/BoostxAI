'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { track } from '@/lib/posthog';

interface FormState {
  email: string;
  firstName: string;
  company: string;
  useCase: string;
}

export function WaitlistForm() {
  const [form, setForm] = useState<FormState>({ email: '', firstName: '', company: '', useCase: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [position, setPosition] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/waitlist/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Erreur lors de l\'inscription');
      }

      const data = await res.json();
      setPosition(data.position);
      setStatus('success');
      track('waitlist_joined', { company: form.company, useCase: form.useCase });
    } catch (err: any) {
      setErrorMsg(err.message || 'Erreur réseau');
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="bg-bg-subtle border border-brand-500/30 rounded-2xl p-8 text-center space-y-4">
        <div className="text-4xl">🎉</div>
        <h2 className="font-display font-bold text-text-primary text-xl">
          Vous êtes sur la liste !
        </h2>
        <p className="text-text-secondary text-sm">
          Vous êtes <span className="text-brand-400 font-bold">#{position}</span> sur la liste d&apos;attente.
          Nous vous enverrons un code d&apos;invitation par email.
        </p>
        <div className="pt-2">
          <p className="text-xs text-text-tertiary">
            Partagez pour remonter dans la file →
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-2"
            onClick={() => {
              navigator.share?.({
                title: 'BoostxAI Beta',
                text: 'Rejoins-moi sur BoostxAI — la plateforme IA pour les marques africaines sur X.',
                url: window.location.href,
              });
              track('waitlist_shared');
            }}
          >
            Partager avec un ami
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-bg-subtle border border-border-strong rounded-2xl p-6 space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="text-xs text-text-secondary font-medium mb-1.5 block">
            Email professionnel *
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            placeholder="aminata@djamo.com"
            className="w-full bg-bg-base border border-border-strong rounded-lg px-3 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-500/50"
          />
        </div>
        <div>
          <label className="text-xs text-text-secondary font-medium mb-1.5 block">Prénom</label>
          <input
            type="text"
            value={form.firstName}
            onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))}
            placeholder="Aminata"
            className="w-full bg-bg-base border border-border-strong rounded-lg px-3 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-500/50"
          />
        </div>
        <div>
          <label className="text-xs text-text-secondary font-medium mb-1.5 block">Entreprise</label>
          <input
            type="text"
            value={form.company}
            onChange={e => setForm(f => ({ ...f, company: e.target.value }))}
            placeholder="Djamo"
            className="w-full bg-bg-base border border-border-strong rounded-lg px-3 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-500/50"
          />
        </div>
        <div className="col-span-2">
          <label className="text-xs text-text-secondary font-medium mb-1.5 block">
            Pourquoi BoostxAI ?
          </label>
          <select
            value={form.useCase}
            onChange={e => setForm(f => ({ ...f, useCase: e.target.value }))}
            className="w-full bg-bg-base border border-border-strong rounded-lg px-3 py-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500/50"
          >
            <option value="">Sélectionner...</option>
            <option value="brand_visibility">Augmenter la visibilité de ma marque</option>
            <option value="content_creation">Automatiser la création de contenu</option>
            <option value="team_management">Gérer une équipe de contenu</option>
            <option value="competitor_analysis">Analyser la concurrence</option>
            <option value="other">Autre</option>
          </select>
        </div>
      </div>

      {status === 'error' && (
        <p className="text-danger-400 text-xs bg-red-500/10 rounded-lg px-3 py-2">{errorMsg}</p>
      )}

      <Button
        type="submit"
        variant="primary"
        className="w-full"
        disabled={status === 'loading'}
      >
        {status === 'loading' ? 'Inscription...' : 'Rejoindre la liste d\'attente →'}
      </Button>

      <p className="text-center text-xs text-text-tertiary">
        Accès beta gratuit · Aucune carte requise · 14 jours d&apos;essai inclus
      </p>
    </form>
  );
}
