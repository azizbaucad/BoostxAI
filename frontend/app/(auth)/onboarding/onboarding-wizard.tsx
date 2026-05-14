'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { api, ApiError } from '@/lib/api';
import { track } from '@/lib/posthog';
import { useAuthStore } from '@/store/auth';

type Step = 'org' | 'brand' | 'connect' | 'done';

const STEPS: { id: Step; label: string }[] = [
  { id: 'org',     label: 'Organisation' },
  { id: 'brand',   label: 'Brand' },
  { id: 'connect', label: 'Connect X' },
  { id: 'done',    label: 'Ready!' },
];

export function OnboardingWizard() {
  const router = useRouter();
  const { setBrandName } = useAuthStore();
  const [step, setStep] = useState<Step>('org');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [orgData, setOrgData] = useState({ name: '', slug: '' });
  const [brandData, setBrandData] = useState({ name: '', industry: '', handle: '' });

  useEffect(() => {
    const checkExistingOrg = async () => {
      try {
        const profile = await api.get<{ memberships: any[] }>('/auth/me');
        if (profile.memberships?.length > 0) {
          const firstOrg = profile.memberships[0].organization;
          localStorage.setItem('currentOrgId', firstOrg.id);
          setStep('brand');
        }
      } catch {
        // Best-effort — new users have no org yet, wizard stays at step 1
      }
    };
    checkExistingOrg();
  }, []);

  const currentIdx = STEPS.findIndex(s => s.id === step);

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/v1$/, '') ?? 'http://localhost:3001';

  const handleOrgSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const org = await api.post<{ id: string }>('/organizations', orgData);
      localStorage.setItem('currentOrgId', org.id);
      track('onboarding_org_created', { plan: 'FREE' });
      setStep('brand');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace('/login');
        return;
      }
      setError(err instanceof ApiError ? err.message : 'Unable to create organisation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBrandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const orgId = localStorage.getItem('currentOrgId') ?? '';
    try {
      await api.post('/brands', brandData, { 'x-organization-id': orgId });
      setBrandName(brandData.name);
      track('onboarding_brand_created', { industry: brandData.industry });
    } catch {
      // Non-blocking — brand can be created later in settings
    } finally {
      setLoading(false);
      setStep('connect');
    }
  };

  const handleFinish = () => {
    track('onboarding_completed');
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="h-8 w-8 rounded-lg bg-brand-500 flex items-center justify-center">
              <span className="text-white font-black text-sm">B</span>
            </div>
            <span className="font-display font-bold text-text-primary">BoostxAI</span>
          </div>
          <h1 className="text-2xl font-display font-bold text-text-primary">Welcome! 🚀</h1>
          <p className="text-text-secondary text-sm mt-1">Set up in {STEPS.length} quick steps.</p>
        </div>

        {/* Progress bar */}
        <div className="flex items-center gap-1 mb-6">
          {STEPS.map((s, i) => (
            <div key={s.id} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${i <= currentIdx ? 'bg-brand-500' : 'bg-bg-subtle'}`} />
          ))}
        </div>
        <p className="text-xs text-text-tertiary text-center mb-6">
          Step {currentIdx + 1}/{STEPS.length} — {STEPS[currentIdx].label}
        </p>

        {/* Steps */}
        <div className="bg-bg-subtle border border-border-strong rounded-2xl p-6">

          {step === 'org' && (
            <form onSubmit={handleOrgSubmit} className="space-y-4">
              <h2 className="font-semibold text-text-primary">Your organisation</h2>
              <div>
                <label className="text-xs text-text-secondary font-medium mb-1.5 block">Organisation name *</label>
                <input
                  required
                  value={orgData.name}
                  onChange={e => {
                    const name = e.target.value;
                    setOrgData({
                      name,
                      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
                    });
                  }}
                  placeholder="Djamo Group"
                  className="w-full bg-bg-base border border-border-strong rounded-lg px-3 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-500/50"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs text-text-secondary font-medium">Unique identifier (slug) *</label>
                  <span className="text-[10px] font-medium text-brand-400 bg-brand-500/10 border border-brand-500/20 rounded px-1.5 py-0.5 leading-none">
                    auto
                  </span>
                </div>
                <input
                  required
                  value={orgData.slug}
                  onChange={e => {
                    const raw = e.target.value;
                    const normalized = raw
                      .toLowerCase()
                      .replace(/[^a-z0-9-]+/g, '-')
                      .replace(/^-+/, '');
                    setOrgData(d => ({ ...d, slug: normalized }));
                  }}
                  placeholder="djamo-group"
                  pattern="[-a-z0-9]+"
                  title="Lowercase letters, numbers and hyphens only."
                  className="w-full bg-bg-base border border-border-strong rounded-lg px-3 py-2.5 text-sm text-text-primary font-mono placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-500/50"
                />
                <p className="text-xs text-text-tertiary mt-1">Auto-generated from name — you can edit it.</p>
              </div>
              {error && <p className="text-xs text-error-400">{error}</p>}
              <Button type="submit" variant="primary" className="w-full" disabled={loading}>
                {loading ? 'Creating…' : 'Create organisation →'}
              </Button>
            </form>
          )}

          {step === 'brand' && (
            <form onSubmit={handleBrandSubmit} className="space-y-4">
              <h2 className="font-semibold text-text-primary">Your first brand</h2>
              <div>
                <label className="text-xs text-text-secondary font-medium mb-1.5 block">Brand name *</label>
                <input
                  required
                  value={brandData.name}
                  onChange={e => setBrandData(d => ({ ...d, name: e.target.value }))}
                  placeholder="Djamo"
                  className="w-full bg-bg-base border border-border-strong rounded-lg px-3 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-500/50"
                />
              </div>
              <div>
                <label className="text-xs text-text-secondary font-medium mb-1.5 block">Industry</label>
                <select
                  value={brandData.industry}
                  onChange={e => setBrandData(d => ({ ...d, industry: e.target.value }))}
                  className="w-full bg-bg-base border border-border-strong rounded-lg px-3 py-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500/50"
                >
                  <option value="">Select…</option>
                  <option value="fintech">Fintech / Payments</option>
                  <option value="ecommerce">E-commerce</option>
                  <option value="media">Media / Content</option>
                  <option value="startup">Tech Startup</option>
                  <option value="ngo">NGO / Impact</option>
                  <option value="retail">Retail / Commerce</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-text-secondary font-medium mb-1.5 block">X handle (optional)</label>
                <input
                  value={brandData.handle}
                  onChange={e => setBrandData(d => ({ ...d, handle: e.target.value }))}
                  placeholder="@djamo_africa"
                  className="w-full bg-bg-base border border-border-strong rounded-lg px-3 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-500/50"
                />
              </div>
              {error && <p className="text-xs text-error-400">{error}</p>}
              <Button type="submit" variant="primary" className="w-full" disabled={loading}>
                {loading ? 'Creating…' : 'Create brand →'}
              </Button>
            </form>
          )}

          {step === 'connect' && (
            <div className="space-y-4 text-center">
              <div className="text-4xl mb-2">𝕏</div>
              <h2 className="font-semibold text-text-primary">Connect your X account</h2>
              <p className="text-sm text-text-secondary">
                Connect your X account to publish and track performance in real time.
              </p>
              <div className="space-y-3">
                <Button
                  variant="primary"
                  className="w-full"
                  onClick={() => {
                    const orgId = localStorage.getItem('currentOrgId');
                    window.location.href = `${apiBaseUrl}/v1/auth/x?orgId=${orgId}`;
                    track('onboarding_x_connect_started');
                  }}
                >
                  Connect 𝕏 now
                </Button>
                <Button variant="ghost" className="w-full text-text-tertiary" onClick={() => setStep('done')}>
                  Skip this step →
                </Button>
              </div>
            </div>
          )}

          {step === 'done' && (
            <div className="text-center space-y-4">
              <div className="text-5xl">🎉</div>
              <h2 className="font-display font-bold text-text-primary text-xl">All set!</h2>
              <p className="text-sm text-text-secondary">
                Your organisation is configured. Generate your first viral content now.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="bg-bg-base rounded-xl p-3 border border-border-strong text-left">
                  <p className="text-brand-400 font-bold text-lg">50</p>
                  <p className="text-xs text-text-tertiary">Free AI credits</p>
                </div>
                <div className="bg-bg-base rounded-xl p-3 border border-border-strong text-left">
                  <p className="text-brand-400 font-bold text-lg">14d</p>
                  <p className="text-xs text-text-tertiary">Free trial</p>
                </div>
              </div>
              <Button variant="primary" className="w-full" onClick={handleFinish}>
                Go to dashboard →
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
