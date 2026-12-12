import { SiNote, SiQiita, SiZenn } from 'react-icons/si';
import type { IconType } from 'react-icons';

type ArticleSource = 'zenn' | 'qiita' | 'note';

export type RelatedArticle = { source: ArticleSource; title: string; url: string; date: string };

/** 投稿先ごとのアイコンと色（NEWS のテロップと同じ配色） */
const SOURCE: Record<ArticleSource, { label: string; icon: IconType; badge: string; border: string; title: string }> = {
  zenn: { label: 'Zenn', icon: SiZenn, badge: 'text-sky-600 bg-sky-50 border-sky-100', border: 'hover:border-sky-200', title: 'group-hover/article:text-sky-600' },
  qiita: { label: 'Qiita', icon: SiQiita, badge: 'text-green-600 bg-green-50 border-green-100', border: 'hover:border-green-200', title: 'group-hover/article:text-green-600' },
  note: { label: 'note', icon: SiNote, badge: 'text-slate-700 bg-slate-100 border-slate-200', border: 'hover:border-slate-300', title: 'group-hover/article:text-slate-900' },
};

/** 作品の詳細の下に置く「関連記事」。投稿先・日付・タイトルを 1 行ずつのリンクで並べる。 */
export default function RelatedArticles({ articles }: { articles: RelatedArticle[] }) {
  if (articles.length === 0) return null;
  return (
    <div>
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 border-b border-slate-100 pb-1">関連記事</h3>
      <ul className="flex flex-col gap-2">
        {articles.map((a) => {
          const s = SOURCE[a.source];
          const Icon = s.icon;
          return (
            <li key={a.url}>
              <a
                href={a.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`group/article flex items-start gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3 shadow-sm transition-all hover:shadow-md ${s.border}`}
              >
                <span className={`mt-0.5 inline-flex shrink-0 items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-bold ${s.badge}`}>
                  <Icon className="h-3 w-3" aria-hidden />
                  {s.label}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm font-bold leading-snug text-slate-700 transition-colors ${s.title}`}>{a.title}</span>
                  <span className="mt-1 block font-mono text-[10px] text-slate-400">{a.date}</span>
                </span>
                <svg className="mt-1 h-3.5 w-3.5 shrink-0 text-slate-300 transition-colors group-hover/article:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
