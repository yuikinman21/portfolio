'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { WorkAccent } from '@/app/content/works';

const linkHover: Record<WorkAccent, string> = {
  cyan: 'hover:text-cyan-600 hover:border-cyan-200',
  pink: 'hover:text-pink-600 hover:border-pink-200',
  purple: 'hover:text-purple-600 hover:border-purple-200',
  indigo: 'hover:text-indigo-600 hover:border-indigo-200',
};

const playColor: Record<WorkAccent, string> = {
  cyan: 'text-cyan-600',
  pink: 'text-pink-600',
  purple: 'text-purple-600',
  indigo: 'text-indigo-600',
};

/**
 * Canva スライドの埋め込みと「別のタブで開く」リンク。白鷺祭 v1 と IoT 研究で共用。
 *
 * poster（スライドの 1 枚目の画像）を渡すと、最初はその画像を出し、押したときに初めて Canva を読み込む。
 * Canva の埋め込みは読み込みが重く、読み込み中は白い枠のまま待たされるうえ、
 * 開いただけで外部のスクリプトを読み込んでしまうため。
 * poster が無いときは、これまでどおり最初から埋め込む。
 */
export default function CanvaEmbed({ embedSrc, viewHref, accent, poster }: {
  embedSrc: string;
  viewHref: string;
  accent: WorkAccent;
  poster?: { src: string; alt: string };
}) {
  const [active, setActive] = useState(!poster);
  return (
    <>
      <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-lg bg-white border border-slate-200">
        {active ? (
          // poster から切り替えたときは、Canva が表示されるまで下に poster を残して白い枠を見せない
          <>
            {poster && <Image src={poster.src} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" aria-hidden />}
            <iframe
              title="Canva スライド"
              loading={poster ? 'eager' : 'lazy'}
              className="relative w-full h-full border-none"
              src={embedSrc}
              allowFullScreen
              allow="fullscreen"
            />
          </>
        ) : (
          <button
            type="button"
            onClick={() => setActive(true)}
            className="group/poster relative z-10 block h-full w-full"
            aria-label="スライドを表示する（Canva を読み込みます）"
          >
            <Image src={poster!.src} alt={poster!.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover/poster:scale-[1.02]" />
            {/* 押せることが分かるよう、下端を少し暗くして「スライドを見る」を出す */}
            <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-slate-900/45 to-transparent" aria-hidden />
            <span className={`absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white/95 px-4 py-2 text-xs font-bold shadow-md transition-transform duration-300 group-hover/poster:scale-105 ${playColor[accent]}`}>
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M8 5.14v13.72a1 1 0 001.5.86l11.2-6.86a1 1 0 000-1.72L9.5 4.28A1 1 0 008 5.14z" /></svg>
              スライドを見る
            </span>
          </button>
        )}
      </div>
      <a
        href={viewHref}
        target="_blank"
        rel="noopener noreferrer"
        className={`flex items-center gap-2 px-6 py-2.5 bg-white text-slate-600 rounded-full text-xs font-bold shadow-sm border border-slate-200 hover:shadow-md transition-all duration-300 ${linkHover[accent]}`}
      >
        <span>別のタブで開く</span>
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
      </a>
    </>
  );
}
