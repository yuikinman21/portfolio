'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { timeline, timelineTypeLabel, type TimelineEntry } from '@/app/content/timeline';

/** ドラム 1 行の高さ(px) */
const ROW = 38;
/** ドラムに見えている行数 */
const VISIBLE = 5;
const DRUM_H = ROW * VISIBLE;
/**
 * 選択位置（選択帯の上端）。上下中央ではなく上から 2 行目に置く。
 * 新しい順に並んでいるので、選んだ項目の下に「これより前の経歴」が多く見えるほうが読みやすいため。
 */
const SELECT_TOP = ROW;
/** 先頭の項目も選択位置に来られるよう上に空ける余白と、末尾の項目のために下に空ける余白 */
const PAD_TOP = SELECT_TOP;
const PAD_BOTTOM = DRUM_H - ROW - SELECT_TOP;
/** 選択位置から 1 行離れるごとに奥へ傾ける角度 */
const TILT_DEG = 20;


/** ドラムの行には開始時期だけを出す（期間の全体は詳細側に出す） */
const startOf = (date: string) => date.split(' - ')[0];

/**
 * 実務・開発経験のタイムライン（03. EXPERIENCE）。日付選択のドラムのように、選択位置（上から 2 行目）の 1 件だけを
 * 詳しく見せ、上下の項目は奥へ傾けて小さく薄くする。
 *
 * - 回転はブラウザ標準のスクロール + scroll-snap に任せる。ホイール・スワイプの慣性・
 *   キーボード操作がそのまま効き、自前でジェスチャーを実装しなくてよい。
 * - 行ごとの傾き・大きさ・濃さはスクロール位置から毎フレーム計算し、React の再描画を
 *   挟まず style を直接書き換える（スクロールのたびに全行を再描画しない）。
 * - ボックスが画面に入ったとき、一番古い経歴から最新まで 1 回だけ回して止める。
 * - 動きを減らす設定では、傾けず、登場時の回転もしない。
 */
