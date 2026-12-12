import { notFound } from 'next/navigation';
import { works } from '@/app/content/works';
import { sectionMetadata } from '@/app/lib/metadata';

// 作品の詳細まで広げた状態のトップ。Bento 本体は app/(home)/layout.tsx が描画する。
// 作品は works.ts にあるものだけ。それ以外の slug は 404 にする。
export const dynamicParams = false;

export function generateStaticParams() {
  return works.map((w) => ({ slug: w.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const work = works.find((w) => w.slug === slug);
  if (!work) return {};
  return sectionMetadata({
    title: work.title,
    description: work.summary.filter((line) => !line.includes('クリックして')).join(' '),
    path: `/projects/${work.slug}`,
  });
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!works.some((w) => w.slug === slug)) notFound();
  return null;
}
