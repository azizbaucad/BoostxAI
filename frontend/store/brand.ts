import { create } from "zustand";
import { api } from "@/lib/api";

export interface Brand {
  id: string;
  name: string;
  handle: string;
  plan: string;
  credits: number;
}

interface BrandState {
  brands: Brand[];
  activeBrand: Brand | null;
  initialized: boolean;
  init: () => Promise<void>;
  setActiveBrand: (brand: Brand) => void;
  setBrands: (brands: Brand[]) => void;
}

function normalizeBrand(b: any): Brand {
  return {
    id: String(b.id ?? b._id ?? ''),
    name: b.name ?? '',
    handle: b.handle ?? b.xHandle ?? '',
    plan: b.plan ?? 'Starter',
    credits: Number(b.credits ?? 0),
  };
}

export const useBrandStore = create<BrandState>((set, get) => ({
  brands: [],
  activeBrand: null,
  initialized: false,

  init: async () => {
    if (get().initialized) return;
    try {
      const orgId = typeof window !== 'undefined' ? localStorage.getItem('currentOrgId') ?? '' : '';
      const headers: HeadersInit = orgId ? { 'x-organization-id': orgId } : {};
      const data = await api.get<any>('/brands', headers);
      const raw: any[] = Array.isArray(data)
        ? data
        : (data?.items ?? data?.brands ?? data?.data ?? []);
      const brands = raw.map(normalizeBrand).filter((b) => b.id);
      if (brands.length > 0) {
        set({ brands, activeBrand: brands[0], initialized: true });
      } else {
        set({ initialized: true });
      }
    } catch {
      set({ initialized: true });
    }
  },

  setActiveBrand: (brand) => set({ activeBrand: brand }),
  setBrands: (brands) => set({ brands }),
}));
