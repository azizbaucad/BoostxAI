import posthog from 'posthog-js';

let initialized = false;

export function initPostHog() {
  if (initialized || typeof window === 'undefined') return;
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  // Skip init if key is absent or still a placeholder
  if (!key || key.startsWith('phc_A_')) return;

  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://eu.posthog.com',
    capture_pageview: false,
    capture_pageleave: true,
    loaded: (_ph) => {},
    autocapture: false,
    session_recording: { maskAllInputs: true },
  });

  initialized = true;
}

export { posthog };

export const track = (event: string, properties?: Record<string, unknown>) => {
  if (typeof window === 'undefined') return;
  posthog.capture(event, properties);
};

export const identify = (userId: string, traits?: Record<string, unknown>) => {
  if (typeof window === 'undefined') return;
  posthog.identify(userId, traits);
};

export const group = (orgId: string, traits?: Record<string, unknown>) => {
  if (typeof window === 'undefined') return;
  posthog.group('organization', orgId, traits);
};

export const reset = () => {
  if (typeof window === 'undefined') return;
  posthog.reset();
};
