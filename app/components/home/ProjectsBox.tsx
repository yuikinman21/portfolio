import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, ViewTransition } from 'react';
import { useReducedMotion } from 'framer-motion';
import { works, type Work } from '@/app/content/works';
import { accentRgb, accentStyles } from '@/app/content/accents';
import { workDetails } from '../works';
import TeamBadge from '../works/TeamBadge';
import Label from '../Label';
import { CloseLink, ExpandLink } from './BoxControls';
import { sectionPath } from './sections';

/**
 * 作品をまとめた 1 つのボックス（05. PROJECTS）。
 *
 * - 閉じているとき: 全作品を小さなタイルで並べる。タイルを押すと、そのままその作品の詳細まで広がる。
 * - /projects: ボックスが広がり、各作品の概要とタグまで読める一覧になる。
 * - /projects/[slug]: ボックスの中身がその作品の詳細になる（詳細の中身は app/components/works/ の *Detail）。
 *
 * タイルと詳細の枠は、作品ごとに同じ名前（work-<slug>）の <ViewTransition> で包む。
 * 一覧が組み替わるときは各タイルが新しい位置へ動き、タイルを押すとそのタイルが詳細の枠へ変形する。
 */
const workTransitionName = (slug: string) => `work-${slug}`;
/** スライドの間隔（gap-3）と、ボックスの内側の余白（px-6）。送り先の位置の計算に使う */
const SLIDE_GAP = 12;
const SLIDE_INSET = 24;
/** 自動で次のスライドへ送る間隔と、触ったあと自動送りを止めておく時間 */
const AUTO_INTERVAL_MS = 4000;
const AUTO_PAUSE_MS = 10000;
export default function ProjectsBox({ open, slug }: { open: boolean; slug: string | null }) {
  const work = open && slug ? works.find((w) => w.slug === slug) : undefined;
  if (work) return <ProjectDetail work={work} />;

  return (
    <div className="@container">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Label text="05. PROJECTS" color="purple" />
          {/* 見た目の見出しはラベルに任せ、読み上げ用の見出しだけ置く（広げたときのフォーカスの移り先も兼ねる） */}
          <h2 id="projects-heading" tabIndex={-1} className="sr-only">
            プロジェクト
          </h2>
        </div>
        {open ? <CloseLink /> : <ExpandLink href={sectionPath('projects')} id="open-projects" label="プロジェクトを広げる" />}
      </div>

      <ProjectList open={open} />
    </div>
  );
}

/**
 * 作品のタイルの並び。
 * - スマホ幅（ボックスが 34rem 未満）: 閉じていても広げていても、1 枚ずつ横に送るスライドショーにする。
 *   スワイプで送れるほか、下の ‹ ● › で前後・任意の 1 枚へ移れる。広げたときは説明とタグも出る。
 * - それより広いとき: 閉じていれば 4 列（タブレットは 2 列）、広げれば 2 列のグリッド。
 * 送りはブラウザ標準の横スクロール + scroll-snap に任せ、何枚目かはスクロール位置から求める。
 * スライドショーのときは数秒ごとに 1 → 2 → 3 → 4 と自動で送り、4 の次は逆向きに巻き戻して 1 へ戻る。
 * 触ったら（スワイプ・矢印・点）しばらく自動送りを止め、動きを減らす設定では自動で送らない。
 */
