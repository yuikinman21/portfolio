import Image from 'next/image';
import Link from 'next/link';
import { ViewTransition } from 'react';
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
 * - /projects/[slug]: ボックスの中身がその作品の詳細になる（以前のモーダルの中身をそのまま使う）。
 *
 * タイルと詳細の枠は、作品ごとに同じ名前（work-<slug>）の <ViewTransition> で包む。
 * 一覧が組み替わるときは各タイルが新しい位置へ動き、タイルを押すとそのタイルが詳細の枠へ変形する。
 */
const workTransitionName = (slug: string) => `work-${slug}`;
export default function ProjectsBox({ open, slug }: { open: boolean; slug: string | null }) {
  const work = open && slug ? works.find((w) => w.slug === slug) : undefined;
  if (work) return <ProjectDetail work={work} />;

  return (
    <div className="@container">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Label text="05. PROJECTS" color="purple" />
          <h2 id="projects-heading" tabIndex={-1} className="text-xl font-bold text-slate-800 outline-none md:text-2xl">
            プロジェクト
          </h2>
          <p className="mt-1 text-sm text-slate-500">Web・IoT・研究など、これまでに取り組んだもの（{works.length} 件）</p>
        </div>
        {open ? <CloseLink /> : <ExpandLink href={sectionPath('projects')} id="open-projects" label="プロジェクトを広げる" />}
      </div>

      {/* 閉じているとき、スマホ幅（ボックスが 34rem 未満）では横にスワイプして見る並びにする。
          縦に 4 つ並べると、広げたとき（縦の一覧）との違いがほとんど感じられないため。
          次のタイルを少し覗かせて、横に続いていることを示す。 */}
      <ul
        className={
          open
            ? 'mt-5 grid grid-cols-1 gap-4 @min-[34rem]:grid-cols-2'
            : 'project-carousel mt-5 -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pb-1 [scrollbar-width:none] @min-[34rem]:mx-0 @min-[34rem]:grid @min-[34rem]:grid-cols-2 @min-[34rem]:gap-4 @min-[34rem]:overflow-visible @min-[34rem]:px-0 @min-[34rem]:pb-0 @min-[56rem]:grid-cols-4'
        }
      >
        {works.map((w) => (
          <ProjectTile key={w.slug} work={w} detailed={open} />
        ))}
      </ul>
    </div>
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
function ProjectTile({ work, detailed }: { work: Work; detailed: boolean }) {
  const s = accentStyles[work.accent];
  return (
    <li className={detailed ? '' : 'w-[78%] shrink-0 snap-start @min-[34rem]:w-auto'}>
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
                {work.summary.filter((line) => !line.includes('クリックして')).join(' ')}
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
