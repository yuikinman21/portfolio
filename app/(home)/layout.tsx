import HomeView from '../components/home/HomeView';

/**
 * トップと、ボックスを広げた状態の各ページ（/experience・/skills・/projects・/projects/[slug]）で共通のレイアウト。
 *
 * Bento 本体はこのレイアウトに置く。レイアウトはページを移っても作り直されないので、
 * URL が変わってもボックスは同じ要素のまま並びだけが変わり、広がる・押しのける動きをつなげられる。
 * 各ページはタイトルなどのメタデータを持つだけで、何も描画しない。
 */
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HomeView />
      {children}
    </>
  );
}
