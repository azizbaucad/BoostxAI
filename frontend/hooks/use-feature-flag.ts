'use client';

import { useState, useEffect } from 'react';

const cache = new Map<string, { enabled: boolean; ts: number }>();
const TTL = 60_000;

export function useFeatureFlag(key: string, orgId?: string): {
  enabled: boolean;
  loading: boolean;
} {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!key) { setLoading(false); return; }

    const cached = cache.get(key);
    if (cached && Date.now() - cached.ts < TTL) {
      setEnabled(cached.enabled);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

    fetch(`${apiUrl}/flags/check/${key}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('accessToken') ?? ''}`,
        ...(orgId ? { 'x-organization-id': orgId } : {}),
      },
      signal: controller.signal,
    })
      .then(r => r.ok ? r.json() : { enabled: false })
      .then(data => {
        const val = data.enabled ?? false;
        cache.set(key, { enabled: val, ts: Date.now() });
        setEnabled(val);
      })
      .catch(() => setEnabled(false))
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [key, orgId]);

  return { enabled, loading };
}
