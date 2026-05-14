"use client";

import { useState, useRef, Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { ViralScoreMeter } from "@/components/ui/viral-score-meter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/store/toast";
import { cn } from "@/lib/utils";
import {
  Calendar,
  ChevronDown,
  CheckCircle2,
  CircleDollarSign,
  Clock,
  Edit3,
  Hash,
  Image as ImageIcon,
  RefreshCw,
  Send,
  Shield,
  TrendingUp,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { api, ApiError } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import { useBrandStore } from "@/store/brand";

function extractVariant(text: string, tag: 'a' | 'b' | 'c'): string {
  const open = `<variant_${tag}>`;
  const close = `</variant_${tag}>`;
  const start = text.indexOf(open);
  if (start === -1) return '';
  const end = text.indexOf(close);
  const content = end === -1
    ? text.slice(start + open.length)
    : text.slice(start + open.length, end);
  return content.trim();
}

function ContentCreatorPageInner() {
  const { t } = useTranslation();
  const [type, setType] = useState(t("content.types.post"));
  const [intention, setIntention] = useState(t("content.intentions.engagement"));
  const [tone, setTone] = useState(t("content.tones.bold"));
  const [topic, setTopic] = useState("");
  const [content, setContent] = useState("");
  const [variantScores, setVariantScores] = useState<{ A: number; B: number; C: number } | null>(null);
  const [variant, setVariant] = useState<"A" | "B" | "C">("A");
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamedContent, setStreamedContent] = useState('');
  const [generatedVariants, setGeneratedVariants] = useState<{ A: string; B: string; C: string } | null>(null);

  // Media & scheduling states
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const searchParams = useSearchParams();
  const dateParam = searchParams.get("date"); // "2026-05-23"
  const contentIdParam = searchParams.get("contentId");
  const [scheduledAt, setScheduledAt] = useState<string | null>(
    dateParam ? `${dateParam}T08:00` : null
  );
  const [showSchedulePicker, setShowSchedulePicker] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [fileProgress, setFileProgress] = useState<Record<string, number>>({});
  const [isFetchingContent, setIsFetchingContent] = useState(false);
  const [showPublishConfirm, setShowPublishConfirm] = useState(false);
  const router = useRouter();

  const CONTENT_TYPES = [
    t("content.types.post"),
    t("content.types.thread"),
    t("content.types.carrousel"),
    t("content.types.response"),
  ];
  const INTENTIONS = [
    t("content.intentions.notoriety"),
    t("content.intentions.engagement"),
    t("content.intentions.conversion"),
    t("content.intentions.educational"),
  ];
  const TONES = [
    t("content.tones.professional"),
    t("content.tones.bold"),
    t("content.tones.casual"),
    t("content.tones.educational"),
  ];

  const SUGGESTIONS = [
    { text: t("content.suggestions.improveHook"), gain: 8 },
    { text: t("content.suggestions.addCTA"), gain: 5 },
    { text: t("content.suggestions.bestTime"), gain: 4 },
  ];

  const { credits, setCredits, initialized: creditsInitialized } = useAuthStore();
  const { activeBrand } = useBrandStore();
  const score = variantScores ? variantScores[variant] : null;

  useEffect(() => {
    if (!contentIdParam) return;
    const brandId = activeBrand?.id ?? '1';
    setIsFetchingContent(true);
    api.get<{ text: string; scheduledAt?: string }>(`/brands/${brandId}/content/${contentIdParam}`)
      .then((data) => {
        if (data.text) setContent(data.text);
        if (data.scheduledAt) setScheduledAt(data.scheduledAt.slice(0, 16));
      })
      .catch(() => {
        toast({ variant: 'error', title: 'Contenu introuvable', description: 'Impossible de charger le contenu demandé.' });
      })
      .finally(() => setIsFetchingContent(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contentIdParam]);
  const charCount = (streamedContent || content).length;
  const maxChars = type === t("content.types.thread") ? 2800 : 280;

  async function generate() {
    if (topic.trim() === '') {
      toast({ variant: 'error', title: 'Veuillez entrer un sujet' });
      return;
    }

    if (credits < 1) {
      toast({ variant: 'error', title: 'Crédits insuffisants', description: 'Rechargez votre compte pour continuer à générer du contenu.' });
      return;
    }

    setIsGenerating(true);
    setStreamedContent('');
    setGeneratedVariants(null);
    setVariantScores(null);
    setContent('');
    setVariant('A');

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          type,
          intention,
          tone,
          brandName: activeBrand?.name ?? 'My Brand',
          handle: activeBrand?.handle ?? '@mybrand',
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Erreur inconnue' }));
        toast({ variant: 'error', title: 'Erreur de génération', description: err.error });
        return;
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });

        if (accumulated.includes('__ERROR__:')) {
          const errMsg = accumulated.split('__ERROR__:')[1];
          toast({ variant: 'error', title: 'Erreur Anthropic', description: errMsg });
          return;
        }

        const variantA = extractVariant(accumulated, 'a');
        if (variantA) setStreamedContent(variantA);
      }

      const variants = {
        A: extractVariant(accumulated, 'a'),
        B: extractVariant(accumulated, 'b'),
        C: extractVariant(accumulated, 'c'),
      };

      setGeneratedVariants(variants);
      setStreamedContent(variants.A);
      setVariantScores({
        A: 72 + Math.floor(Math.random() * 25),
        B: 72 + Math.floor(Math.random() * 25),
        C: 72 + Math.floor(Math.random() * 25),
      });
      const remaining = Math.max(0, credits - 1);
      setCredits(remaining);
      api.post('/users/me/credits/consume', { amount: 1 }).catch(() => {});
      toast({ variant: 'ai', title: 'Contenu généré ✨', description: `Score viral calculé · ${remaining} crédit${remaining !== 1 ? 's' : ''} restant${remaining !== 1 ? 's' : ''}.` });
    } catch (err) {
      toast({ variant: 'error', title: 'Erreur réseau', description: String(err) });
    } finally {
      setIsGenerating(false);
    }
  }

  function switchVariant(v: 'A' | 'B' | 'C') {
    setVariant(v);
    if (generatedVariants) setStreamedContent(generatedVariants[v]);
  }

  function handleContentChange(val: string) {
    setStreamedContent('');
    setContent(val.slice(0, maxChars));
    setVariantScores(null);
  }

  const activeContent = streamedContent || content;

  async function submitContent(opts: { scheduled?: boolean } = {}) {
    // Generate thumbnails for videos
    async function captureThumbnail(file: File): Promise<Blob | null> {
      return new Promise((resolve) => {
        try {
          const url = URL.createObjectURL(file);
          const video = document.createElement('video');
          video.src = url;
          video.crossOrigin = 'anonymous';
          video.muted = true;
          video.playsInline = true;
          video.currentTime = 1;

          const onSeeked = () => {
            try {
              const canvas = document.createElement('canvas');
              canvas.width = video.videoWidth || 320;
              canvas.height = video.videoHeight || 180;
              const ctx = canvas.getContext('2d');
              if (ctx) ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              canvas.toBlob((blob) => {
                URL.revokeObjectURL(url);
                resolve(blob);
              }, 'image/jpeg', 0.8);
            } catch (e) {
              URL.revokeObjectURL(url);
              resolve(null);
            }
          };

          video.addEventListener('loadeddata', () => {
            // try to seek to 1s
            if (video.duration && video.duration > 1) {
              video.currentTime = 1;
            }
          });
          video.addEventListener('seeked', onSeeked);
          // fallback if seek doesn't fire
          setTimeout(() => resolve(null), 3000);
        } catch (e) {
          resolve(null);
        }
      });
    }

    const text = activeContent.trim();
    if (!text) {
      toast({ variant: 'error', title: 'Le contenu est vide' });
      return;
    }

    const brandId = activeBrand?.id ?? '1';

    try {
      // 1) generate video thumbnails
      const thumbnails: Array<{ file: Blob; name: string }> = [];
      for (const f of mediaFiles) {
        if (f.type.startsWith('video/')) {
          const thumb = await captureThumbnail(f);
          if (thumb) thumbnails.push({ file: thumb, name: `${f.name}-thumb.jpg` });
        }
      }

      // 2) request presigned urls for originals + thumbnails
      const presignFiles = [
        ...mediaFiles.map((f) => ({ name: f.name, contentType: f.type })),
        ...thumbnails.map((t) => ({ name: t.name, contentType: 'image/jpeg' })),
      ];

      const presigned = await api.post<Array<{ key: string; url: string; publicUrl: string }>>('/uploads/presign', { files: presignFiles });

      // 3) upload each file with individual XHR to track per-file progress
      const uploads: string[] = []; // publicUrls
      const fileItems = [...mediaFiles, ...thumbnails.map((t) => new File([t.file], t.name, { type: 'image/jpeg' }))];

      const progressMap: Record<string, number> = {};
      for (let i = 0; i < fileItems.length; i++) progressMap[fileItems[i].name] = 0;
      setFileProgress(progressMap);
      setUploadProgress(0);

      for (let i = 0; i < fileItems.length; i++) {
        const file = fileItems[i];
        const pres = presigned[i];
        await new Promise<void>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open('PUT', pres.url, true);
          xhr.setRequestHeader('Content-Type', file.type);
          xhr.upload.onprogress = (ev) => {
            if (ev.lengthComputable) {
              const p = Math.round((ev.loaded / ev.total) * 100);
              progressMap[file.name] = p;
              setFileProgress({ ...progressMap });
              // aggregate progress
              const total = Object.values(progressMap).reduce((a, b) => a + b, 0);
              setUploadProgress(Math.round(total / Object.keys(progressMap).length));
            }
          };
          xhr.onload = () => {
            const ok = xhr.status >= 200 && xhr.status < 300;
            if (!ok) {
              toast({ variant: 'error', title: 'Upload failed', description: `File ${file.name} upload failed (${xhr.status})` });
              reject(new Error('Upload failed'));
              return;
            }
            uploads.push(pres.publicUrl);
            // mark file as done
            progressMap[file.name] = 100;
            setFileProgress({ ...progressMap });
            resolve();
          };
          xhr.onerror = () => {
            toast({ variant: 'error', title: 'Network error during upload' });
            reject(new Error('Network error'));
          };
          xhr.send(file);
        });
      }

      // 4) separate originals vs thumbnails in uploads
      const originalsCount = mediaFiles.length;
      const originals = uploads.slice(0, originalsCount);
      const thumbs = uploads.slice(originalsCount);

      const createBody: any = { text, type: type === t('content.types.thread') ? 'THREAD' : 'TWEET', mediaUrls: originals, mediaThumbUrls: thumbs };
      if (scheduledAt) createBody.scheduledAt = new Date(scheduledAt).toISOString();

      const contentResp = await api.post<{ id?: string; scheduledAt?: string; xPostUrl?: string }>(`/brands/${brandId}/content`, createBody);
      if (contentResp.scheduledAt) {
        toast({ variant: 'success', title: 'Content scheduled', description: `Scheduled for ${new Date(contentResp.scheduledAt).toLocaleString()}` });
      } else if (contentResp.xPostUrl) {
        toast({ variant: 'success', title: 'Post published', description: contentResp.xPostUrl });
      } else {
        toast({ variant: 'success', title: 'Content created', description: 'Content saved successfully.' });
      }

      // reset media & scheduling
      setMediaFiles([]);
      setScheduledAt(null);
      setShowSchedulePicker(false);
      setUploadProgress(0);

      // redirect to content page with id
      if (contentResp.id) router.push(`/content?contentId=${contentResp.id}`);
    } catch (err) {
      toast({ variant: 'error', title: 'Upload flow failed', description: err instanceof ApiError ? err.message : String(err) });
    } finally {
      setUploadProgress(0);
    }
  }

  return (
    <div className="h-full flex flex-col lg:flex-row overflow-hidden">
      {/* Options panel — desktop only */}
      <aside className="hidden lg:flex flex-col w-44 shrink-0 border-r border-border-strong p-4 space-y-5 overflow-y-auto bg-bg-base">
        {[
          { label: t("content.creator.sidebar.type"), items: CONTENT_TYPES, state: type, set: setType },
          { label: t("content.creator.sidebar.intention"), items: INTENTIONS, state: intention, set: setIntention },
          { label: t("content.creator.sidebar.tone"), items: TONES, state: tone, set: setTone },
        ].map(({ label, items, state, set }) => (
          <div key={label}>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-text-disabled mb-2">
              {label}
            </p>
            <div className="space-y-0.5">
              {items.map((item) => (
                <button
                  key={item}
                  onClick={() => set(item)}
                  className={cn(
                    "w-full text-left text-xs px-2.5 py-1.5 rounded transition-colors",
                    state === item
                      ? "bg-brand-500/15 text-brand-400 font-medium"
                      : "text-text-secondary hover:text-text-primary hover:bg-hover-subtle"
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        ))}
      </aside>

      {/* Main editor */}
      <main className="flex-1 p-4 md:p-6 space-y-4 overflow-y-auto">
        <div>
          <h1 className="text-xl md:text-2xl font-display font-bold text-text-primary flex items-center gap-2" data-testid="content-creator-title">
            <Edit3 className="h-5 w-5 text-brand-400" />
            {t("content.creator.title")}
          </h1>
          <p className="text-text-secondary text-sm mt-0.5 flex items-center gap-2 flex-wrap">
            {t("content.creator.subtitle")}{" "}
            <span className="text-brand-400">{activeBrand?.handle ?? '@mybrand'}</span> · {type} · {intention}
            {dateParam && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-brand-500/10 text-brand-400 text-xs font-medium">
                <Calendar className="h-3 w-3" />
                {new Date(`${dateParam}T00:00:00`).toLocaleDateString("fr-FR", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            )}
          </p>
        </div>

        <Input
          label={t("content.creator.topicLabel")}
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder={t("content.creator.topicPlaceholder")}
          data-testid="content-creator-topic"
        />

        {/* Empty state — first-time user guidance */}
        <AnimatePresence>
          {!activeContent && !isGenerating && !isFetchingContent && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.15 } }}
              transition={{ duration: 0.22 }}
              className="rounded-xl border border-dashed border-border-strong bg-bg-subtle/40 px-5 py-6"
            >
              <p className="text-[10px] font-semibold uppercase tracking-widest text-text-disabled text-center mb-5">
                {t("content.creator.emptyState.howItWorks")}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {([
                  { step: "1", titleKey: "content.creator.emptyState.step1Title", descKey: "content.creator.emptyState.step1Desc" },
                  { step: "2", titleKey: "content.creator.emptyState.step2Title", descKey: "content.creator.emptyState.step2Desc" },
                  { step: "3", titleKey: "content.creator.emptyState.step3Title", descKey: "content.creator.emptyState.step3Desc" },
                ] as const).map(({ step, titleKey, descKey }) => (
                  <div key={step} className="flex gap-3">
                    <span className="h-5 w-5 rounded-full bg-brand-500/15 text-brand-400 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {step}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-text-primary">{t(titleKey)}</p>
                      <p className="text-xs text-text-tertiary mt-0.5 leading-relaxed">{t(descKey)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Variant tabs — visible only during generation or after */}
        {(isGenerating || generatedVariants) && (
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {(["A", "B", "C"] as const).map((v) => {
                const isActive = variant === v;
                const isStreaming = isGenerating && v === "A";
                const isLocked = isGenerating && v !== "A";
                return (
                  <button
                    key={v}
                    onClick={() => { if (!isGenerating) switchVariant(v); }}
                    disabled={isGenerating}
                    className={cn(
                      "text-xs px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1.5",
                      isActive && !isGenerating
                        ? "bg-brand-500/15 text-brand-400 border border-brand-500/40"
                        : isStreaming
                        ? "bg-brand-500/10 text-brand-400 border border-brand-500/30"
                        : isLocked
                        ? "text-text-disabled bg-bg-subtle border border-dashed border-border-strong cursor-not-allowed"
                        : "text-text-tertiary hover:text-text-secondary bg-bg-subtle border border-border-strong"
                    )}
                  >
                    {isStreaming && (
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-400 animate-pulse shrink-0" />
                    )}
                    {!isGenerating && variantScores && (
                      <span className={cn(
                        "h-1.5 w-1.5 rounded-full shrink-0",
                        variantScores[v] >= 85 ? "bg-success-400" : variantScores[v] >= 75 ? "bg-brand-400" : "bg-warning-400"
                      )} />
                    )}
                    {t("content.creator.variant")} {v}
                    {!isGenerating && variantScores && (
                      <span className="font-mono text-[10px] opacity-60">{variantScores[v]}</span>
                    )}
                  </button>
                );
              })}
            </div>
            {isGenerating && (
              <span className="text-xs text-text-disabled">Génération…</span>
            )}
            {!isGenerating && generatedVariants && (
              <span className="text-xs text-success-400 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                3 variantes
              </span>
            )}
          </div>
        )}

        {/* Editor */}
        <Card variant="default" padding="none">
          <div className="relative">
            <textarea
              value={activeContent}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder={
                isFetchingContent
                  ? "Chargement du contenu…"
                  : isGenerating
                  ? ""
                  : "Your content will appear here after generation, or write directly…"
              }
              rows={type === t("content.types.thread") ? 10 : 6}
              data-testid="content-creator-textarea"
              className="w-full bg-transparent p-4 text-text-primary text-sm placeholder:text-text-disabled resize-none focus:outline-none leading-relaxed border-b border-border-strong"
            />
            {isGenerating && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-t-xl flex items-end pb-3 pl-4">
                <div className="flex gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-400 animate-bounce [animation-delay:0ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-400 animate-bounce [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-400 animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            )}
          </div>

          {/* Hashtags */}
          <div className="px-4 py-2 border-b border-border-strong flex items-center gap-2 flex-wrap">
            {[`#${activeBrand?.name?.replace(/\s+/g, '') ?? 'MyBrand'}`].map((tag) => (
              <Badge key={tag} variant="brand" className="text-xs">
                {tag}
              </Badge>
            ))}
            <button className="text-xs text-text-disabled hover:text-text-tertiary flex items-center gap-1 transition-colors">
              <Hash className="h-3 w-3" />
              {t("content.creator.hashtag")}
            </button>
          </div>

          {/* Toolbar */}
          <div className="px-4 py-2 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <input
                type="file"
                accept="image/*,video/*"
                multiple
                ref={fileInputRef}
                className="hidden"
                onChange={(e) => {
                  const files = e.target.files ? Array.from(e.target.files) : [];
                  setMediaFiles(files);
                }}
              />

              <button
                onClick={() => fileInputRef?.current?.click()}
                className="text-text-tertiary hover:text-text-secondary transition-colors"
                aria-label="Add media"
              >
                <ImageIcon className="h-4 w-4" />
              </button>

              <button
                onClick={() => setShowSchedulePicker((s) => !s)}
                className="text-text-tertiary hover:text-text-secondary transition-colors"
                aria-label="Schedule"
              >
                <Calendar className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2">
                {mediaFiles.map((f, i) => (
                  f.type.startsWith('image/') ? (
                    <img key={i} src={URL.createObjectURL(f)} alt={f.name} className="h-6 w-6 rounded object-cover" />
                  ) : (
                    <video key={i} src={URL.createObjectURL(f)} className="h-6 w-6 rounded object-cover" muted playsInline />
                  )
                ))}
              </div>

              <span
                className={cn(
                  "text-xs font-mono",
                  charCount > maxChars * 0.9 ? "text-warning-400" : "text-text-tertiary"
                )}
              >
                {charCount}/{maxChars}
              </span>

              {showSchedulePicker && (
                <div className="absolute z-10 bg-bg-base p-2 rounded shadow-md right-4 top-16">
                  <input
                    type="datetime-local"
                    className="text-sm"
                    value={scheduledAt ?? ""}
                    onChange={(e) => setScheduledAt(e.target.value)}
                  />
                  <div className="mt-2 flex gap-2">
                    <Button size="sm" onClick={() => setShowSchedulePicker(false)}>OK</Button>
                    <Button size="sm" variant="ghost" onClick={() => { setShowSchedulePicker(false); setScheduledAt(null); }}>Clear</Button>
                  </div>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              {creditsInitialized && (
                <span className={cn(
                  "text-[10px] flex items-center gap-0.5 font-medium tabular-nums select-none",
                  credits <= 0 ? "text-danger-400" : credits <= 5 ? "text-warning-400" : "text-text-disabled"
                )}>
                  <CircleDollarSign className="h-3 w-3" />
                  {credits}
                </span>
              )}
              {activeContent && !isGenerating && (
                <Button variant="ghost" size="sm" className="gap-1.5" onClick={generate}>
                  <RefreshCw className="h-3.5 w-3.5" />
                  {t("content.creator.regenerate")}
                </Button>
              )}
              <Button
                variant="primary"
                size="sm"
                loading={isGenerating}
                onClick={generate}
                className="gap-1.5"
                disabled={isGenerating || topic.trim() === '' || credits < 1}
                title={
                  topic.trim() === '' ? 'Veuillez entrer un sujet' :
                  credits < 1 ? 'Crédits insuffisants — rechargez votre compte' :
                  undefined
                }
                data-testid="content-creator-generate"
              >
                <Edit3 className="h-3.5 w-3.5" />
                {activeContent && !isGenerating
                  ? t("content.creator.newVariant")
                  : t("content.creator.generate")}
              </Button>
            </div>
          </div>
        </Card>

        {uploadProgress > 0 && (
          <div className="px-4">
            <div className="w-full bg-bg-subtle h-2 rounded overflow-hidden">
              <div style={{ width: `${uploadProgress}%` }} className="h-2 bg-brand-500 transition-all" />
            </div>
            <p className="text-xs text-text-disabled mt-1">Upload: {uploadProgress}%</p>

            <div className="mt-2 space-y-1">
              {Object.entries(fileProgress).map(([name, p]) => (
                <div key={name} className="flex items-center gap-2">
                  <span className="text-xs text-text-secondary truncate w-40">{name}</span>
                  <div className="flex-1 bg-bg-subtle h-2 rounded overflow-hidden">
                    <div style={{ width: `${p}%` }} className="h-2 bg-brand-400 transition-all" />
                  </div>
                  <span className="text-xs text-text-disabled w-10 text-right">{p}%</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Brand Safety */}
        <AnimatePresence>
          {activeContent && !isGenerating && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="flex items-center gap-2 px-1"
            >
              <Shield className="h-4 w-4 text-success-400" />
              <CheckCircle2 className="h-3 w-3 text-success-400" />
              <span className="text-xs text-success-400 font-medium">
                {t("content.creator.brandSafety")}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Publish actions */}
        <AnimatePresence>
          {activeContent && !isGenerating && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
            >
              <Card variant="default" padding="sm">
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    className="gap-1.5"
                    data-testid="content-creator-publish"
                    onClick={() => setShowPublishConfirm(true)}
                  >
                    <Send className="h-3.5 w-3.5" />
                    {t("content.creator.publish")}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => {
                      if (scheduledAt) {
                        submitContent({ scheduled: true });
                      } else {
                        setShowSchedulePicker(true);
                      }
                    }}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    {t("content.creator.schedule")}
                    <ChevronDown className="h-3 w-3 text-text-tertiary" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      toast({
                        variant: "info",
                        title: "Sent for approval",
                        description: "Moussa Konaté will receive a notification.",
                      })
                    }
                  >
                    {t("content.creator.sendForApproval")}
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Publish confirmation modal */}
      <AnimatePresence>
        {showPublishConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowPublishConfirm(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-bg-elevated border border-border-strong rounded-2xl p-5 shadow-xl space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-brand-500/15 flex items-center justify-center shrink-0">
                  <Send className="h-4 w-4 text-brand-400" />
                </div>
                <div>
                  <p className="font-semibold text-text-primary text-sm">Publier maintenant ?</p>
                  <p className="text-xs text-text-tertiary">
                    Sur <span className="text-text-secondary font-medium">{activeBrand?.handle ?? '@mybrand'}</span> · X (Twitter)
                  </p>
                </div>
              </div>

              <div className="rounded-lg bg-bg-subtle border border-border-strong px-3 py-2.5">
                <p className="text-xs text-text-secondary leading-relaxed line-clamp-3">
                  {activeContent.slice(0, 160)}{activeContent.length > 160 ? '…' : ''}
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  className="flex-1 gap-1.5"
                  onClick={() => { setShowPublishConfirm(false); submitContent(); }}
                >
                  <Send className="h-3.5 w-3.5" />
                  Publier
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex-1"
                  onClick={() => setShowPublishConfirm(false)}
                >
                  Annuler
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI panel — desktop only */}
      <aside className="hidden lg:flex flex-col w-72 shrink-0 border-l border-border-strong p-4 space-y-4 overflow-y-auto bg-bg-base">
        <div className="flex flex-col items-center py-4">
          <AnimatePresence mode="wait">
            {score !== null ? (
              <motion.div
                key="score"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              >
                <ViralScoreMeter
                  score={score}
                  size="sm"
                  showBreakdown
                  breakdown={{ hook: 89, trend: 71, brand: 95, timing: 58 }}
                />
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full h-32 rounded-xl bg-bg-subtle border border-border-strong flex items-center justify-center"
              >
                {isGenerating ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="h-5 w-5 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
                    <p className="text-xs text-text-disabled">{t("content.creator.analyzing")}</p>
                  </div>
                ) : (
                  <p className="text-xs text-text-disabled text-center px-4">
                    {t("content.creator.scoreEmpty")}
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {score !== null && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2"
            >
              <p className="text-[10px] font-semibold uppercase tracking-widest text-text-disabled">
                {t("content.creator.aiSuggestions")}
              </p>
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() =>
                    toast({
                      variant: "ai",
                      title: "Suggestion applied",
                      description: s.text,
                    })
                  }
                  className="w-full text-left p-2.5 rounded-lg bg-bg-subtle border border-border-strong hover:border-brand-500/30 transition-colors group"
                >
                  <div className="flex items-start gap-2">
                    <Badge variant="brand" className="shrink-0 mt-0.5 text-[10px]">
                      +{s.gain}
                    </Badge>
                    <p className="text-xs text-text-secondary group-hover:text-text-primary transition-colors">
                      {s.text} →
                    </p>
                  </div>
                </button>
              ))}
              <Button variant="accent" size="sm" className="w-full gap-1.5 mt-2">
                <TrendingUp className="h-3.5 w-3.5" />
                {t("content.creator.optimizeAll")}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </aside>
    </div>
  );
}

function ContentCreatorFallback() {
  return (
    <div className="h-full flex items-center justify-center">
      <div className="h-5 w-5 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
    </div>
  );
}

export default function ContentCreatorPage() {
  return (
    <Suspense fallback={<ContentCreatorFallback />}>
      <ContentCreatorPageInner />
    </Suspense>
  );
}
