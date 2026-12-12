/**
 * チーム開発であることを示すバッジ。
 * 本文で「〇〇で開発」と書く代わりに、タイルと詳細の双方で同じ見た目を使う。
 * ステータスバッジと競合しないよう、配色はアクセント色を使わず中立にしている。
 *
 * `href` を渡すとチームの公式サイトへのリンクになる。
 * タイル側では渡さない: タイル全体が詳細へのリンクなので、入れ子のリンクにできない。
 */
export default function TeamBadge({ name, href, className = '' }: {
  name: string;
  href?: string;
  className?: string;
}) {
  const base = `inline-flex items-center gap-1 bg-white border border-slate-200 text-slate-500 px-2 py-1 rounded-full text-[10px] font-bold tracking-wide whitespace-nowrap ${className}`;

  const content = (
    <>
      <span className="sr-only">チーム開発: </span>
      {name}
    </>
  );

  if (!href) {
    return <span title={`${name} でのチーム開発`} className={base}>{content}</span>;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      title={`${name} でのチーム開発（公式サイトを開く）`}
      className={`${base} hover:border-slate-400 hover:text-slate-700 hover:shadow-sm transition-all`}
    >
      {content}
      <svg className="w-2.5 h-2.5 shrink-0 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
      </svg>
    </a>
  );
}
