'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { timeline, timelineGroups, timelineTypeLabel, type TimelineGroup } from '@/app/content/timeline';
import Label from '../Label';
import { CloseLink } from './BoxControls';

type Filter = 'all' | TimelineGroup;

/** スクロールせずに見せる件数 */
const VISIBLE = 4;
/** 5 件目を覗かせる高さ（px）。下端のぼかし（2.5rem）と揃える */
const PEEK = 40;

/**
 * 実務・開発経験のボックスを広げたときの中身（/experience）。
 * 閉じているときのドラムは 1 件ずつしか見えないので、ここでは全件の詳細を一度に読めるようにする（#93）。
 *
 * - 「すべて / 経歴・実務経験 / 資格」を、文字だけのタブと下線で切り替える。
 *   下線は選んだタブへ滑って移り、一覧の項目は上から順に現れる。
 * - 一覧は 4 件分の高さまでにして、それ以降はボックスの中でスクロールする。
 */
export default function ExperienceFull() {
  const reduceMotion = useReducedMotion();
  const [filter, setFilter] = useState<Filter>('all');
  const inGroup = (id: TimelineGroup) => {
    const types = timelineGroups.find((g) => g.id === id)?.types ?? [];
    return timeline.filter((t) => t.type && types.includes(t.type));
  };
  const pending = timeline.filter((t) => t.pending).length;
  const shown = filter === 'all' ? timeline : inGroup(filter);

  // 一覧の高さは固定にして、タブを切り替えてもボックスの大きさが変わらないようにする。
  // 高さは「すべて」の先頭 4 件分（＋5 件目の頭を少し覗かせる分）。項目ごとに説明の長さが違うので、
  // 「すべて」を表示しているときに 5 件目の上端を測って決め、ほかのタブではその高さを使い回す。
  // 幅が変わると折り返しが変わるので、「すべて」の間は大きさの変化も見張って測り直す。
  // （項目の現れる動きは transform だけなので、offsetTop の測定には影響しない）
  const listRef = useRef<HTMLOListElement>(null);
  const [listHeight, setListHeight] = useState<number | null>(null);
  const [scrollable, setScrollable] = useState(false);
  useLayoutEffect(() => {
    const ol = listRef.current;
    if (!ol) return;
    const fit = () => {
      if (filter === 'all') {
        const fifth = ol.children[VISIBLE] as HTMLElement | undefined;
        if (fifth) setListHeight(fifth.offsetTop + PEEK);
      }
      setScrollable(ol.scrollHeight > ol.clientHeight + 1);
    };
    fit();
    ol.scrollTop = 0;
    const ro = new ResizeObserver(fit);
    ro.observe(ol);
    return () => ro.disconnect();
  }, [filter]);

  const tabs: { id: Filter; label: string; count: number; pending?: number }[] = [
    { id: 'all', label: 'すべて', count: timeline.length },
    ...timelineGroups.map((g) => ({
      id: g.id,
      label: g.label,
      count: inGroup(g.id).length,
      pending: g.id === 'cert' ? pending : undefined,
    })),
  ];

  return (
    // @container: 一覧の日付を左に置くかどうかを、ボックス自身の幅で決める
    <div className="@container">
      <div className="flex items-start justify-between gap-3">
        <Label text="03. EXPERIENCE" color="green" />
        <CloseLink />
      </div>
      <h2 id="experience-heading" tabIndex={-1} className="text-2xl font-bold text-slate-800 outline-none">
        実務・開発経験
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-500">勤務・学生団体での開発経験と、学業・資格の歩みを新しい順に並べています。</p>

      {/* 切り替え: 文字だけのタブ。選んでいるものは濃い文字と下線で示す。 */}
      <div role="tablist" aria-label="実務・開発経験の分け方" className="mt-5 flex gap-5 border-b border-slate-100">
        {tabs.map((t) => {
          const active = filter === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`exp-tab-${t.id}`}
              aria-selected={active}
              aria-controls="exp-panel"
              onClick={() => setFilter(t.id)}
              className={`relative z-10 -mb-px flex items-baseline gap-1 whitespace-nowrap pb-2.5 text-sm font-bold transition-colors ${
                active ? 'text-slate-800' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {t.label}
              <span className={`font-mono text-[10px] ${active ? 'text-emerald-600' : 'text-slate-300'}`}>{t.count}</span>
              {/* 結果待ちがあることは小さな点で示す（文字で書くとスマホで改行してしまう）。件数は一覧のバッジで分かる */}
              {t.pending ? (
                <span className="self-center" title={`うち結果待ち ${t.pending}`}>
                  <span className="block h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden />
                  <span className="sr-only">（うち結果待ち {t.pending}）</span>
                </span>
              ) : null}
              {active && (
                <motion.span
                  layoutId="exp-tab-underline"
                  className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-emerald-500"
                  transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 40 }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* key: 切り替えるたびに作り直し、項目を上から順に出し直す */}
      <ol
        key={filter}
        ref={listRef}
        id="exp-panel"
        role="tabpanel"
        aria-labelledby={`exp-tab-${filter}`}
        tabIndex={0}
        style={listHeight ? { height: listHeight } : undefined}
        className={`relative mt-4 overflow-y-auto overscroll-y-contain outline-none ${scrollable ? 'pb-10 [mask-image:linear-gradient(to_bottom,black_calc(100%-2.5rem),transparent)]' : ''}`}
      >
        {shown.map((t, i) => (
          <motion.li
            key={`${t.date}-${t.title}`}
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut', delay: Math.min(i, VISIBLE) * 0.05 }}
            className="grid grid-cols-1 gap-1 border-t border-slate-100 py-4 first:border-t-0 first:pt-0 @min-[30rem]:grid-cols-[7.5rem_minmax(0,1fr)] @min-[30rem]:gap-4"
          >
            <p className="pt-0.5 font-mono text-xs font-bold text-slate-400">{t.date}</p>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                {t.type && (
                  <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-slate-500">
                    {timelineTypeLabel[t.type]}
                  </span>
                )}
                {t.pending && (
                  <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" aria-hidden />
                    結果待ち
                  </span>
                )}
                {t.isCurrent && (
                  <span className="rounded bg-green-100 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-green-700">CURRENT</span>
                )}
              </div>
              <h3 className="mt-1.5 font-bold leading-snug text-slate-800">{t.title}</h3>
              {t.org && <p className="text-xs text-slate-500">{t.org}</p>}
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{t.description}</p>
              {t.link && (
                <a
                  href={t.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative z-10 mt-2.5 inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-600 shadow-sm transition-colors hover:border-emerald-300 hover:text-emerald-700"
                >
                  {t.link.label}
                  <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M7 17L17 7M8 7h9v9" />
                  </svg>
                </a>
              )}
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
