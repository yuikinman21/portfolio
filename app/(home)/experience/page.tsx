import { sectionMetadata } from '@/app/lib/metadata';

// 実務・開発経験のボックスを広げた状態のトップ。Bento 本体は app/(home)/layout.tsx が描画する。
export const metadata = sectionMetadata({
  title: 'Experience',
  description: '実務・開発経験（勤務・学生団体）と学業・資格を新しい順にまとめています。',
  path: '/experience',
});

export default function Page() {
  return null;
}
