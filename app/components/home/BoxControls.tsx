import Link from 'next/link';

/**
 * ボックスを広げるリンクと、広げたボックスを閉じるリンク。
 * どちらも URL を変えるだけで、広がる・押しのける動きはグリッド側（View Transition）が受け持つ。
 * scroll={false}: 遷移のたびにページ先頭へ戻らないようにする（スクロールは HomeView が合わせる）。
 */

/**
 * ボックスの右上に置く「広がる」印（⤢）。
 * ボックスは余白を押しても広がる（HomeView の expandOnClick）ので、これは
 * 「押すと広がる」ことを知らせる目印と、キーボード・読み上げで広げるための入口を兼ねる。
 * マウスのある環境ではボックスにマウスを乗せたときだけ現れ、タッチ端末では常に小さく出しておく。
 */
export function ExpandLink({ href, id, label }: { href: string; id: string; label: string }) {
  return (
    <Link
      href={href}
      id={id}
      scroll={false}
      aria-label={label}
      title={label}
      className="relative z-10 -mr-1 -mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-slate-400 shadow-sm transition-[opacity,color,border-color,transform] duration-300 hover:scale-110 hover:border-[rgba(var(--card-accent),0.5)] hover:text-[rgb(var(--card-accent))] group-hover:border-[rgba(var(--card-accent),0.4)] group-hover:text-[rgb(var(--card-accent))] focus-visible:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100"
    >
      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
      </svg>
    </Link>
  );
}

export function CloseLink({ href = '/', label = '閉じる' }: { href?: string; label?: string }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-label={label}
      title={label}
      className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition-colors hover:border-slate-300 hover:text-slate-800"
    >
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" aria-hidden>
        <path d="M6 18L18 6M6 6l12 12" />
      </svg>
    </Link>
  );
}
