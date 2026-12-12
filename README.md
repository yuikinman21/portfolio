# MAKINO YUIKI — Portfolio

大阪公立大学 工学部 情報工学科 (B4) の **MAKINO YUIKI (Yuikinman21)** の個人ポートフォリオサイトです。
ネットワーク・IoTセキュリティの研究と、Web / スマートホーム基盤の開発内容をまとめています。

**Site: [https://yuiki.dev](https://yuiki.dev)**

![トップ（ヘッダー・NEWS・プロフィール・自己紹介）](./docs/images/preview-top.png)

![Bento（実務・開発経験・技術スタック・プロジェクト）](./docs/images/preview-boxes.png)

## 概要

Next.js (App Router) の Bento Grid で構成したポートフォリオです。
ボックスを押すとモーダルを開くのではなく、**そのボックスがその場で広がり、まわりのボックスを押しのけます**。
広げた状態ごとに URL を持つので、直接開く・共有する・ブラウザの戻る操作がそのまま使えます。

| # | ボックス | 内容 | 広げたときの URL |
|---|---|---|---|
| — | Profile | プロフィールアイコンと所属 | — |
| — | NEWS | Zenn / Qiita / note の最新投稿のテロップ | — |
| 01 | WHO AM I | 自己紹介 | — |
| 02 | 3D WORKS | React Three Fiber による視線追従 3D モデル | — |
| 03 | EXPERIENCE | 実務・開発経験と学業・資格（ドラム式ピッカー） | `/experience` |
| 04 | TECH STACK & FOCUS | 技術スタック（流れるアイコン）と注力分野 | `/skills` |
| 05 | PROJECTS | 作品 4 件をまとめたボックス | `/projects`、`/projects/[slug]` |
| 06 | REPOSITORY | GitHub プロフィールと Contributions グラフ | — |

## 主な実装

### 押しのけて広がるボックス — `app/(home)/` / `app/components/home/`

トップと各 URL（`/experience` など）は Route Group `app/(home)` の共通レイアウトで、
レイアウトが `HomeView`（Bento 本体）を描画し、各ページは何も描かずメタデータだけを持ちます。
レイアウトは遷移しても作り直されないので、ボックスは同じ要素のまま並びだけが変わります。

- **並び**: `globals.css` の `.home-grid[data-open=…]` で、広げているボックスごとに
  `grid-template-areas` を切り替えます（タブレット・PC）。スマホは 1 列のまま下を押し下げます。
- **動き**: 各ボックスを React の `<ViewTransition>` で包み、ページ遷移（React の Transition）を
  View Transitions API で補間します。中身は拡大縮小せず枠で切り抜き、古い中身を残したまま
  新しい中身を重ねて出すので、途中で白く抜けません。PROJECTS のタイルは作品ごとに名前を付け、
  押したタイルが詳細の枠へ変形します。
- **操作**: ボックスの余白を押すと広がります（中のボタン・ドラム・アイコンはそれぞれの操作）。
  右上の ⤢ はホバーで現れる目印と、キーボードで広げる入口を兼ねます。閉じるのは × か Esc。
- **高さ**: 広げた一覧はタブで切り替えても高さが変わらないよう固定し、続きは中でスクロールします。
  PC では隣のボックスと高さが揃うよう、一覧を残りの高さに合わせて伸び縮みさせます（`contain: size`）。

### 実務・開発経験のドラム — `app/components/TimelineDrum.tsx`

日付選択のドラムのように、中央の 1 件だけを詳しく見せます。回転はブラウザ標準のスクロールと
scroll-snap に任せ、行ごとの傾き・濃さはスクロール位置から毎フレーム `style` を直接書き換えます。
ボックスが 2 列分に広いときはドラムを左・詳細を右に並べます（コンテナクエリ）。

### NEWS — `app/api/news/route.ts` / `app/lib/news.ts`

Zenn と note は公開 RSS、Qiita は公開 API から自分の投稿を取得し、1 時間キャッシュします。
どれか 1 つが落ちても残りを返し、リンクは各配信元のドメインの https だけを通します。

### 3Dモデルの視線追従 — `app/components/ModelViewer.tsx`

glTF モデル (`EXPO2025_eye.glb`) を走査して瞳メッシュ (`Hitomi_Blue`) を抽出し、
カメラ基準の右／上ベクトルから四元数を合成、`slerp` で補間してマウス方向へ追従させています。

R3F の `state.pointer` はマウント時点の親要素矩形に依存するため、Bento Grid のレスポンシブ再配置で
カードが移動すると稼働中心がずれます。これを避けるため、`pointermove` ごとに Canvas の
`getBoundingClientRect()` から座標を再計算し、`[-1, 1]` にクランプする実装にしています。

### スポットライトカード — `AnimatedBentoCard`

`useMotionValue` + `useMotionTemplate` でマウス座標を CSS の `radial-gradient` マスクに流し込み、
ホバー中のカードのみ境界線が発光します。React の再レンダリングを経由しないため座標追従が軽量です。

### テキストスクランブル — `ScrambleText`

`useState(text)` で実テキストを初期値にしているため、SSR 時のHTMLには正しい文字列が出力されます。
スクランブルはハイドレーション後にのみ動作し、クローラや JS 無効環境では素のテキストが読まれます。

### GitHub Contributions グラフ — `app/api/contributions/route.ts`

外部の画像 API（github-contributions-api.deno.dev）は Deno Deploy Classic の終了で 404 になったため、
API ルートで GitHub から日別の件数を取得し、`ContributionGraph` が SVG で描画しています。
環境変数 `GITHUB_TOKEN` があれば公式 GraphQL API を、なければプロフィールのカレンダー HTML を読みます。
結果は 1 時間キャッシュします。

取得対象は `yuikinman21` に固定しています。任意のユーザー名を受け付けると、第三者がこの API 経由で
GitHub に問い合わせられ、トークンのレート制限や関数の実行枠を消費されるためです。

### 技術スタックの自動巡回

4秒ごとに選択スキルが自動で切り替わり、ユーザーが操作した場合は 10 秒間自動巡回を停止します
(`lastInteraction`)。ボックス下部のロゴ列は `globals.css` の `scroll-left` / `scroll-right`
アニメーションによる無限マーキーで、ホバー中は `animation-play-state: paused` で停止します。
技術の定義は `app/content/skills.ts` の配列 1 本で、マーキーの行も分類から導出します。

### Home OS の v1/v2 切替 — `app/components/works/HomeOsDetail.tsx`

v1.0 / v2.0 のタブで、スライダーの画像（`workImages.homeos`）と右ペインの本文を同時に差し替えます。
トグルの背景は `layoutId="homeOsTabBg"` を共有した `motion.div` で、タブ間をスプリングで移動します。

v2.0 のスライダー最終ページにはシステム構成図 (`Home_OS_2.0_architecture.png`) を配置し、
右ペインの **v2.0 Architecture** / **External API** と対応させています。構成の要点は以下の通りです。

| レイヤ | 構成 |
|---|---|
| Client & Network | Cloudflare (DNS Only) → Tailscale VPN → Traefik (SSL終端 / サブドメイン振り分け) |
| Web UI | Flutter Web を静的ビルドし NGINX で配信 (`home-os`)、Grafana (`grafana`) |
| API & DB | Node-RED (`node-red`) / Telegraf → InfluxDB (`influxdb`)、Mosquitto で Pub/Sub |
| Bridge | `switchbot-bridge` / `irobot-bridge` / `github-sync` を Python コンテナで個別実装 |
| Host | WSL2 (Ubuntu) 上の Docker、今後 Raspberry Pi へ移行予定 |

## 技術スタック

### Core

| 技術 | バージョン | 用途 |
|---|---|---|
| [Next.js](https://nextjs.org/) | ^16.4.6 | App Router / Metadata API / Image 最適化 |
| [React](https://react.dev/) | 19.2.1（Next.js 同梱の canary で `<ViewTransition>` を使用） | UI |
| [TypeScript](https://www.typescriptlang.org/) | ^5 | 型安全性 |

### Styling & Animation

| 技術 | バージョン | 用途 |
|---|---|---|
| [Tailwind CSS](https://tailwindcss.com/) | ^4 | スタイリング (`@tailwindcss/postcss`) |
| [Framer Motion](https://www.framer.com/motion/) | ^12.0.0-alpha | 出現アニメーション / タブの下線 / 一覧の切り替え |
| [react-icons](https://react-icons.github.io/react-icons/) | ^5.6.0 | SNS・投稿先のアイコン（技術スタックのロゴは devicon の SVG） |

### 3D

| 技術 | バージョン | 用途 |
|---|---|---|
| [Three.js](https://threejs.org/) | ^0.182.0 | WebGL レンダリング |
| [@react-three/fiber](https://docs.pmnd.rs/react-three-fiber) | ^9.0.0-rc | Three.js の React レンダラー |
| [@react-three/drei](https://github.com/pmndrs/drei) | ^10.0.0-rc | `useGLTF` / `OrbitControls` / `Environment` |

> **Note**
> Framer Motion (alpha) と R3F / drei (RC) を React 19 環境で併用しているため、
> peer dependency の解決に `--legacy-peer-deps` が必要です。
> Vercel 側は `vercel.json` の `installCommand` で指定済みです。

## セットアップ

Node.js 20.9 以上が必要です（Next.js 16 の要件）。本番の Vercel は Node.js 24.x で動かしています。

```bash
git clone https://github.com/yuikinman21/portfolio.git
cd portfolio

# peer dependency の競合を回避するためフラグが必要
npm install --legacy-peer-deps

npm run dev
```

[http://localhost:3000](http://localhost:3000) で確認できます。

Contributions グラフを GraphQL API で取得したい場合は、`.env.local` に `GITHUB_TOKEN` を設定します
（公開情報の読み取りだけなので、権限を何も付けない fine-grained token で十分です）。
未設定でも HTML からの取得にフォールバックして表示されます。

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発サーバー起動 |
| `npm run build` | 本番ビルド |
| `npm run start` | 本番サーバー起動 |
| `npm run lint` | ESLint 実行 |

## ディレクトリ構成

```text
.
├── app/
│   ├── (home)/                      # トップと「ボックスを広げた」各ページ（Route Group）
│   │   ├── layout.tsx               # HomeView（Bento 本体）を描画する共通レイアウト
│   │   ├── page.tsx                 # /（メタデータだけ）
│   │   ├── experience/page.tsx      # /experience
│   │   ├── skills/page.tsx          # /skills
│   │   └── projects/                # /projects、/projects/[slug]
│   ├── api/
│   │   ├── contributions/route.ts   # GitHub Contributions の取得 API
│   │   └── news/route.ts            # Zenn / Qiita / note の投稿の取得 API
│   ├── content/
│   │   ├── works.ts                 # 作品のメタデータ（作品追加はここに 1 エントリ）
│   │   ├── timeline.ts              # 実務・開発経験・学業・資格
│   │   ├── skills.ts                # 技術スタックと注力分野
│   │   └── accents.ts               # アクセントカラーのクラス名テーブル
│   ├── hooks/
│   │   └── useImageSlider.ts        # 作品の詳細のスライダーの共通ロジック
│   ├── lib/
│   │   ├── metadata.ts              # サイト名と、各ページのメタデータ（OGP など）の生成
│   │   └── news.ts                  # NEWS の取得と整形
│   ├── components/
│   │   ├── home/
│   │   │   ├── HomeView.tsx         # Bento 本体（並び・広げる/閉じる・フォーカス・Esc）
│   │   │   ├── sections.ts          # 広げるボックスと URL の対応
│   │   │   ├── BoxControls.tsx      # ⤢（広げる）と ×（閉じる）
│   │   │   ├── SectionTabs.tsx      # 広げた一覧の切り替えタブ
│   │   │   ├── ExperienceFull.tsx   # 広げた実務・開発経験
│   │   │   ├── TechFull.tsx         # 広げた技術スタック
│   │   │   └── ProjectsBox.tsx      # PROJECTS（タイル一覧と作品の詳細）
│   │   ├── works/
│   │   │   ├── index.ts             # slug → 詳細コンポーネント（slot）の対応表
│   │   │   ├── WorkDetailLayout.tsx # 作品の詳細の 2 ペイン骨格
│   │   │   ├── ImageSlider.tsx / VersionTabs.tsx / CanvaEmbed.tsx
│   │   │   ├── RelatedArticles.tsx  # 関連記事（Zenn / Qiita / note）
│   │   │   ├── TeamBadge.tsx / SiteLinkButton.tsx
│   │   │   └── *Detail.tsx          # 作品ごとの固有 UI（slot の実体）
│   │   ├── AnimatedBentoCard.tsx    # スポットライト付きボックス
│   │   ├── TimelineDrum.tsx         # 実務・開発経験のドラム
│   │   ├── NewsTicker.tsx           # NEWS のテロップ
│   │   ├── ContributionGraph.tsx    # GitHub Contributions グラフ
│   │   ├── AutoScrollText.tsx / Label.tsx / TechTag.tsx
│   │   └── ModelViewer.tsx          # 3D モデル表示と視線追従
│   ├── globals.css                  # テーマ / Bento の並び / View Transition / マーキー
│   ├── layout.tsx                   # ルートレイアウト・メタデータ (OGP, Twitter Card)
│   ├── not-found.tsx                # 404 ページ
│   ├── robots.ts                    # robots.txt 生成
│   └── sitemap.ts                   # sitemap.xml 生成（トップ・各ボックス・各作品）
├── public/
│   ├── EXPO2025_eye.glb             # 3D モデル（視線追従対象）
│   ├── icons/                       # 技術スタックのロゴ（devicon, MIT）
│   ├── Home_OS_*.png                # Home OS のスクリーンショットと構成図
│   ├── find-sagisai-*.png           # 迷子・落とし物サイト
│   ├── shirasagi-sai*.png           # 白鷺祭用語集
│   ├── iot-malware-research-title.png  # IoT マルウェア研究のタイトルスライド
│   ├── ogp.png                      # OGP 画像 (1200x630)
│   └── サーキュラー8bit.jpg         # プロフィールアイコン
├── docs/images/                     # README のプレビュー画像
├── next.config.ts                   # セキュリティヘッダー設定
└── vercel.json                      # installCommand (--legacy-peer-deps)
```

### 作品（Works）の追加方法

作品ごとに表現が異なる（v1/v2 タブ・Canva 埋め込み・画像スライダー）ため、
**共通なのはメタデータだけ**という前提で分離しています。

1. `app/content/works.ts` に 1 エントリ追加（タイトル・期間・ステータス・タグ・サムネイル）
2. `app/components/works/` に詳細コンポーネントを 1 つ作成（固有 UI はここに閉じ込める）
3. `app/components/works/index.ts` の対応表に 1 行登録

PROJECTS のタイル、`/projects/[slug]` のページとメタデータ、sitemap は `works.ts` から自動で作られます。
配色は `accent`（cyan / pink / purple / indigo）で指定し、共同開発の作品は `team` を持たせると
タイルと詳細に `TeamBadge` が出ます。関連記事は詳細コンポーネントで `RelatedArticles` に渡します。

### 経歴・技術の追加方法

- 実務・開発経験・学業・資格: `app/content/timeline.ts` の配列に 1 件足す（新しい順）。
  `type` で「経歴・実務経験」と「資格」の絞り込みに入り、`link` を付けると一覧にボタンが出ます。
- 技術スタック: `app/content/skills.ts` の配列に 1 件足し、ロゴを `public/icons/` に置く。

## SEO / セキュリティ

- **メタデータ**: `layout.tsx` の Metadata API で OGP (1200x630) と Twitter Card を定義
- **ページごとのメタデータ**: 広げた各ページ（`/experience` など）と各作品に `lib/metadata.ts` でタイトル・説明・OGP を付与
- **クロール制御**: `robots.ts` / `sitemap.ts` を App Router の規約に沿って動的生成（sitemap はトップ・各ボックス・各作品）
- **`lang="ja"`**: 日本語コンテンツとして正しく宣言（検索評価とスクリーンリーダー読み上げに影響）
- **メールアドレス**: `ContactButton` で user / domain を分割保持し、静的HTMLに完全なアドレスを残さない
- **セキュリティヘッダー**: `next.config.ts` で全パスに付与

  | ヘッダー | 値 |
  |---|---|
  | `X-Frame-Options` | `DENY` |
  | `X-Content-Type-Options` | `nosniff` |
  | `Referrer-Policy` | `strict-origin-when-cross-origin` |
  | `Permissions-Policy` | カメラ・マイク・位置情報などを無効化 |
  | `Content-Security-Policy` | `default-src 'self'` を基点に個別許可 |

  CSP の `script-src` は本番では `'unsafe-eval'` を付けず、3D モデルの圧縮データを展開する
  MeshoptDecoder（WebAssembly）のために `'wasm-unsafe-eval'` だけを許可しています。
  `'unsafe-eval'` は `next dev` のときだけ付きます。`connect-src` の `https:` は、drei の
  `<Environment preset="city">` が HDR を raw.githack.com から取得するために必要です。
- **API の入力制限**: `/api/contributions` は自分のユーザー名以外を 400 で拒否
- **依存関係**: `npm audit --omit=dev`（本番依存）で既知の脆弱性 0 件を確認済み（2026-10-22 時点）

## デプロイ

[Vercel](https://vercel.com/) でホスティングし、`main` への push で自動デプロイされます。

## Author

**MAKINO YUIKI**

- 大阪公立大学 工学部 情報工学科 B4 / 知的ネットワーキング研究グループ
- 応用情報技術者 (AP), 基本情報技術者 (FE)
- 関心領域: ネットワーク, IoTセキュリティ, スマートホーム, Web開発
- [GitHub](https://github.com/yuikinman21) / [X](https://x.com/yuikinman21) / [Zenn](https://zenn.dev/yuikinman21) / [Qiita](https://qiita.com/yuikinman21) / [Note](https://note.com/yuikinman21)

## License

This project is for personal portfolio use.
