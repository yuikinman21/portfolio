import { sectionMetadata } from '@/app/lib/metadata';

// 技術スタックのボックスを広げた状態のトップ。Bento 本体は app/(home)/layout.tsx が描画する。
export const metadata = sectionMetadata({
  title: 'Tech Stack',
  description: '使っている言語・フレームワーク・ツールと、経験年数・いま力を入れている分野をまとめています。',
  path: '/skills',
});

export default function Page() {
  return null;
}
