"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/store/toast";
import { AtSign, Building2, CheckCircle2, CircleDollarSign, Globe, Plus, Settings, Trash2 } from "lucide-react";

// Can't use metadata with "use client" — separate if needed; using title via document is fine for now

const INITIAL_BRANDS = [
  {
    id: "1",
    name: "Djamo",
    handle: "@DjamoApp",
    sector: "Fintech",
    plan: "Growth",
    credits: 847,
    active: true,
    connected: true,
    color: "#F97316",
  },
  {
    id: "2",
    name: "Orange Sénégal",
    handle: "@OrangeSenegal",
    sector: "Telecom",
    plan: "Enterprise",
    credits: 2340,
    active: false,
    connected: true,
    color: "#A78BFA",
  },
];

type Brand = typeof INITIAL_BRANDS[number];

function BrandCard({
  brand,
  onActivate,
  onDelete,
  index,
}: {
  brand: Brand;
  onActivate: (id: string) => void;
  onDelete: (id: string) => void;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.28, delay: index * 0.06 }}
    >
      <Card
        variant={brand.active ? "metric" : "default"}
        padding="md"
        className={brand.active ? "ring-1 ring-brand-500/30" : ""}
      >
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div
            className="h-11 w-11 rounded-xl flex items-center justify-center shrink-0 text-white font-bold text-lg"
            style={{ background: brand.color + "33", color: brand.color }}
          >
            {brand.name[0]}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-semibold text-text-primary">{brand.name}</p>
              {brand.active && (
                <Badge variant="brand" className="text-[10px]">
                  <CheckCircle2 className="h-2.5 w-2.5 mr-1" />
                  Active
                </Badge>
              )}
              <Badge variant="default" className="text-[10px]">
                {brand.plan}
              </Badge>
            </div>
            <div className="flex items-center gap-3 mt-1 flex-wrap">
              <span className="flex items-center gap-1 text-xs text-text-tertiary">
                <AtSign className="h-3 w-3" />
                {brand.handle}
              </span>
              <span className="flex items-center gap-1 text-xs text-text-tertiary">
                <Globe className="h-3 w-3" />
                {brand.sector}
              </span>
              <span className="flex items-center gap-1 text-xs text-brand-400">
                <CircleDollarSign className="h-3 w-3" />
                {brand.credits} crédits
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {!brand.active && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onActivate(brand.id)}
              >
                Activer
              </Button>
            )}
            <button
              className="text-text-disabled hover:text-text-secondary transition-colors"
              title="Paramètres"
            >
              <Settings className="h-4 w-4" />
            </button>
            {!brand.active && (
              <button
                onClick={() => onDelete(brand.id)}
                className="text-text-disabled hover:text-danger-400 transition-colors"
                title="Supprimer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

export default function BrandsPage() {
  const [brands, setBrands] = useState(INITIAL_BRANDS);
  const [showForm, setShowForm] = useState(false);
  const [newBrandName, setNewBrandName] = useState("");
  const [newBrandHandle, setNewBrandHandle] = useState("");

  function activate(id: string) {
    setBrands((bs) =>
      bs.map((b) => ({ ...b, active: b.id === id }))
    );
    const b = brands.find((x) => x.id === id);
    if (b) toast({ variant: "success", title: `Marque activée`, description: `${b.name} est maintenant active.` });
  }

  function deleteBrand(id: string) {
    setBrands((bs) => bs.filter((b) => b.id !== id));
    toast({ variant: "info", title: "Marque supprimée" });
  }

  function addBrand() {
    if (!newBrandName.trim()) return;
    const newBrand: Brand = {
      id: String(Date.now()),
      name: newBrandName.trim(),
      handle: newBrandHandle.trim() || `@${newBrandName.toLowerCase().replace(/\s/g, "")}`,
      sector: "Autre",
      plan: "Starter",
      credits: 500,
      active: false,
      connected: false,
      color: "#6366F1",
    };
    setBrands((bs) => [...bs, newBrand]);
    setNewBrandName("");
    setNewBrandHandle("");
    setShowForm(false);
    toast({ variant: "success", title: "Marque ajoutée", description: `${newBrand.name} a été créée avec succès.` });
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-display font-bold text-text-primary flex items-center gap-2">
            <Building2 className="h-6 w-6 text-brand-400" />
            Mes Marques
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            {brands.length} marque{brands.length > 1 ? "s" : ""} · Plan Growth (jusqu'à 5)
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          className="gap-1.5"
          onClick={() => setShowForm((v) => !v)}
          disabled={brands.length >= 5}
        >
          <Plus className="h-3.5 w-3.5" />
          Ajouter
        </Button>
      </div>

      {/* Add brand form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <Card variant="default" padding="md">
              <div className="space-y-4">
                <p className="text-sm font-semibold text-text-primary">Nouvelle marque</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">
                      Nom de la marque
                    </label>
                    <input
                      type="text"
                      value={newBrandName}
                      onChange={(e) => setNewBrandName(e.target.value)}
                      placeholder="ex: Thunes"
                      className="w-full bg-bg-subtle border border-border-strong rounded-lg px-3 py-2 text-sm text-text-primary placeholder:text-text-disabled focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/30 transition-colors"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">
                      Handle X (Twitter)
                    </label>
                    <input
                      type="text"
                      value={newBrandHandle}
                      onChange={(e) => setNewBrandHandle(e.target.value)}
                      placeholder="@ThunesGlobal"
                      className="w-full bg-bg-subtle border border-border-strong rounded-lg px-3 py-2 text-sm text-text-primary placeholder:text-text-disabled focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/30 transition-colors"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="primary" size="sm" onClick={addBrand} disabled={!newBrandName.trim()}>
                    Créer la marque
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>
                    Annuler
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Brand list */}
      <div className="space-y-3">
        <AnimatePresence>
          {brands.map((brand, i) => (
            <BrandCard
              key={brand.id}
              brand={brand}
              onActivate={activate}
              onDelete={deleteBrand}
              index={i}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Usage */}
      <Card variant="default" padding="md">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold text-text-primary">Utilisation du plan</p>
          <Badge variant="brand">{brands.length} / 5</Badge>
        </div>
        <div className="h-2 rounded-full bg-bg-subtle overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(brands.length / 5) * 100}%` }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="h-full rounded-full bg-brand-500"
          />
        </div>
        <p className="text-xs text-text-tertiary mt-2">
          {5 - brands.length} emplacement{5 - brands.length > 1 ? "s" : ""} restant{5 - brands.length > 1 ? "s" : ""} sur votre plan Growth
        </p>
      </Card>
    </div>
  );
}
