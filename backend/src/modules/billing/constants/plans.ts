import { Plan } from '@prisma/client';

export interface PlanConfig {
  plan: Plan;
  monthlyContentLimit: number;
  aiCreditsPerCycle: number;
  maxBrands: number;
  maxMembers: number;
  features: string[];
}

export const PLAN_CONFIGS: Record<Plan, PlanConfig> = {
  [Plan.FREE]: {
    plan: Plan.FREE,
    monthlyContentLimit: 10,
    aiCreditsPerCycle: 50,
    maxBrands: 1,
    maxMembers: 1,
    features: ['basic_generation', 'viral_score'],
  },
  [Plan.STARTER]: {
    plan: Plan.STARTER,
    monthlyContentLimit: 100,
    aiCreditsPerCycle: 500,
    maxBrands: 3,
    maxMembers: 3,
    features: ['basic_generation', 'viral_score', 'scheduler', 'analytics', 'brand_voice'],
  },
  [Plan.PRO]: {
    plan: Plan.PRO,
    monthlyContentLimit: 500,
    aiCreditsPerCycle: 2000,
    maxBrands: 10,
    maxMembers: 10,
    features: ['basic_generation', 'viral_score', 'scheduler', 'analytics', 'brand_voice', 'workflow', 'api_access', 'priority_support'],
  },
  [Plan.ENTERPRISE]: {
    plan: Plan.ENTERPRISE,
    monthlyContentLimit: 9999,
    aiCreditsPerCycle: 10000,
    maxBrands: 999,
    maxMembers: 999,
    features: ['basic_generation', 'viral_score', 'scheduler', 'analytics', 'brand_voice', 'workflow', 'api_access', 'priority_support', 'sla', 'custom_models', 'dedicated_support'],
  },
};

export const STRIPE_PLAN_MAP: Record<string, Plan> = {};
