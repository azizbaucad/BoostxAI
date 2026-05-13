import { create } from "zustand";

interface Brand {
  id: string;
  name: string;
  handle: string;
  plan: string;
  credits: number;
}

interface BrandState {
  brands: Brand[];
  activeBrand: Brand | null;
  setActiveBrand: (brand: Brand) => void;
  setBrands: (brands: Brand[]) => void;
}

const DEFAULT_BRAND: Brand = {
  id: "1",
  name: "Djamo",
  handle: "@DjamoApp",
  plan: "Growth Plan",
  credits: 847,
};

export const useBrandStore = create<BrandState>((set) => ({
  brands: [DEFAULT_BRAND],
  activeBrand: DEFAULT_BRAND,
  setActiveBrand: (brand) => set({ activeBrand: brand }),
  setBrands: (brands) => set({ brands }),
}));
