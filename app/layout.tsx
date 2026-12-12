import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";
import { SITE_NAME, SITE_TITLE } from "./lib/metadata";

const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"], // 基本的なラテン文字をサブセット化
  weight: ["400", "500", "700", "900"], // 必要な太さを指定
  variable: "--font-noto-sans-jp", // Tailwind等で使う場合の変数名
});


export const metadata: Metadata = {
  metadataBase: new URL('https://yuiki.dev'),
  // Teams や Slack、ブラウザからの URL 貼り付けでは <title> / og:title がリンク文字として使われる。
  // ハンドル名だけだと誰の何のサイトか伝わらないため、名前と用途を並べる。
  // ボックスを広げた各ページ（/experience など）は「Experience | MAKINO YUIKI」の形にする
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: "Engineering logic, crafting future. IoTやWeb開発のプロジェクトをまとめたポートフォリオサイト",
  keywords: ["ポートフォリオ", "エンジニア", "情報工学", "IoT", "スマートホーム", "Yuikinman21", "MAKINO YUIKI", "Web開発", "プロジェクト"],
  authors: [{ name: "MAKINO YUIKI" }],
  icons: {
    icon: '/サーキュラー8bit.png',
    apple: '/サーキュラー8bit.jpg',
  },
  openGraph: {
    title: SITE_TITLE,
    description: "Engineering logic, crafting future. IoTやWeb開発のプロジェクトをまとめたポートフォリオサイト",
    url: '/',
    siteName: 'Yuikinman21 Portfolio',
    images: [
      {
        url: '/ogp.png',
        width: 1200,
        height: 630,
        type: 'image/png',
        alt: 'Yuikinman21 Portfolio - Engineering logic, crafting future.',
      },
    ],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: "Engineering logic, crafting future.",
    images: ['/ogp.png'],
  },
  verification: {
    google: 'kK-fS0ZwkpLXOm-a3oHAUkpCibUHAlD2w5_h9rBwcy0',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // globals.css の @theme は :root で解決されるため、フォント変数も :root(<html>) に置く。
    // body に付けると --font-noto-sans-jp が未定義のまま --font-sans が組み立てられ、
    // Noto Sans JP が font-family から抜け落ちて OS 標準フォントで描画されてしまう。
    <html lang="ja" className={notoSansJP.variable}>
      <body
        className="antialiased"
        suppressHydrationWarning={true}
      >
        {children}
      </body>
    </html>
  );
}