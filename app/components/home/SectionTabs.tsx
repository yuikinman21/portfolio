'use client';

import { motion, useReducedMotion } from 'framer-motion';

/** タブの色。Tailwind が拾えるよう、クラス名をそのまま書いておく。 */
const ACCENT = {
  green: { count: 'text-emerald-600', bar: 'bg-emerald-500' },
  blue: { count: 'text-blue-600', bar: 'bg-blue-500' },
} as const;

export type SectionTab<T extends string> = { id: T; label: string; count: number; pending?: number };

/**
 * 広げたボックスの中で一覧を切り替える、文字だけのタブ。
 * 選んでいるタブは濃い文字と下線で示し、下線は選び直したタブへ滑って移る。
 * パネル（一覧）側には id={`${id}-panel`} と aria-labelledby={`${id}-tab-${value}`} を付ける。
 */
export default function SectionTabs<T extends string>({
  id,
  label,
  tabs,
  value,
  onChange,
  accent,
}: {
  id: string;
  label: string;
  tabs: SectionTab<T>[];
  value: T;
  onChange: (value: T) => void;
  accent: keyof typeof ACCENT;
}) {
  const reduceMotion = useReducedMotion();
  const a = ACCENT[accent];
  return (
    // 横に収まらないとき（スマホでタブが多いとき）は、折り返さず横にスクロールさせる
    <div
      role="tablist"
      aria-label={label}
      className="-mx-1 flex gap-5 overflow-x-auto border-b border-slate-100 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {tabs.map((t) => {
        const active = value === t.id;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`${id}-tab-${t.id}`}
            aria-selected={active}
            aria-controls={`${id}-panel`}
            onClick={() => onChange(t.id)}
            className={`relative z-10 flex shrink-0 items-baseline gap-1 whitespace-nowrap pb-2.5 text-sm font-bold transition-colors ${
              active ? 'text-slate-800' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {t.label}
            <span className={`font-mono text-[10px] ${active ? a.count : 'text-slate-300'}`}>{t.count}</span>
            {/* 結果待ちなどの補足は小さな点で示す（文字で書くとスマホで改行してしまう） */}
            {t.pending ? (
              <span className="self-center" title={`うち結果待ち ${t.pending}`}>
                <span className="block h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden />
                <span className="sr-only">（うち結果待ち {t.pending}）</span>
              </span>
            ) : null}
            {active && (
              <motion.span
                layoutId={`${id}-tab-underline`}
                className={`absolute inset-x-0 bottom-0 h-0.5 rounded-full ${a.bar}`}
                transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 40 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
