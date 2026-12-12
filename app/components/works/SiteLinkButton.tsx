import type { WorkAccent } from '@/app/content/works';
import { accentStyles } from '@/app/content/accents';

/**
 * 詳細モーダルの下に置く、実サイトへの遷移ボタン。
 *
 * 以前は作品ごとに bg-slate-900（黒）のボタンを直書きしており、明るい配色のモーダルの中で
 * そこだけ浮いていた。作品のテーマ色（見出しと同じグラデーション）で塗り、
 * どの作品でも同じ形になるよう 1 つにまとめている。
 */
export default function SiteLinkButton({ href, accent, label = 'サイトを見る' }: { href: string; accent: WorkAccent; label?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`group/site flex items-center justify-center gap-2 w-full py-3 rounded-xl text-white text-sm font-bold shadow-lg transition-[box-shadow,filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400 ${accentStyles[accent].linkButton}`}
    >
      <span>{label}</span>
      <svg className="w-4 h-4 transition-transform duration-300 group-hover/site:translate-x-0.5 group-hover/site:-translate-y-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
      </svg>
    </a>
  );
}
