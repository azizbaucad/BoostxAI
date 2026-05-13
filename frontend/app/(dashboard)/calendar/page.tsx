'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, Plus, CalendarDays, Download, FlaskConical } from 'lucide-react';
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

// Demo data — replace with API call in production
const DEMO_POSTS: Record<string, CalendarPost[]> = {
  '15': [{ id: 'p1', time: '8h00', type: 'Thread', score: 78, status: 'published' }],
  '18': [{ id: 'p2', time: '13h00', type: 'Post', score: 84, status: 'published' }],
  '22': [{ id: 'p3', time: '18h30', type: 'Carrousel', score: 0, status: 'review' }],
  '25': [{ id: 'p4', time: '8h00', type: 'Post', score: 0, status: 'scheduled' }, { id: 'p5', time: '20h00', type: 'Thread', score: 0, status: 'draft' }],
  '28': [{ id: 'p6', time: '18h30', type: 'Thread', score: 0, status: 'draft' }],
};

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1;
}

export default function CalendarPage() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selected, setSelected] = useState<string | null>(null);
  const [posts, setPosts] = useState<Record<string, CalendarPost[]>>(DEMO_POSTS);
  const [isDemo, setIsDemo] = useState(true);
  const detailPanelRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || '';
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

    if (!token) {
      setPosts(DEMO_POSTS);
      setIsDemo(true);
      return;
    }

    const cleanApiUrl = apiUrl.replace(/\/api\/v1$/, '');
    const controller = new AbortController();

    fetch(`${cleanApiUrl}/api/v1/calendar/posts?year=${year}&month=${month + 1}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data === 'object' && Object.keys(data).length > 0) {
          setPosts(data);
          setIsDemo(false);
        } else {
          setPosts(DEMO_POSTS);
          setIsDemo(true);
        }
      })
      .catch(() => {
        setPosts(DEMO_POSTS);
        setIsDemo(true);
      });

    return () => controller.abort();
  }, [year, month]);

  useEffect(() => {
    if (selected && detailPanelRef.current && window.innerWidth < 768) {
      detailPanelRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [selected]);

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;

  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();

  const prevMonth = useCallback(() => {
    setSelected(null);
    if (month === 0) { setMonth(11); setYear((y) => y - 1); }
    else setMonth((m) => m - 1);
  }, [month]);

  const nextMonth = useCallback(() => {
    setSelected(null);
    if (month === 11) { setMonth(0); setYear((y) => y + 1); }
    else setMonth((m) => m + 1);
  }, [month]);

  const goToToday = () => {
    setSelected(null);
    setYear(today.getFullYear());
    setMonth(today.getMonth());
  };

  // Count scheduled posts this month
  const totalScheduled = Object.values(posts).flat().filter(
    (p) => p.status === 'scheduled' || p.status === 'draft'
  ).length;

  return (
    <div className="p-6 space-y-6">
      {/* Demo data banner */}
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
            <button
              onClick={goToToday}
              className="text-xs text-brand-400 hover:text-brand-300 transition-colors"
            >
              Aujourd'hui
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Stats */}
          <div className="hidden sm:flex items-center gap-3 pr-3 border-r border-border-strong">
            <span className="text-xs text-text-tertiary">
              <span className="text-text-primary font-semibold">{totalScheduled}</span> planifiés
            </span>
          </div>

          {/* Legend */}
          <div className="hidden md:flex items-center gap-3">
            {(Object.keys(STATUS_DOT) as PostStatus[]).map((key) => (
              <div key={key} className="flex items-center gap-1.5">
                <span className={cn('h-2 w-2 rounded-full', STATUS_DOT[key])} />
                <span className="text-xs text-text-tertiary capitalize">{key}</span>
              </div>
            ))}
          </div>

          <Button variant="ghost" size="sm" className="gap-1.5 text-text-secondary hover:text-text-primary" onClick={() => toast({ variant: 'info', title: 'Export', description: 'Export CSV not implemented yet' })}>
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>

          <Button
            variant="primary"
            size="sm"
            className="gap-1.5"
            onClick={() => {
              const d = new Date();
              const s = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
              router.push(`/dashboard/content?date=${s}`);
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

        {/* Calendar cells */}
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
                onClick={() => isCurrentMonthDay && setSelected(isSelected ? null : dayKey)}
                className={cn(
                  'min-h-[100px] p-2 border-b border-r border-border-strong/50 group relative transition-colors',
                  isCurrentMonthDay ? 'cursor-pointer' : 'cursor-default opacity-25',
                  isSelected && 'bg-brand-500/5 ring-1 ring-inset ring-brand-500/30',
                  isCurrentMonthDay && !isSelected && 'hover:bg-hover-micro',
                  // Remove right border on last column
                  (i + 1) % 7 === 0 && 'border-r-0',
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={cn(
                      'text-xs font-medium h-5 w-5 rounded-full flex items-center justify-center',
                      isToday
                        ? 'bg-brand-500 text-white font-bold'
                        : 'text-text-tertiary',
                    )}
                  >
                    {isCurrentMonthDay ? dayNum : ''}
                  </span>
                  {isCurrentMonthDay && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const day = dayNum;
                        const s = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                        router.push(`/dashboard/content?date=${s}`);
                      }}
                      className="opacity-0 group-hover:opacity-100 h-4 w-4 rounded flex items-center justify-center text-text-tertiary hover:text-brand-400 transition-all"
                      aria-label="Add post"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <div className="space-y-1">
                  {dayPosts.slice(0, 3).map((post) => (
                    <div
                      key={post.id}
                      onClick={(e) => { e.stopPropagation(); setSelected(dayKey); }}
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
                    <div className="text-[10px] text-text-tertiary pl-1">
                      +{dayPosts.length - 3} autres
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Selected day detail panel */}
      {selected && (
        <div ref={detailPanelRef} className="bg-bg-elevated border border-border-strong rounded-xl p-4 space-y-3 scroll-mt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-text-primary">
              {Number(selected)} {MONTHS_FR[month]} {year}
            </h3>
            <button
              onClick={() => setSelected(null)}
              className="h-7 w-7 rounded-md flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-hover-overlay transition-colors"
              aria-label="Fermer le panneau"
            >
              ✕
            </button>
          </div>
          {posts[selected]?.length ? (
            <div className="space-y-2">
              {posts[selected].map((post) => (
                <div key={post.id} className={cn('flex items-center gap-3 p-3 rounded-lg border', STATUS_COLORS[post.status])}>
                  <span className={cn('h-2 w-2 rounded-full shrink-0', STATUS_DOT[post.status])} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium">{post.time}</span>
                      <Badge variant="secondary" className="text-[10px] py-0">{post.type}</Badge>
                      {post.score > 0 && <span className="text-xs text-brand-400 font-mono">Score: {post.score}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-6 gap-2 text-text-tertiary">
              <CalendarDays className="h-8 w-8 opacity-30" />
              <p className="text-sm">Aucun post planifié ce jour.</p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-1 gap-1.5"
                onClick={() => {
                  const s = `${year}-${String(month + 1).padStart(2, '0')}-${String(Number(selected)).padStart(2, '0')}`;
                  router.push(`/dashboard/content?date=${s}`);
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                Ajouter un post
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