function ProjectList({ open }: { open: boolean }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);
  const reduceMotion = useReducedMotion();
  /** 最後に触った時刻。ここから AUTO_PAUSE_MS の間は自動で送らない */
  const touchedAt = useRef(0);
  /** 自動送りのタイマーから読む、今の枚数（タイマーを張り直さずに済むよう ref にも持つ） */
  const currentRef = useRef(0);

  const onScroll = () => {
    const ul = listRef.current;
    const first = ul?.children[0] as HTMLElement | undefined;
    if (!ul || !first) return;
    const step = first.offsetWidth + SLIDE_GAP;
    const i = Math.min(works.length - 1, Math.max(0, Math.round(ul.scrollLeft / step)));
    currentRef.current = i;
    setCurrent(i);
  };
  // 4 の次は 1 へ。横スクロールで左端まで戻すので、自然に逆向きに巻き戻る
  const scrollToSlide = (i: number) => {
    const ul = listRef.current;
    const target = ul?.children[(i + works.length) % works.length] as HTMLElement | undefined;
    if (!ul || !target) return;
    ul.scrollTo({ left: target.offsetLeft - ul.offsetLeft - SLIDE_INSET, behavior: 'smooth' });
  };
  const goTo = (i: number) => {
    touchedAt.current = Date.now();
    scrollToSlide(i);
  };

  useEffect(() => {
    if (reduceMotion) return;
    const timer = setInterval(() => {
      const ul = listRef.current;
      // スライドショーになっていない（横にはみ出していない）幅では送らない
      if (!ul || ul.scrollWidth <= ul.clientWidth + 1) return;
      if (Date.now() - touchedAt.current < AUTO_PAUSE_MS) return;
      scrollToSlide(currentRef.current + 1);
    }, AUTO_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [reduceMotion]);

  return (
    <>
      <ul
        ref={listRef}
        onScroll={onScroll}
        onPointerDown={() => { touchedAt.current = Date.now(); }}
        onTouchStart={() => { touchedAt.current = Date.now(); }}
        aria-roledescription="スライドショー"
        className={`project-carousel mt-3 -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
          @min-[34rem]:mx-0 @min-[34rem]:grid @min-[34rem]:grid-cols-2 @min-[34rem]:gap-4 @min-[34rem]:overflow-visible @min-[34rem]:px-0 @min-[34rem]:pb-0
          ${open ? '' : '@min-[56rem]:grid-cols-4'}`}
      >
        {works.map((w, i) => (
          <ProjectTile key={w.slug} work={w} detailed={open} label={`${i + 1} / ${works.length}`} />
        ))}
      </ul>

      {/* スライドの送り（スマホ幅のときだけ） */}
      <div className="mt-3 flex items-center justify-center gap-3 @min-[34rem]:hidden">
        <SlideButton label="前のプロジェクト" onClick={() => goTo(current - 1)} d="M15 19l-7-7 7-7" />
        <div className="flex items-center gap-1.5">
          {works.map((w, i) => (
            <button
              key={w.slug}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`${w.title}（${i + 1} 枚目）を表示`}
              aria-current={i === current ? 'true' : undefined}
              className={`relative z-10 h-1.5 rounded-full transition-all duration-300 ${i === current ? 'w-5 bg-purple-500' : 'w-1.5 bg-slate-300 hover:bg-slate-400'}`}
            />
          ))}
        </div>
        <SlideButton label="次のプロジェクト" onClick={() => goTo(current + 1)} d="M9 5l7 7-7 7" />
      </div>
    </>
  );
}

function SlideButton({ label, onClick, d }: { label: string; onClick: () => void; d: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="relative z-10 grid h-8 w-8 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition-colors hover:border-purple-300 hover:text-purple-600"
    >
      <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={d} />
      </svg>
    </button>
  );
}

function StatusBadge({ work }: { work: Work }) {
  const s = accentStyles[work.accent];
  return (
    <span
      className={`inline-flex items-center gap-1.5 ${s.statusBadge} rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide whitespace-nowrap ${work.status.pulse === 'badge' ? 'animate-pulse' : ''}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.statusDot} ${work.status.pulse === 'dot' ? 'animate-pulse' : ''}`} />
      {work.status.text}
    </span>
  );
}

