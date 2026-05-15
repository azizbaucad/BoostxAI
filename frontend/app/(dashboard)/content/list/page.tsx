"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useBrandStore } from "@/store/brand";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, RefreshCw, Plus, Calendar, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

interface ContentItem {
  id: string;
  finalText?: string;
  text?: string;
  status?: string;
  type?: string;
  createdAt: string;
  mediaThumbUrls?: string[];
  mediaUrls?: string[];
}

export default function ContentListPage() {
  const { activeBrand, initialized, init } = useBrandStore();
  const [items, setItems] = useState<ContentItem[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(12);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Initialize real brands before fetching content
  useEffect(() => {
    if (!initialized) init();
  }, [initialized, init]);

  useEffect(() => {
    if (!initialized) return;
    fetchPage(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, initialized, activeBrand?.id]);

  async function fetchPage(p: number) {
    if (!activeBrand) {
      setError("Aucune marque disponible. Créez une marque dans les paramètres.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<{ items: ContentItem[]; total: number }>(
        `/brands/${activeBrand.id}/content?page=${p}&pageSize=${pageSize}`
      );
      setItems(res.items ?? []);
      setTotal(res.total ?? 0);
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.status === 403 || err.status === 404
            ? "Impossible de charger les contenus de cette marque."
            : err.message
          : "Une erreur est survenue.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  // Loading state — brands not yet initialized
  if (!initialized) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <div className="h-5 w-5 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-display font-bold text-text-primary flex items-center gap-2">
            <FileText className="h-5 w-5 text-brand-400" />
            Mes contenus
          </h1>
          {activeBrand && (
            <p className="text-text-secondary text-sm mt-0.5">
              {activeBrand.handle} · {total} contenu{total !== 1 ? "s" : ""}
            </p>
          )}
        </div>
        <Button
          variant="primary"
          size="sm"
          className="gap-1.5"
          onClick={() => router.push("/content")}
        >
          <Plus className="h-3.5 w-3.5" />
          Créer
        </Button>
      </div>

      {/* Error state */}
      {error && (
        <div className="rounded-xl border border-danger-500/30 bg-danger-500/10 px-4 py-3 flex items-center justify-between gap-4">
          <p className="text-sm text-danger-400">{error}</p>
          <Button
            variant="ghost"
            size="sm"
            className="shrink-0 gap-1.5"
            onClick={() => fetchPage(page)}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Réessayer
          </Button>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl border border-border-strong bg-bg-subtle animate-pulse"
            >
              <div className="h-36 rounded-t-xl bg-bg-base" />
              <div className="p-3 space-y-2">
                <div className="h-3 rounded bg-bg-base w-3/4" />
                <div className="h-3 rounded bg-bg-base w-1/2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && items.length === 0 && (
        <div className="rounded-xl border border-dashed border-border-strong bg-bg-subtle/40 px-6 py-12 flex flex-col items-center text-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-brand-500/10 flex items-center justify-center">
            <Sparkles className="h-6 w-6 text-brand-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-text-primary">Aucun contenu pour le moment</p>
            <p className="text-xs text-text-tertiary mt-1">
              Créez votre premier post IA et il apparaîtra ici.
            </p>
          </div>
          <Button
            variant="primary"
            size="sm"
            className="gap-1.5"
            onClick={() => router.push("/content")}
          >
            <Plus className="h-3.5 w-3.5" />
            Créer mon premier contenu
          </Button>
        </div>
      )}

      {/* Content grid */}
      {!loading && !error && items.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((it) => {
              const text = it.finalText ?? it.text ?? "";
              const thumb = it.mediaThumbUrls?.[0] ?? it.mediaUrls?.[0];
              return (
                <Card
                  key={it.id}
                  variant="default"
                  padding="none"
                  className="cursor-pointer hover:border-brand-500/30 transition-colors group"
                  onClick={() => router.push(`/content?contentId=${it.id}`)}
                >
                  {/* Thumbnail */}
                  <div className="h-36 rounded-t-xl bg-bg-subtle overflow-hidden flex items-center justify-center border-b border-border-strong">
                    {thumb ? (
                      <img
                        src={thumb}
                        alt="media"
                        className="object-cover h-full w-full"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-text-disabled">
                        <FileText className="h-5 w-5" />
                        <span className="text-[10px]">Texte seul</span>
                      </div>
                    )}
                  </div>

                  {/* Body */}
                  <div className="p-3 space-y-2">
                    <p className={cn("text-xs text-text-secondary leading-relaxed line-clamp-3", !text && "text-text-disabled italic")}>
                      {text || "Aucun texte"}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1 text-[10px] text-text-disabled">
                        <Calendar className="h-3 w-3" />
                        {new Date(it.createdAt).toLocaleDateString("fr-FR", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      {it.status && (
                        <span
                          className={cn(
                            "text-[10px] font-medium px-1.5 py-0.5 rounded",
                            it.status === "published"
                              ? "bg-success-400/10 text-success-400"
                              : it.status === "scheduled"
                              ? "bg-brand-500/10 text-brand-400"
                              : "bg-bg-subtle text-text-disabled"
                          )}
                        >
                          {it.status}
                        </span>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <p className="text-xs text-text-tertiary">
              {Math.min((page - 1) * pageSize + 1, total)}–{Math.min(page * pageSize, total)} sur {total}
            </p>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                ← Précédent
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={page * pageSize >= total}
                onClick={() => setPage((p) => p + 1)}
              >
                Suivant →
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
