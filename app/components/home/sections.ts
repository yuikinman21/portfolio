/**
 * トップの Bento で「広げる」ボックスと、その URL。
 *
 * ページは分けるが、中身は 1 つのグリッドのまま。URL は「どのボックスを広げているか」を表すだけで、
 * /experience を直接開くと、実務・開発経験のボックスが広がった状態のトップが表示される。
 * グリッドの並び（どこへ押しのけるか）は globals.css の .home-grid[data-open] で決めている。
 */
export type Section = 'experience' | 'skills' | 'projects';

export const sectionPath = (section: Section | null, slug?: string | null) =>
  section === null ? '/' : slug ? `/${section}/${slug}` : `/${section}`;

/** URL から、広げているボックスと（プロジェクトなら）作品を読む */
export function parseSection(pathname: string): { open: Section | null; slug: string | null } {
  const [, first, second] = pathname.split('/');
  if (first === 'experience') return { open: 'experience', slug: null };
  if (first === 'skills') return { open: 'skills', slug: null };
  if (first === 'projects') return { open: 'projects', slug: second ? decodeURIComponent(second) : null };
  return { open: null, slug: null };
}
