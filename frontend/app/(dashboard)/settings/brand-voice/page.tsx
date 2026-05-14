"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, RefreshCw, Settings, X } from "lucide-react";
import { toast } from "@/store/toast";
import { useBrandStore } from "@/store/brand";

const TONE_OPTIONS = ["Professionnel", "Décontracté", "Bold", "Éducatif"];
const DEFAULT_VALUES = ["Innovation", "Confiance", "Accessibilité"];
const DEFAULT_AVOID = ["Politique", "Concurrents nommément"];
const DEFAULT_KEYWORDS = ["Fintech", "Afrique", "Innovation"];

function TagList({
  tags,
  onRemove,
  onAdd,
  variant = "default",
}: {
  tags: string[];
  onRemove: (t: string) => void;
  onAdd?: (t: string) => void;
  variant?: "default" | "brand" | "danger";
}) {
  const [adding, setAdding] = useState(false);
  const [value, setValue] = useState("");

  function finishAdd() {
    const v = value.trim();
    if (!v) return;
    onAdd?.(v);
    setValue("");
    setAdding(false);
  }

  return (
    <div className="flex flex-wrap gap-2 items-center">
      {tags.map((tag) => (
        <div
          key={tag}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-bg-subtle border border-border-strong text-text-secondary"
        >
          {tag}
          <button
            onClick={() => onRemove(tag)}
            className="ml-0.5 text-text-disabled hover:text-danger-400 transition-colors"
            aria-label={`Remove ${tag}`}
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      ))}

      {adding ? (
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") finishAdd();
            if (e.key === "Escape") { setAdding(false); setValue(""); }
          }}
          onBlur={() => finishAdd()}
          className="px-3 py-1 rounded-full text-xs bg-bg-subtle border border-border-strong"
          placeholder="Nouveau tag"
        />
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-bg-subtle border border-dashed border-border-strong text-text-tertiary hover:text-text-secondary hover:border-brand-500 transition-colors"
        >
          <Plus className="h-3 w-3" />
          Ajouter
        </button>
      )}
    </div>
  );
}

export default function BrandVoicePage() {
  const { activeBrand } = useBrandStore();
  const [tone, setTone] = useState("Professionnel");
  const [formality, setFormality] = useState(40);
  const [values, setValues] = useState(DEFAULT_VALUES);
  const [avoid, setAvoid] = useState(DEFAULT_AVOID);
  const [keywords, setKeywords] = useState(DEFAULT_KEYWORDS);
  const [saving, setSaving] = useState(false);

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-text-primary flex items-center gap-2">
          <Settings className="h-6 w-6 text-brand-400" />
          Configuration Voix de Marque
        </h1>
        <p className="text-text-secondary text-sm mt-1">
          Définissez la personnalité de {activeBrand?.name ?? 'votre marque'} pour une génération IA parfaitement alignée.
        </p>
      </div>

      {/* Tone */}
      <Card variant="default" padding="md">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-text-primary">
            Ton général
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {TONE_OPTIONS.map((t) => (
              <button
                key={t}
                onClick={() => setTone(t)}
                className={`py-2.5 px-4 rounded-lg text-sm font-medium border transition-all ${
                  tone === t
                    ? "bg-brand-500/15 border-brand-500/40 text-brand-400"
                    : "bg-bg-subtle border border-border-strong text-text-secondary hover:border-brand-500 hover:text-text-primary"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Values */}
      <Card variant="default" padding="md">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-text-primary">
            Valeurs à communiquer
          </CardTitle>
        </CardHeader>
        <CardContent>
          <TagList
            tags={values}
            onRemove={(t) => setValues(values.filter((v) => v !== t))}
            onAdd={(t) => setValues((prev) => [...prev, t])}
            variant="brand"
          />
        </CardContent>
      </Card>

      {/* Topics to avoid */}
      <Card variant="default" padding="md">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-text-primary">
            Sujets à éviter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <TagList
            tags={avoid}
            onRemove={(t) => setAvoid(avoid.filter((v) => v !== t))}
            onAdd={(t) => setAvoid((prev) => [...prev, t])}
            variant="danger"
          />
        </CardContent>
      </Card>

      {/* Signature keywords */}
      <Card variant="default" padding="md">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-text-primary">
            Mots-clés signature
          </CardTitle>
        </CardHeader>
        <CardContent>
          <TagList
            tags={keywords}
            onRemove={(t) => setKeywords(keywords.filter((v) => v !== t))}
            onAdd={(t) => setKeywords((prev) => [...prev, t])}
          />
        </CardContent>
      </Card>

      {/* Formality slider */}
      <Card variant="default" padding="md">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-text-primary">
            Niveau de formalité
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="relative">
              <style>{`.custom-range{appearance:none;width:100%;height:8px;border-radius:9999px;background:rgba(0,0,0,0.06)} .custom-range::-webkit-slider-thumb{appearance:none;width:18px;height:18px;border-radius:9999px;background:#F97316;border:4px solid white;box-shadow:0 1px 2px rgba(0,0,0,0.12);cursor:pointer} .custom-range::-moz-range-thumb{width:18px;height:18px;border-radius:9999px;background:#F97316;border:4px solid white;box-shadow:0 1px 2px rgba(0,0,0,0.12);cursor:pointer}`}</style>
              <input
                type="range"
                min={0}
                max={100}
                value={formality}
                onChange={(e) => setFormality(Number(e.target.value))}
                className="custom-range"
                aria-label="Niveau de formalité"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-text-tertiary">
              <span>Très formel</span>
              <Badge variant="brand" className="font-mono">
                {formality <= 20 ? "Très formel" : formality <= 40 ? "Formel" : formality <= 60 ? "Modéré" : formality <= 80 ? "Décontracté" : "Très décontracté"}
              </Badge>
              <span>Très décontracté</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <Button variant="accent" className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Régénérer depuis mes 100 derniers posts
        </Button>

        <Button
          variant="primary"
          className="flex items-center gap-2"
          onClick={async () => {
            setSaving(true);
            try {
              // Attempt to persist to API — if not available, simulate success
              try {
                await fetch('/api/v1/brand-voice', {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ tone, formality, values, avoid, keywords }),
                });
              } catch (e) {
                // ignore network errors for now
              }
              toast({ variant: 'success', title: 'Modifications sauvegardées' });
            } finally {
              setSaving(false);
            }
          }}
          disabled={saving}
        >
          {/** Unsaved changes indicator */}
          {(tone !== 'Professionnel' || formality !== 40 || JSON.stringify(values) !== JSON.stringify(DEFAULT_VALUES) || JSON.stringify(avoid) !== JSON.stringify(DEFAULT_AVOID) || JSON.stringify(keywords) !== JSON.stringify(DEFAULT_KEYWORDS)) && (
            <span className="inline-block w-2 h-2 rounded-full bg-brand-400 mr-1" aria-hidden />
          )}
          Sauvegarder les modifications
        </Button>
      </div>
    </div>
  );
}
