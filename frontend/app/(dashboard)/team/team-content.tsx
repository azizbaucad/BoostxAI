'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Plus, Mail, Link2, Copy, Check, Trash2 } from 'lucide-react';
import { track } from '@/lib/posthog';
import { toast } from '@/store/toast';

interface Member {
  id: string;
  role: string;
  joinedAt: string;
  user: { id: string; name: string | null; email: string; avatarUrl: string | null; lastLoginAt: string | null };
}

interface InviteCode {
  id: string;
  code: string;
  email: string | null;
  role: string;
  expiresAt: string;
  createdBy: { name: string | null; email: string };
}

const ROLE_LABELS: Record<string, string> = {
  OWNER: 'Propriétaire', ADMIN: 'Admin', EDITOR: 'Éditeur', VIEWER: 'Lecteur',
};

export function TeamContent() {
  const [members, setMembers] = useState<Member[]>([]);
  const [invites, setInvites] = useState<InviteCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('EDITOR');
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [creating, setCreating] = useState(false);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
  const orgId = typeof window !== 'undefined' ? localStorage.getItem('currentOrgId') : null;
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

  const headers: HeadersInit = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
    ...(orgId ? { 'x-organization-id': orgId } : {}),
  };

  useEffect(() => {
    Promise.all([
      fetch(`${apiUrl}/team/members`, { headers }).then(r => r.json()),
      fetch(`${apiUrl}/team/invites`, { headers }).then(r => r.json()),
    ])
      .then(([m, i]) => { setMembers(Array.isArray(m) ? m : []); setInvites(Array.isArray(i) ? i : []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const createInvite = async () => {
    setCreating(true);
    try {
      const res = await fetch(`${apiUrl}/team/invite`, {
        method: 'POST', headers,
        body: JSON.stringify({ email: inviteEmail || undefined, role: inviteRole }),
      });
      const data = await res.json();
      setGeneratedCode(data.inviteUrl);
      track('team_invite_created', { role: inviteRole });
    } catch {
      toast({ variant: 'error', title: 'Erreur', description: 'Erreur lors de la création de l\'invitation' });
    } finally {
      setCreating(false);
    }
  };

  const copyInviteLink = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    track('team_invite_copied');
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-display font-bold text-text-primary flex items-center gap-2">
            <Users className="h-6 w-6 text-brand-400" />
            Équipe
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            {loading ? '...' : `${members.length} membre${members.length > 1 ? 's' : ''}`}
          </p>
        </div>
        <Button variant="primary" size="sm" className="gap-1.5" onClick={() => setShowInviteForm(!showInviteForm)}>
          <Plus className="h-3.5 w-3.5" />
          Inviter
        </Button>
      </div>

      {/* Invite Form */}
      {showInviteForm && (
        <Card variant="default" className="p-5 space-y-4 border-brand-500/30">
          <h3 className="font-medium text-text-primary flex items-center gap-2">
            <Link2 className="h-4 w-4 text-brand-400" />
            Générer un lien d&apos;invitation
          </h3>

          {generatedCode ? (
            <div className="space-y-3">
              <p className="text-xs text-text-secondary">Lien d&apos;invitation (valide 7 jours) :</p>
              <div className="flex items-center gap-2 bg-bg-base border border-border-strong rounded-lg px-3 py-2">
                <code className="text-xs text-brand-400 flex-1 truncate">{generatedCode}</code>
                <button onClick={() => copyInviteLink(generatedCode)} className="text-text-tertiary hover:text-text-primary">
                  {copied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
              <Button variant="ghost" size="sm" onClick={() => { setGeneratedCode(null); setInviteEmail(''); }}>
                Générer un autre lien
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex gap-3">
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={e => setInviteEmail(e.target.value)}
                  placeholder="email@optionnel.com"
                  className="input flex-1 bg-bg-base border border-border-strong rounded-lg px-3 py-2 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-500/50"
                />
                <div className="relative flex-shrink-0">
                  <select
                    value={inviteRole}
                    onChange={e => setInviteRole(e.target.value)}
                    className="input bg-bg-base border border-border-strong rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500/50 appearance-none pr-8"
                  >
                    <option value="EDITOR">Éditeur</option>
                    <option value="ADMIN">Admin</option>
                    <option value="VIEWER">Lecteur</option>
                  </select>
                  <svg className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
              <Button variant="primary" size="sm" onClick={createInvite} disabled={creating}>
                {creating ? 'Génération...' : 'Générer le lien'}
              </Button>
            </div>
          )}
        </Card>
      )}

      {/* Members List */}
      <Card variant="default" padding="none">
        {loading ? (
          <div className="px-6 py-8 text-center text-text-tertiary text-sm">Chargement...</div>
        ) : members.length === 0 ? (
          <div className="px-6 py-8 text-center text-text-tertiary text-sm">
            Aucun membre trouvé. Invitez votre équipe ci-dessus.
          </div>
        ) : (
          members.map((m, i) => (
            <div
              key={m.id}
              className={`flex items-center gap-4 px-6 py-4 ${i < members.length - 1 ? 'border-b border-border-strong' : ''}`}
            >
              <div className="h-9 w-9 rounded-full bg-brand-500/20 flex items-center justify-center shrink-0">
                <span className="text-brand-400 font-bold text-sm">
                  {(m.user.name || m.user.email)[0].toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text-primary">{m.user.name || '—'}</p>
                <p className="text-xs text-text-tertiary flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  {m.user.email}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={m.user.lastLoginAt ? 'success' : 'default'}>
                  {m.user.lastLoginAt ? 'Actif' : 'Invité'}
                </Badge>
                <span className="text-xs text-text-secondary bg-bg-subtle border border-border-strong rounded px-2 py-1">
                  {ROLE_LABELS[m.role] || m.role}
                </span>
              </div>
            </div>
          ))
        )}
      </Card>

      {/* Active Invites */}
      {invites.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-text-secondary mb-3">Invitations en attente</h3>
          <div className="space-y-2">
            {invites.map(inv => (
              <div key={inv.id} className="flex items-center gap-3 bg-bg-subtle border border-border-strong rounded-lg px-4 py-3">
                <Link2 className="h-4 w-4 text-text-tertiary shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-text-primary">{inv.email || 'Lien générique'}</p>
                  <p className="text-xs text-text-tertiary">{ROLE_LABELS[inv.role]} · Expire {new Date(inv.expiresAt).toLocaleDateString('fr-FR')}</p>
                </div>
                <button
                  onClick={() => copyInviteLink(`${window.origin}/invite/${inv.code}`)}
                  className="text-text-tertiary hover:text-text-primary"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
