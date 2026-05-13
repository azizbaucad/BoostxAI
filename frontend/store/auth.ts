import { create } from 'zustand';

interface AuthState {
  userName: string;
  brandName: string;
  plan: string;
  credits: number;
  initialized: boolean;
  init: () => void;
  setUserName: (name: string) => void;
  setBrandName: (name: string) => void;
  setPlan: (plan: string) => void;
  setCredits: (n: number) => void;
  clear: () => void;
}

function ls(key: string, fallback = '') {
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
}

export const useAuthStore = create<AuthState>((set) => ({
  userName: '',
  brandName: '',
  plan: 'Starter',
  credits: 0,
  initialized: false,

  init: () => {
    if (typeof window === 'undefined') return;
    set({
      userName: ls('boostxai_userName'),
      brandName: ls('boostxai_brandName'),
      plan: ls('boostxai_plan', 'Starter'),
      credits: parseInt(ls('boostxai_credits', '0'), 10),
      initialized: true,
    });
  },

  setUserName: (name) => {
    set({ userName: name });
    try { localStorage.setItem('boostxai_userName', name); } catch {}
  },
  setBrandName: (name) => {
    set({ brandName: name });
    try { localStorage.setItem('boostxai_brandName', name); } catch {}
  },
  setPlan: (plan) => {
    set({ plan });
    try { localStorage.setItem('boostxai_plan', plan); } catch {}
  },
  setCredits: (n) => {
    set({ credits: n });
    try { localStorage.setItem('boostxai_credits', String(n)); } catch {}
  },
  clear: () => {
    set({ userName: '', brandName: '', plan: 'Starter', credits: 0 });
    try {
      ['boostxai_userName', 'boostxai_brandName', 'boostxai_plan', 'boostxai_credits']
        .forEach((k) => localStorage.removeItem(k));
    } catch {}
  },
}));

/** Decode JWT payload without a library — server-safe (no window). */
export function parseJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const b64 = token.split('.')[1];
    const json = atob(b64.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json);
  } catch {
    return null;
  }
}
