"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { ViralScoreMeter } from "@/components/ui/viral-score-meter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useStreamingText } from "@/hooks/use-streaming-text";
import { toast } from "@/store/toast";
import { cn } from "@/lib/utils";
import {
  Calendar,
  ChevronDown,
  CheckCircle2,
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

const GENERATED_TEXTS = [
  `Your money, your rules. 💳\n\nWith Djamo, manage your finances like never before — virtual cards, instant transfers and zero hidden fees.\n\nThe fintech redefining banking in Africa. 🇸🇳\n\n#Djamo #Fintech #Senegal`,
  `The real question isn't "why use fintech?"\n\nIt's "why didn't I do it sooner?"\n\n→ Instant access to your money\n→ Visa cards accepted worldwide\n→ Smart automatic savings\n\nDjamo — the bank Africa deserved. 🚀`,
  `Thread 🧵: How Djamo changed the way 2M Africans manage their money…\n\n1/ The story begins in 2020 with a simple frustration: why is it so hard to send money to your family?`,
];

export default function ContentCreatorPage() {
  const { t } = useTranslation();
  const [type, setType] = useState(t("content.types.post"));
  const [intention, setIntention] = useState(t("content.intentions.engagement"));
  const [tone, setTone] = useState(t("content.tones.bold"));
  const [topic, setTopic] = useState("");
  const [content, setContent] = useState("");
  const [score, setScore] = useState<number | null>(null);
  const [variant, setVariant] = useState<"A" | "B" | "C">("A");
  const [genIdx, setGenIdx] = useState(0);
  const [generatedVariants, setGeneratedVariants] = useState<string[] | null>(null);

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

  const { displayed, isStreaming, stream, reset } = useStreamingText({
    charsPerTick: 4,
    intervalMs: 16,
    onComplete: () => {
      setScore(72 + Math.floor(Math.random() * 25));
      toast({
        variant: "ai",
        title: "Content generated",
        description: "Viral score is ready. Check the AI suggestions.",
      });
    },
  });

  const charCount = content.length || displayed.length;
  const maxChars = type === t("content.types.thread") ? 2800 : 280;

  function generate() {
    // Validation: require a topic/subject before generating
    if (topic.trim() === "") {
      toast({ variant: "error", title: "Veuillez entrer un sujet" });
      return;
    }

    const base = genIdx % GENERATED_TEXTS.length;
    const variants = [
      GENERATED_TEXTS[base],
      GENERATED_TEXTS[(base + 1) % GENERATED_TEXTS.length],
      GENERATED_TEXTS[(base + 2) % GENERATED_TEXTS.length],
    ];
    setGeneratedVariants(variants);
    setGenIdx((i) => i + 1);
    setContent("");
    setScore(null);
    setVariant("A");
    stream(variants[0]);
  }

  function handleContentChange(val: string) {
    reset();
    setContent(val.slice(0, maxChars));
    setScore(null);
  }

  const activeContent = displayed || content;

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
          <p className="text-text-secondary text-sm mt-0.5">
            {t("content.creator.subtitle")}{" "}
            <span className="text-brand-400">@DjamoApp</span> · {type} · {intention}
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

        {/* Variant tabs */}
        <div className="flex gap-1">
          {(["A", "B", "C"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setVariant(v)}
              className={cn(
                "text-xs px-3 py-1.5 rounded-md font-medium transition-colors",
                variant === v
                  ? "bg-brand-500/15 text-brand-400 border border-brand-500/40"
                  : "text-text-tertiary hover:text-text-secondary bg-bg-subtle border border-border-strong"
              )}
            >
              {t("content.creator.variant")} {v}
            </button>
          ))}
        </div>

        {/* Editor */}
        <Card variant="default" padding="none">
          <div className="relative">
            <textarea
              value={activeContent}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder={
                isStreaming
                  ? ""
                  : "Your content will appear here after generation, or write directly…"
              }
              rows={type === t("content.types.thread") ? 10 : 6}
              data-testid="content-creator-textarea"
              className="w-full bg-transparent p-4 text-text-primary text-sm placeholder:text-text-disabled resize-none focus:outline-none leading-relaxed border-b border-border-strong"
            />
            {isStreaming && (
              <span className="inline-block w-0.5 h-4 bg-brand-400 ml-px animate-pulse absolute" />
            )}
            {isStreaming && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-t-xl">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-brand-500/5 to-transparent shimmer" />
              </div>
            )}
          </div>

          {/* Hashtags */}
          <div className="px-4 py-2 border-b border-border-strong flex items-center gap-2 flex-wrap">
            {["#Fintech", "#Senegal", "#Djamo"].map((tag) => (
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
              <button className="text-text-tertiary hover:text-text-secondary transition-colors">
                <ImageIcon className="h-4 w-4" />
              </button>
              <button className="text-text-tertiary hover:text-text-secondary transition-colors">
                <Calendar className="h-4 w-4" />
              </button>
              <span
                className={cn(
                  "text-xs font-mono",
                  charCount > maxChars * 0.9 ? "text-warning-400" : "text-text-tertiary"
                )}
              >
                {charCount}/{maxChars}
              </span>
            </div>
            <div className="flex gap-2">
              {activeContent && !isStreaming && (
                <Button variant="ghost" size="sm" className="gap-1.5" onClick={generate}>
                  <RefreshCw className="h-3.5 w-3.5" />
                  {t("content.creator.regenerate")}
                </Button>
              )}
              <Button
                variant="primary"
                size="sm"
                loading={isStreaming}
                onClick={generate}
                className="gap-1.5"
                disabled={isStreaming || topic.trim() === ''}
                title={topic.trim() === '' ? 'Veuillez entrer un sujet' : undefined}
                data-testid="content-creator-generate"
              >
                <Edit3 className="h-3.5 w-3.5" />
                {activeContent && !isStreaming
                  ? t("content.creator.newVariant")
                  : t("content.creator.generate")}
              </Button>
            </div>
          </div>
        </Card>

        {/* Brand Safety */}
        <AnimatePresence>
          {activeContent && !isStreaming && (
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
          {activeContent && !isStreaming && (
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
                    onClick={() =>
                      toast({
                        variant: "success",
                        title: "Post published",
                        description: "Your content is live on @DjamoApp.",
                      })
                    }
                  >
                    <Send className="h-3.5 w-3.5" />
                    {t("content.creator.publish")}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="gap-1.5"
                    onClick={() =>
                      toast({
                        variant: 'success',
                        title: 'Content scheduled',
                        description: 'Content scheduled for 6:30pm',
                      })
                    }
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
                {isStreaming ? (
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
