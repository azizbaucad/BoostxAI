'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, Plus, CalendarDays, Download, FlaskConical, X, Clock, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/store/toast';

const DAYS = ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'];

const MONTHS_FR = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

type PostStatus = 'published' | 'scheduled' | 'review' | 'draft';

interface CalendarPost {
  id: string;
  time: string;
  type: string;
  score: number;
  status: PostStatus;
  text?: string;
}

interface PopupAnchor {
  x: number;
  y: number;
  side: 'right' | 'left';
}

const STATUS_COLORS: Record<PostStatus, string> = {
  published: 'text-success-400 border-success-500/40 bg-success-500/10',
  scheduled: 'text-status-scheduled border-[#A78BFA]/40 bg-[#A78BFA]/10',
  review: 'text-warning-400 border-warning-500/40 bg-warning-500/10',
  draft: 'text-text-tertiary border-border-strong bg-bg-subtle',
};

const STATUS_DOT: Record<PostStatus, string> = {
  published: 'bg-success-400',
  scheduled: 'bg-[#A78BFA]',
  review: 'bg-warning-400',
  draft: 'bg-text-tertiary',
};

const STATUS_LABEL: Record<PostStatus, string> = {
  published: 'Publié',
  scheduled: 'Planifié',
  review: 'En révision',
  draft: 'Brouillon',
};

const DEMO_POSTS: Record<string, CalendarPost[]> = {
  '15': [{ id: 'p1', time: '8h00', type: 'Thread', score: 78, status: 'published' }],
  '18': [{ id: 'p2', time: '13h00', type: 'Post', score: 84, status: 'published' }],
  '22': [{ id: 'p3', time: '18h30', type: 'Carrousel', score: 0, status: 'review' }],
  '25': [
    { id: 'p4', time: '8h00', type: 'Post', score: 0, status: 'scheduled' },
    { id: 'p5', time: '20h00', type: 'Thread', score: 0, status: 'draft' },
  ],
  '28': [{ id: 'p6', time: '18h30', type: 'Thread', score: 0, status: 'draft' }],
};

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1;
}

const POPUP_W = 288;
const POPUP_H_EST = 320;

function calcPopupPos(cellEl: HTMLElement): PopupAnchor {
  const rect = cellEl.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // Prefer right side; fall back to left
  const spaceRight = vw - rect.right;
  const side: 'right' | 'left' = spaceRight >= POPUP_W + 12 ? 'right' : 'left';

  const x = side === 'right'
    ? rect.right + 8
    : rect.left - POPUP_W - 8;

  // Align top with cell, clamp to viewport
  const y = Math.max(8, Math.min(rect.top, vh - POPUP_H_EST - 8));

  return { x: Math.round(x), y: Math.round(y), side };
}

