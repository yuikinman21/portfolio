'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { IconType } from 'react-icons';
import { SiZenn, SiQiita, SiNote } from 'react-icons/si';
import type { NewsFeed, NewsItem, NewsSource } from '@/app/lib/news';

/** テロップに流す件数（全配信元を混ぜた新しい順の先頭から） */
const MAX_ITEMS = 4;
/** 1 件を表示しておく時間(ms) */
const INTERVAL_MS = 5000;

const SOURCE_STYLE: Record<NewsSource, { label: string; icon: IconType; className: string }> = {
  zenn: { label: 'Zenn', icon: SiZenn, className: 'text-sky-600 bg-sky-50 border-sky-100' },
  qiita: { label: 'Qiita', icon: SiQiita, className: 'text-green-600 bg-green-50 border-green-100' },
  note: { label: 'note', icon: SiNote, className: 'text-slate-700 bg-slate-100 border-slate-200' },
};

const formatDate = (iso: string) => {
  // サーバーとブラウザで日付がずれないよう、日本時間に固定して表示する
  const d = new Date(iso);
  const p = new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d);
  const get = (t: string) => p.find((x) => x.type === t)?.value ?? '';
  return `${get('year')}.${get('month')}.${get('day')}`;
};

/**
 * ヘッダー直下に置く、Zenn / Qiita / note の最新投稿の 1 行テロップ（#169）。
 *
 * - 数秒ごとに 1 件ずつ切り替える。マウスを乗せている間・キーボードで中にいる間は止め、
 *   前後ボタンを押したら以降は自動で切り替えない（勝手に動き続けないように）。
 * - 動きを減らす設定では自動で切り替えない。
 * - 読み込み中も高さを確保しておき、記事が届いたときに下のグリッドが押し下がらないようにする。
 *   取得に失敗したとき・記事が 0 件のときはテロップごと出さない。
 */
export default function NewsTicker() {
  const [items, setItems] = useState<NewsItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [index, setIndex] = useState(0);
  // 切り替えの向き（1: 次へ・自動 / -1: 前へ）。押した矢印の向きに流すために使う
  const [direction, setDirection] = useState(1);
  const [hovered, setHovered] = useState(false);
  const [stopped, setStopped] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/news', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`news ${res.status}`))))
      .then((feed: NewsFeed) => setItems(feed.items.slice(0, MAX_ITEMS)))
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error('[news] failed to load', error);
        setFailed(true);
      });
    return () => controller.abort();
  }, []);

  const count = items?.length ?? 0;
  const paused = hovered || stopped || !!reduceMotion;

  useEffect(() => {
    if (paused || count < 2) return;
    const timer = setInterval(() => {
      setDirection(1);
      setIndex((i) => (i + 1) % count);
    }, INTERVAL_MS);
    return () => clearInterval(timer);
  }, [paused, count]);

  if (failed || (items && count === 0)) return null;

  const step = (delta: number) => {
    setStopped(true);
    setDirection(delta);
    setIndex((i) => (i + delta + count) % count);
  };
  const item = items?.[index];

  return (
    <motion.section
      aria-label="最新の投稿"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.5 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHovered(false); }}
      // ヘッダーとひと続きに見せるため、親の space-y-10 より詰める。
      // ホバー中（＝自動切り替えが止まっている間）は、他のボックスと同じく枠をテーマ色にし、内側に 2px の縁を重ねる（.bento-card::after に相当）
      className="-mt-6 flex h-12 items-center gap-3 rounded-full border border-gray-100 bg-white pl-4 pr-1.5 shadow-xs transition-[border-color,box-shadow] duration-300 hover:border-[rgba(99,102,241,0.35)] hover:shadow-[inset_0_0_0_2px_rgba(99,102,241,0.18),0_1px_2px_0_rgba(0,0,0,0.05)] focus-within:border-[rgba(99,102,241,0.35)] focus-within:shadow-[inset_0_0_0_2px_rgba(99,102,241,0.18),0_1px_2px_0_rgba(0,0,0,0.05)]"
    >
      <p className="flex shrink-0 items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-indigo-600">
        <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" aria-hidden />
        Latest
      </p>
      <span className="h-4 w-px shrink-0 bg-slate-200" aria-hidden />

      <div className="relative h-full min-w-0 flex-1 overflow-hidden">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          {item ? (
            <motion.a
              key={item.url}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              title={item.title}
              custom={direction}
              variants={reduceMotion ? fadeVariants : slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="group/news absolute inset-0 flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-indigo-500"
            >
              <SourceBadge source={item.source} />
              <span className="min-w-0 truncate text-sm font-bold text-slate-700 transition-colors group-hover/news:text-indigo-600">
                {item.title}
              </span>
              <time dateTime={item.publishedAt} className="hidden shrink-0 font-mono text-[10px] text-slate-400 sm:inline">
                {formatDate(item.publishedAt)}
              </time>
            </motion.a>
          ) : (
            // 読み込み中のプレースホルダー（高さは親の h-12 で確保済み）
            <div key="loading" className="absolute inset-0 flex items-center gap-2.5" aria-hidden>
              <span className="h-5 w-14 rounded bg-slate-100 animate-pulse" />
              <span className="h-3 w-48 max-w-full rounded bg-slate-100 animate-pulse" />
            </div>
          )}
        </AnimatePresence>
      </div>

      {count > 1 && (
        <div className="flex shrink-0 items-center">
          <span className="mr-1 hidden font-mono text-[10px] text-slate-400 sm:inline" aria-live="off">
            {index + 1}/{count}
          </span>
          <StepButton label="前の投稿" onClick={() => step(-1)} d="M15 19l-7-7 7-7" />
          <StepButton label="次の投稿" onClick={() => step(1)} d="M9 5l7 7-7 7" />
        </div>
      )}
    </motion.section>
  );
}

// 押した矢印の向きに流す: 次へは右から入って左へ抜け、前へはその逆。
// 抜けていく側も最新の向きで動くよう、向きは AnimatePresence の custom から受け取る。
const slideVariants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 24 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -24 }),
};
const fadeVariants = { enter: { opacity: 0 }, center: { opacity: 1 }, exit: { opacity: 0 } };

function SourceBadge({ source }: { source: NewsSource }) {
  const { label, icon: Icon, className } = SOURCE_STYLE[source];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-bold ${className}`}>
      <Icon aria-hidden />
      {label}
    </span>
  );
}

function StepButton({ label, onClick, d }: { label: string; onClick: () => void; d: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
    >
      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={d} />
      </svg>
    </button>
  );
}
