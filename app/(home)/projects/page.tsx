import { sectionMetadata } from '@/app/lib/metadata';

// プロジェクトのボックスを広げた状態のトップ。Bento 本体は app/(home)/layout.tsx が描画する。
export const metadata = sectionMetadata({
  title: 'Projects',
  description: 'Web・IoT・研究など、これまでに取り組んだプロジェクトの一覧です。',
  path: '/projects',
});

export default function Page() {
  return null;
}
