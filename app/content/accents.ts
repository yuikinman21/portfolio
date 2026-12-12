import type { WorkAccent } from './works';

/**
 * Bento カードのテーマカラー。ラベル（Label）の色名と揃えている。
 * 作品の WorkAccent はこの部分集合。
 */
export type CardAccent = WorkAccent | 'green' | 'orange' | 'blue';

/**
 * ホバー演出（スポットライト・枠の光・枠線）に使う RGB 値。
 * CSS 変数 --card-accent に入れ、rgba(var(--card-accent), α) で透明度を付けて使う。
 * 値は Tailwind の各色 500（緑は Label に合わせて emerald）。
 */
export const accentRgb: Record<CardAccent, string> = {
  indigo: '99, 102, 241',
  purple: '168, 85, 247',
  cyan: '6, 182, 212',
  pink: '236, 72, 153',
  green: '16, 185, 129',
  orange: '249, 115, 22',
  blue: '59, 130, 246',
};

/**
 * アクセントカラーごとのクラス名テーブル。
 * Tailwind は文字列連結したクラスを検出できないため、完全な形で静的に列挙する。
 */
export const accentStyles: Record<WorkAccent, {
  label: 'cyan' | 'pink' | 'purple' | 'indigo';
  card: string;
  titleHover: string;
  statusBadge: string;
  statusDot: string;
  divider: string;
  cardTag: string;
  arrowButton: string;
  sliderDot: string;
  techTag: string;
  /** 詳細モーダルの「サイトを見る」ボタン。見出しのグラデーションと同じ色にそろえる。 */
  linkButton: string;
}> = {
  cyan: {
    label: 'cyan',
    card: 'bg-gradient-to-br from-cyan-50/50 to-white',
    titleHover: 'group-hover:text-cyan-600',
    statusBadge: 'bg-cyan-100 text-cyan-700',
    statusDot: 'bg-cyan-500',
    divider: 'border-cyan-100/50',
    cardTag: 'border-cyan-100 text-cyan-600 font-mono',
    arrowButton: 'text-cyan-400 border-cyan-200 group-hover:text-cyan-600',
    sliderDot: 'bg-cyan-600',
    techTag: 'bg-cyan-100 text-cyan-600 border-cyan-200',
    linkButton: 'bg-gradient-to-r from-cyan-600 to-blue-600 shadow-cyan-200/60 hover:shadow-cyan-300/70',
  },
  pink: {
    label: 'pink',
    card: 'bg-gradient-to-br from-pink-50/50 to-white',
    titleHover: 'group-hover:text-pink-600',
    statusBadge: 'bg-pink-100 text-pink-600',
    statusDot: 'bg-pink-500',
    divider: 'border-pink-100/50',
    cardTag: 'border-pink-100 text-pink-500 font-mono',
    arrowButton: 'text-pink-400 border-pink-200 group-hover:text-pink-600',
    sliderDot: 'bg-pink-500',
    techTag: 'bg-pink-100 text-pink-600 border-pink-200',
    linkButton: 'bg-gradient-to-r from-pink-500 to-rose-500 shadow-pink-200/60 hover:shadow-pink-300/70',
  },
  indigo: {
    label: 'indigo',
    card: 'bg-gradient-to-br from-indigo-50/50 to-white',
    titleHover: 'group-hover:text-indigo-600',
    statusBadge: 'bg-indigo-100 text-indigo-600',
    statusDot: 'bg-indigo-500',
    divider: 'border-indigo-100/50',
    cardTag: 'border-indigo-100 text-indigo-500 font-mono',
    arrowButton: 'text-indigo-400 border-indigo-200 group-hover:text-indigo-600',
    sliderDot: 'bg-indigo-500',
    techTag: 'bg-indigo-100 text-indigo-600 border-indigo-200',
    linkButton: 'bg-gradient-to-r from-indigo-600 to-blue-600 shadow-indigo-200/60 hover:shadow-indigo-300/70',
  },
  purple: {
    label: 'purple',
    card: 'bg-gradient-to-br from-purple-50/50 to-white',
    titleHover: 'group-hover:text-purple-600',
    statusBadge: 'bg-purple-100 text-purple-700',
    statusDot: 'bg-purple-500',
    divider: 'border-purple-100/50',
    cardTag: 'border-purple-100 text-purple-500',
    arrowButton: 'text-purple-400 border-purple-200 group-hover:text-purple-600',
    sliderDot: 'bg-purple-500',
    techTag: 'bg-purple-50 text-purple-700 border-purple-200',
    linkButton: 'bg-gradient-to-r from-purple-600 to-indigo-600 shadow-purple-200/60 hover:shadow-purple-300/70',
  },
};