export default function TimelineDrum() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const frameRef = useRef<number | null>(null);
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  /** スクロール位置から各行の見た目と、選択位置にある項目を決める */
  const paint = useCallback(() => {
    frameRef.current = null;
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const pos = scroller.scrollTop / ROW;
    rowRefs.current.forEach((row, i) => {
      if (!row) return;
      const d = i - pos;
      const a = Math.min(Math.abs(d), 3);
      row.style.transform = reduceMotion
        ? ''
        : `perspective(420px) rotateX(${(-d * TILT_DEG).toFixed(2)}deg) scale(${(1 - a * 0.07).toFixed(3)})`;
      row.style.opacity = String(Math.max(0.18, 1 - a * 0.3));
    });
    const next = Math.min(timeline.length - 1, Math.max(0, Math.round(pos)));
    setIndex((prev) => (prev === next ? prev : next));
  }, [reduceMotion]);

  const onScroll = () => {
    if (frameRef.current === null) frameRef.current = requestAnimationFrame(paint);
  };

  useLayoutEffect(() => {
    paint();
    return () => { if (frameRef.current !== null) cancelAnimationFrame(frameRef.current); };
  }, [paint]);

  const goTo = useCallback((i: number) => {
    const target = Math.min(timeline.length - 1, Math.max(0, i));
    scrollerRef.current?.scrollTo({ top: target * ROW, behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [reduceMotion]);

  // 登場時の演出: 画面に入ったら一番古い経歴へ飛ばし、最新まで回して止める。
  // カード自体がフェードインしている間に飛ばすので、飛んだ瞬間は目立たない。
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || reduceMotion) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      scroller.scrollTop = (timeline.length - 1) * ROW;
      timer = setTimeout(() => scroller.scrollTo({ top: 0, behavior: 'smooth' }), 650);
    }, { threshold: 0.6 });
    io.observe(scroller);
    return () => { io.disconnect(); if (timer) clearTimeout(timer); };
  }, [reduceMotion]);

  // 矢印キーは 1 行ずつ確実に送る（既定のスクロール量だとスナップ先がぶれることがある）
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); goTo(index + 1); }
    if (e.key === 'ArrowUp') { e.preventDefault(); goTo(index - 1); }
  };

  const entry = timeline[index];

  return (
    // ボックスの幅で組み方を切り替える（コンテナクエリ）。境目は WIDE（下の @min-[...] と同じ値）。
    // - 広い: 年月と名前を 1 行に並べ、送りボタンはドラムの右端に縦に置く。
    // - 狭い（PC の 4 列表示など）: 年月を名前の上に置く 2 段組にし、送りボタンはドラムの上に分ける。
    //   横に並べると名前が数文字しか残らないため。
    <div className="@container flex flex-1 flex-col min-h-0 mt-1">
      {/* --- 位置表示と送りボタン（狭いときだけ） --- */}
      <div className="mb-1 flex items-center justify-between @min-[14rem]:hidden">
        <span className="font-mono text-[10px] font-bold tracking-wider text-slate-400" aria-hidden>
          {String(index + 1).padStart(2, '0')} / {String(timeline.length).padStart(2, '0')}
        </span>
        <div className="flex items-center gap-0.5">
          <StepButton label="新しい経歴へ" disabled={index === 0} onClick={() => goTo(index - 1)} d="M5 15l7-7 7 7" />
          <StepButton label="古い経歴へ" disabled={index === timeline.length - 1} onClick={() => goTo(index + 1)} d="M19 9l-7 7-7-7" />
        </div>
      </div>

      {/* ボックスが 2 列分に広いとき（技術スタックを広げて、こちらが 3D の下へ寄ったとき）は、
          ドラムを左、詳細を右に並べる。縦に積むと横長のボックスに対して間延びするため。 */}
      <div className="flex flex-1 flex-col min-h-0 @min-[32rem]:grid @min-[32rem]:grid-cols-2 @min-[32rem]:gap-6">
      {/* --- ドラム --- */}
      <div className="relative shrink-0 @min-[14rem]:mt-1" style={{ height: DRUM_H }}>
        {/* 選択帯 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 rounded-xl border-y border-emerald-200/80 bg-emerald-50/60"
          style={{ top: SELECT_TOP, height: ROW }}
        />
        <div
          ref={scrollerRef}
          onScroll={onScroll}
          onKeyDown={onKeyDown}
          tabIndex={0}
          role="listbox"
          aria-label="経歴（上下キーで切り替え）"
          aria-activedescendant={`timeline-row-${index}`}
          className="relative h-full overflow-y-auto snap-y snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-xl focus-visible:outline-2 focus-visible:outline-emerald-400"
          style={{
            paddingTop: PAD_TOP,
            paddingBottom: PAD_BOTTOM,
            // 行の中心を選択帯の中心にそろえて止める（snap-center と組み合わせる）。
            // スナップの基準になる範囲を下側で狭め、その中心が選択帯の中心に来るようにする。
            // 行の上端でそろえると、行を傾けて縮めた分だけ止まる位置がずれる（中心は縮めても動かない）。
            scrollPaddingBottom: DRUM_H - 2 * SELECT_TOP - ROW,
            // 選択位置が上寄りなので、上は 1 行ぶんだけで薄くし、下はゆっくり薄くする
            maskImage: 'linear-gradient(to bottom, transparent, black 18%, black 48%, transparent)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 18%, black 48%, transparent)',
          }}
        >
          {timeline.map((item, i) => (
            <button
              key={`${item.date}-${item.title}`}
              id={`timeline-row-${i}`}
              ref={(el) => { rowRefs.current[i] = el; }}
              type="button"
              role="option"
              aria-selected={i === index}
              tabIndex={-1}
              onClick={() => goTo(i)}
              className="snap-center flex w-full items-center gap-2 px-3 text-left will-change-transform"
              style={{ height: ROW }}
            >
              <span className="flex min-w-0 flex-1 flex-col justify-center leading-tight @min-[14rem]:flex-row @min-[14rem]:items-center @min-[14rem]:justify-start @min-[14rem]:gap-2.5">
                <span className="font-mono text-[10px] font-bold text-slate-400 @min-[14rem]:w-[3.6rem] @min-[14rem]:shrink-0">{startOf(item.date)}</span>
                <span className={`truncate text-sm transition-colors ${i === index ? 'font-bold text-slate-800' : 'font-medium text-slate-500'}`}>
                  {item.short}
                </span>
              </span>
              <RowMark item={item} />
            </button>
          ))}
        </div>

        {/* 送りボタン（広いときだけ。ドラムの右端に縦に並べる） */}
        <div className="absolute right-0 hidden -translate-y-1/2 translate-x-1 flex-col gap-1 @min-[14rem]:flex" style={{ top: SELECT_TOP + ROW / 2 }}>
          <StepButton label="新しい経歴へ" disabled={index === 0} onClick={() => goTo(index - 1)} d="M5 15l7-7 7 7" />
          <StepButton label="古い経歴へ" disabled={index === timeline.length - 1} onClick={() => goTo(index + 1)} d="M19 9l-7 7-7-7" />
        </div>
      </div>

      {/* --- 選択中の項目の詳細 ---
          詳細の高さは項目ごとに違うが、ここで高さが変わるとボックスごと伸び縮みして周りの
          Bento がずれる。高さは固定し、中身は絶対配置にして、収まらない分だけ中でスクロールさせる。
          切り替えは、古い項目が消えるのを待たずに新しい項目を重ねて出す（mode="wait" にしない）。
          待つ設定だと、ドラムを素早く回して項目が立て続けに変わったとき、途中の項目が残って
          ドラムの選択位置と詳細が食い違うことがあったため。絶対配置なので重なっても位置はずれない。 */}
      <div className="relative mt-2 flex-1 min-h-[185px] @min-[14rem]:min-h-[160px] border-t border-slate-100 @min-[32rem]:mt-1 @min-[32rem]:min-h-0 @min-[32rem]:border-t-0 @min-[32rem]:border-l @min-[32rem]:pl-6" aria-live="polite">
        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="absolute inset-0 overflow-y-auto pt-2 space-y-1.5 custom-scrollbar"
            data-timeline-detail
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {entry.type && (
                <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-slate-500">
                  {timelineTypeLabel[entry.type]}
                </span>
              )}
              {entry.pending && (
                <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" aria-hidden />
                  結果待ち
                </span>
              )}
              {entry.isCurrent && (
                <span className="rounded bg-green-100 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-green-700">CURRENT</span>
              )}
              <span className="font-mono text-[10px] font-bold text-slate-400">{entry.date}</span>
            </div>
            <h4 className="text-sm font-bold leading-snug text-slate-800">{entry.title}</h4>
            {entry.org && <p className="text-xs font-medium text-slate-500">{entry.org}</p>}
            <p className="text-xs leading-relaxed text-slate-600">{entry.description}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      </div>
    </div>
  );
}

/** 行の右端の小さな状態表示。結果待ちは琥珀色で明滅、進行中は緑。 */
function RowMark({ item }: { item: TimelineEntry }) {
  if (item.pending) {
    return <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500 animate-pulse @min-[14rem]:mr-7" aria-label="結果待ち" />;
  }
  if (item.isCurrent) {
    return <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-green-500 @min-[14rem]:mr-7" aria-label="進行中" />;
  }
  return <span className="w-1.5 shrink-0 @min-[14rem]:mr-7" aria-hidden />;
}

function StepButton({ label, onClick, d, disabled }: { label: string; onClick: () => void; d: string; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-emerald-50 hover:text-emerald-600 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400"
    >
      <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={d} />
      </svg>
    </button>
  );
}
