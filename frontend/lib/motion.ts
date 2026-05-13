/**
 * BOOSTXAI MOTION SYSTEM
 * Centralized constants for Framer Motion to ensure consistent "Premium SaaS" physics.
 * Inspired by Linear, Neon, and Vercel.
 */

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 400,
  damping: 30,
  mass: 1,
};

export const SPRING_BOUNCY = {
  type: "spring" as const,
  stiffness: 300,
  damping: 15,
  mass: 1,
};

export const TRANSITION_FAST = {
  type: "tween" as const,
  duration: 0.15,
  ease: [0.16, 1, 0.3, 1], // Custom Ease-Out
};

export const TRANSITION_NORMAL = {
  type: "tween" as const,
  duration: 0.25,
  ease: [0.16, 1, 0.3, 1],
};

export const FADE_VARIANTS = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

export const SLIDE_IN_VARIANTS = {
  initial: { opacity: 0, y: 10, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: 10, scale: 0.98 },
};

export const MODAL_VARIANTS = {
  initial: { opacity: 0, scale: 0.95, y: 8 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.95, y: 8 },
};