/** 作品 1 つのタイル。押すとボックスがその作品の詳細まで広がる。 */
function ProjectTile({ work, detailed, label }: { work: Work; detailed: boolean; label: string }) {
  const s = accentStyles[work.accent];
  return (
    // スマホ幅では 1 枚がボックスの幅いっぱいのスライドになる
    <li aria-roledescription="スライド" aria-label={label} className="w-full shrink-0 snap-start @min-[34rem]:w-auto">
      <ViewTransition name={workTransitionName(work.slug)} default="tile">
      <Link
        href={sectionPath('projects', work.slug)}
        scroll={false}
        style={{ '--card-accent': accentRgb[work.accent] } as React.CSSProperties}
        className="group/tile relative z-10 flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/70 bg-white transition-[border-color,box-shadow] hover:border-[rgba(var(--card-accent),0.45)] hover:shadow-md"
      >
        <div className={`relative aspect-video w-full overflow-hidden ${work.cardImage?.bg ?? 'bg-gradient-to-br from-purple-50 to-indigo-50'}`}>
          {work.cardImage ? (
            <Image
              src={work.cardImage.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className={`${work.cardImage.fit === 'cover' ? 'object-cover' : 'object-contain'} transition-transform duration-700 group-hover/tile:scale-105`}
            />
          ) : (
            // 画像のない作品は、分類を大きく置いた面にする
            <div className="absolute inset-0 grid place-items-center">
              <span className="font-mono text-xs font-bold tracking-[0.2em] text-purple-400">{work.categories.join(' / ').toUpperCase()}</span>
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <StatusBadge work={work} />
            {work.team && <TeamBadge name={work.team.name} />}
          </div>
          <h3 className="font-bold leading-snug text-slate-800 transition-colors group-hover/tile:text-[rgb(var(--card-accent))]">
            {work.title}
          </h3>
          <p className="font-mono text-[10px] text-slate-400">{work.period}</p>
          {detailed && (
            <>
              <p className="text-sm leading-relaxed text-slate-500">
                {work.summary.join(' ')}
              </p>
              <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
                {work.cardTags.map((t) => (
                  <span key={t} className={`rounded border bg-white px-2 py-0.5 text-[10px] ${s.cardTag}`}>
                    {t}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </Link>
      </ViewTransition>
    </li>
  );
}

/** 作品の詳細（/projects/[slug]）。一覧へ戻る・前後の作品へ移る導線を上下に置く。 */
function ProjectDetail({ work }: { work: Work }) {
  const Detail = workDetails[work.slug];
  const index = works.findIndex((w) => w.slug === work.slug);
  const prev = works[(index - 1 + works.length) % works.length];
  const next = works[(index + 1) % works.length];
  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href={sectionPath('projects')}
            scroll={false}
            className="relative z-10 inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-bold text-slate-500 shadow-sm transition-colors hover:text-slate-800"
          >
            <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M15 18l-6-6 6-6" />
            </svg>
            プロジェクト一覧
          </Link>
          <span className="truncate font-mono text-[10px] font-bold tracking-widest text-purple-600">05. PROJECTS</span>
        </div>
        <CloseLink />
      </div>
      <h2 id="projects-heading" tabIndex={-1} className="sr-only">
        {work.modalTitle}
      </h2>
      {Detail && (
        <ViewTransition name={workTransitionName(work.slug)} default="tile">
          <div className="relative z-10 overflow-hidden rounded-2xl border border-slate-100 bg-white">
            <Detail />
          </div>
        </ViewTransition>
      )}
      <nav aria-label="ほかのプロジェクト" className="mt-4 flex items-center justify-between gap-3 text-xs font-bold">
        <Link href={sectionPath('projects', prev.slug)} scroll={false} className="relative z-10 min-w-0 truncate text-slate-500 hover:text-slate-800">
          ← {prev.title}
        </Link>
        <Link href={sectionPath('projects', next.slug)} scroll={false} className="relative z-10 min-w-0 truncate text-right text-slate-500 hover:text-slate-800">
          {next.title} →
        </Link>
      </nav>
    </div>
  );
}