export default function CalendarPage() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selected, setSelected] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<PopupAnchor | null>(null);
  const [posts, setPosts] = useState<Record<string, CalendarPost[]>>(DEMO_POSTS);
  const [isDemo, setIsDemo] = useState(true);
  const popupRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Fetch posts
  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || '';
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (!token) { setPosts(DEMO_POSTS); setIsDemo(true); return; }

    const cleanApiUrl = apiUrl.replace(/\/api\/v1$/, '');
    const controller = new AbortController();

    fetch(`${cleanApiUrl}/api/v1/calendar/posts?year=${year}&month=${month + 1}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data === 'object' && Object.keys(data).length > 0) {
          setPosts(data); setIsDemo(false);
        } else { setPosts(DEMO_POSTS); setIsDemo(true); }
      })
      .catch(() => { setPosts(DEMO_POSTS); setIsDemo(true); });

    return () => controller.abort();
  }, [year, month]);

  // Close popup on outside click
  useEffect(() => {
    if (!selected) return;
    const handler = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        // Also check we didn't click a calendar cell (those handle their own toggle)
        const target = e.target as HTMLElement;
        if (!target.closest('[data-calendar-cell]')) {
          setSelected(null);
          setAnchor(null);
        }
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [selected]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setSelected(null); setAnchor(null); }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  // Close popup on scroll (reposition would be complex; simpler UX = close)
  useEffect(() => {
    if (!selected) return;
    const handler = () => { setSelected(null); setAnchor(null); };
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, [selected]);

  const closePopup = useCallback(() => { setSelected(null); setAnchor(null); }, []);

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;
  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();

  const prevMonth = useCallback(() => {
    closePopup();
    if (month === 0) { setMonth(11); setYear((y) => y - 1); }
    else setMonth((m) => m - 1);
  }, [month, closePopup]);

  const nextMonth = useCallback(() => {
    closePopup();
    if (month === 11) { setMonth(0); setYear((y) => y + 1); }
    else setMonth((m) => m + 1);
  }, [month, closePopup]);

  const goToToday = () => { closePopup(); setYear(today.getFullYear()); setMonth(today.getMonth()); };

  const totalScheduled = Object.values(posts).flat().filter(
    (p) => p.status === 'scheduled' || p.status === 'draft'
  ).length;

  const handleCellClick = useCallback((e: React.MouseEvent<HTMLDivElement>, dayKey: string) => {
    if (selected === dayKey) { closePopup(); return; }
    const pos = calcPopupPos(e.currentTarget);
    setSelected(dayKey);
    setAnchor(pos);
  }, [selected, closePopup]);

  const dayPosts = selected ? (posts[selected] ?? []) : [];

  return (
    <div className="p-6 space-y-6">
      {/* Demo banner */}
      {isDemo && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-warning-500/10 border border-warning-500/30 text-warning-400 text-sm">
          <FlaskConical className="h-4 w-4 shrink-0" />
          <span>Données de démonstration — connectez votre compte X pour voir vos vraies données.</span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-display font-bold text-text-primary flex items-center gap-2">
            <CalendarDays className="h-6 w-6 text-brand-400" />
            Calendrier Éditorial
          </h1>
          <div className="flex items-center gap-1">
            <button
              onClick={prevMonth}
              className="h-7 w-7 rounded flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-hover-overlay transition-colors"
              aria-label="Mois précédent"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-semibold text-text-primary px-3 py-0.5 select-none">
              {MONTHS_FR[month].toUpperCase()} {year}
            </span>
            <button
              onClick={nextMonth}
              className="h-7 w-7 rounded flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-hover-overlay transition-colors"
              aria-label="Mois suivant"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          {!isCurrentMonth && (
            <button onClick={goToToday} className="text-xs text-brand-400 hover:text-brand-300 transition-colors">
              Aujourd'hui
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-3 pr-3 border-r border-border-strong">
            <span className="text-xs text-text-tertiary">
              <span className="text-text-primary font-semibold">{totalScheduled}</span> planifiés
            </span>
          </div>

          <div className="hidden md:flex items-center gap-3">
            {(Object.keys(STATUS_DOT) as PostStatus[]).map((key) => (
              <div key={key} className="flex items-center gap-1.5">
                <span className={cn('h-2 w-2 rounded-full', STATUS_DOT[key])} />
                <span className="text-xs text-text-tertiary capitalize">{key}</span>
              </div>
            ))}
          </div>

          <Button
            variant="ghost" size="sm"
            className="gap-1.5 text-text-secondary hover:text-text-primary"
            onClick={() => toast({ variant: 'info', title: 'Export', description: 'Export CSV not implemented yet' })}
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>

          <Button
            variant="primary" size="sm" className="gap-1.5"
            onClick={() => {
              const d = new Date();
              const s = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
              router.push(`/content?date=${s}`);
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            Planifier
          </Button>
        </div>
      </div>

      {/* Calendar grid */}
      <Card variant="default" padding="none">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-border-strong">
          {DAYS.map((d) => (
            <div key={d} className="py-3 text-center text-xs font-semibold text-text-tertiary uppercase tracking-wider">
              {d}
            </div>
          ))}
        </div>

        {/* Cells */}
        <div className="grid grid-cols-7">
          {Array.from({ length: totalCells }, (_, i) => {
            const dayNum = i - firstDay + 1;
            const isCurrentMonthDay = dayNum >= 1 && dayNum <= daysInMonth;
            const dayKey = String(dayNum);
            const dayPosts = posts[dayKey] ?? [];
            const isToday = isCurrentMonth && dayNum === today.getDate();
            const isSelected = selected === dayKey;

            return (
              <div
                key={i}
                data-calendar-cell
                onClick={(e) => isCurrentMonthDay && handleCellClick(e, dayKey)}
                className={cn(
                  'min-h-[100px] p-2 border-b border-r border-border-strong/50 group relative transition-colors',
                  isCurrentMonthDay ? 'cursor-pointer' : 'cursor-default opacity-25',
                  isSelected && 'bg-brand-500/5 ring-1 ring-inset ring-brand-500/30',
                  isCurrentMonthDay && !isSelected && 'hover:bg-hover-micro',
                  (i + 1) % 7 === 0 && 'border-r-0',
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={cn(
                      'text-xs font-medium h-5 w-5 rounded-full flex items-center justify-center',
                      isToday ? 'bg-brand-500 text-white font-bold' : 'text-text-tertiary',
                    )}
                  >
                    {isCurrentMonthDay ? dayNum : ''}
                  </span>
                  {isCurrentMonthDay && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const s = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                        router.push(`/content?date=${s}`);
                      }}
                      className="opacity-0 group-hover:opacity-100 h-4 w-4 rounded flex items-center justify-center text-text-tertiary hover:text-brand-400 transition-all"
                      aria-label="Ajouter un post"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <div className="space-y-1">
                  {dayPosts.slice(0, 3).map((post) => (
                    <div
                      key={post.id}
                      className={cn(
                        'px-1.5 py-1 rounded text-[10px] border leading-tight cursor-pointer',
                        'hover:opacity-80 transition-opacity',
                        STATUS_COLORS[post.status],
                      )}
                      title={post.text}
                    >
                      <div className="flex items-center gap-1">
                        <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', STATUS_DOT[post.status])} />
                        <span className="font-medium">{post.time}</span>
                      </div>
                      <span className="text-text-tertiary">{post.type}</span>
                      {post.score > 0 && (
                        <span className="ml-1 text-brand-400 font-mono">· {post.score}</span>
                      )}
                    </div>
                  ))}
                  {dayPosts.length > 3 && (
                    <div className="text-[10px] text-text-tertiary pl-1">+{dayPosts.length - 3} autres</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Floating popup — Google Calendar style */}
      {selected && anchor && (
        <div
          ref={popupRef}
          style={{
            position: 'fixed',
            left: anchor.x,
            top: anchor.y,
            width: POPUP_W,
            zIndex: 400,
          }}
          className={cn(
            'bg-bg-elevated border border-border-strong rounded-xl shadow-xl overflow-hidden',
            'animate-in fade-in-0 zoom-in-95 duration-150',
            anchor.side === 'right' ? 'origin-top-left' : 'origin-top-right',
          )}
          role="dialog"
          aria-label={`Détails du ${selected} ${MONTHS_FR[month]} ${year}`}
        >
          {/* Popup header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border-strong">
            <div>
              <p className="text-[11px] font-medium text-text-tertiary uppercase tracking-wider">
                {MONTHS_FR[month]} {year}
              </p>
              <h3 className="text-base font-bold text-text-primary leading-tight">
                {Number(selected)} {MONTHS_FR[month]}
              </h3>
            </div>
            <button
              onClick={closePopup}
              className="h-7 w-7 rounded-md flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-hover-overlay transition-colors"
              aria-label="Fermer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Posts list */}
          <div className="p-3 space-y-2 max-h-[240px] overflow-y-auto">
            {dayPosts.length > 0 ? (
              dayPosts.map((post) => (
                <div
                  key={post.id}
                  className={cn(
                    'flex items-start gap-3 p-2.5 rounded-lg border cursor-pointer hover:opacity-80 transition-opacity',
                    STATUS_COLORS[post.status],
                  )}
                >
                  <span className={cn('h-2 w-2 rounded-full shrink-0 mt-1', STATUS_DOT[post.status])} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="flex items-center gap-1 text-xs font-semibold">
                        <Clock className="h-3 w-3 opacity-60" />
                        {post.time}
                      </span>
                      <Badge variant="secondary" className="text-[10px] py-0 px-1.5">{post.type}</Badge>
                      <span className="text-[10px] opacity-70">{STATUS_LABEL[post.status]}</span>
                    </div>
                    {post.score > 0 && (
                      <div className="flex items-center gap-1 mt-1 text-brand-400 text-xs font-mono">
                        <Zap className="h-3 w-3" />
                        Score viral : {post.score}
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-5 gap-1.5 text-text-tertiary">
                <CalendarDays className="h-7 w-7 opacity-25" />
                <p className="text-xs">Aucun post planifié ce jour.</p>
              </div>
            )}
          </div>

          {/* Popup footer — CTA */}
          <div className="px-3 pb-3">
            <Button
              variant="primary"
              size="sm"
              className="w-full gap-1.5"
              onClick={() => {
                const s = `${year}-${String(month + 1).padStart(2, '0')}-${String(Number(selected)).padStart(2, '0')}`;
                router.push(`/content?date=${s}`);
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              Planifier un post ce jour
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
