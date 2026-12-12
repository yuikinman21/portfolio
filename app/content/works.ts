/**
 * 作品（Works）のメタデータ定義。
 *
 * ここに置くのは「どの作品にも共通して存在する情報」だけ。
 * v1/v2 タブ・Canva 埋め込みのような作品固有の表現は
 * `app/components/works/` の詳細コンポーネント（slot）側に置き、
 * このファイルからは `slug` で参照する。
 *
 * 作品を追加するときは、原則このファイルに 1 エントリ足し、
 * 詳細コンポーネントを 1 つ作って `app/components/works/index.ts` に登録するだけでよい。
 */

/** タイルと詳細の配色テーマ。Tailwind の purge 対策でクラス名は静的に持つ。 */
export type WorkAccent = 'cyan' | 'pink' | 'purple' | 'indigo';

/** 共同開発のチーム。`url` を持つ場合、詳細のバッジが公式サイトへのリンクになる。 */
export type WorkTeam = {
  name: string;
  url?: string;
};

/** Albus。複数の作品から参照するため定数にしている。 */
export const ALBUS: WorkTeam = {
  name: 'Albus',
  url: 'https://albus-tech.org',
};

export type WorkStatus = {
  text: string;
  /** どの要素を明滅させるか（既存の見た目を維持するための指定） */
  pulse: 'dot' | 'badge' | 'none';
};

export type Work = {
  slug: string;
  accent: WorkAccent;
  status: WorkStatus;
  /** タイルの見出し */
  title: string;
  /** 詳細の見出し（読み上げ用）・ページタイトル */
  modalTitle: string;
  /** 概要。広げた一覧のタイルと、ページの説明文（meta description）に使う。配列の 1 要素が 1 文。 */
  summary: string[];
  /** タイルのサムネイル。省略すると分類を大きく置いた面になる。 */
  cardImage?: { src: string; alt: string; fit: 'contain' | 'cover'; bg: string };
  /** 広げた一覧のタイルに出す技術スタック */
  cardTags: string[];
  /** チーム開発の場合のチーム情報。指定するとタイルと詳細にバッジが出る。 */
  team?: WorkTeam;
  /** 期間（詳細側の表示は詳細コンポーネントが持つ。タイル用） */
  period: string;
  /** 分類タグ。サムネイルの無いタイルに出す（フィルタ UI は作品が増えるまで作らない）。 */
  categories: string[];
};

export const works: Work[] = [
  {
    slug: 'homeos',
    accent: 'cyan',
    status: { text: 'NOW STUDYING', pulse: 'dot' },
    title: 'Home OS 2.0',
    modalTitle: 'Home OS 2.0',
    summary: [
      '自宅環境を統合管理するシステムの構築',
      'Docker / MQTT 基盤 + Flutter ダッシュボード',
    ],
    cardImage: {
      src: '/Home_OS_2.0.1.png',
      alt: 'Home OS Dashboard Mockup',
      fit: 'contain',
      bg: 'bg-slate-900',
    },
    cardTags: ['Docker', 'Traefik', 'Tailscale', 'MQTT', 'InfluxDB', 'Grafana', 'Node-RED', 'Python', 'Flutter'],
    period: '2025.11-Current',
    categories: ['IoT', 'Infrastructure'],
  },
  {
    slug: 'shirasagisai',
    accent: 'pink',
    status: { text: 'NOW BUILDING', pulse: 'badge' },
    title: '白鷺祭用語集',
    modalTitle: '白鷺祭用語集',
    summary: [
      '実行委員向けの用語まとめサイト',
    ],
    cardImage: {
      src: '/shirasagi-sai.png',
      alt: '白鷺祭用語集',
      fit: 'cover',
      bg: 'bg-pink-50',
    },
    cardTags: ['Next.js', 'Vercel'],
    team: ALBUS,
    period: '2025.11-Current',
    categories: ['Web'],
  },
  {
    slug: 'iot',
    accent: 'purple',
    status: { text: 'NOW RESEARCHING', pulse: 'none' },
    title: 'IoTマルウェアの通信分析',
    modalTitle: 'IoTマルウェアの通信分析',
    summary: [
      '機械学習を用いたスマートホームデバイスの脅威検知',
      '各マルウェアの通信特徴を分析し、異常検知・マルウェア識別モデルを構築',
    ],
    // プレ卒論発表のタイトルスライド（Canva のスライドの 1 枚目を書き出したもの）
    cardImage: {
      src: '/iot-malware-research-title.png',
      alt: 'IoT機器のフロー特徴量を用いたマルウェアごとの多値分類および重要特徴量分析（タイトルスライド）',
      fit: 'cover',
      bg: 'bg-[#2f86eb]',
    },
    cardTags: ['Python', 'Network Security', 'Machine Learning', 'Packet Analysis'],
    period: '2025.09-2026.01',
    categories: ['Research', 'Security'],
  },
  {
    slug: 'findsagisai',
    accent: 'indigo',
    status: { text: 'DEPLOYED', pulse: 'none' },
    title: '迷子・落とし物サイト',
    modalTitle: '迷子・落とし物サイト',
    summary: [
      '来場者も委員も使える、大学祭の迷子・落とし物の検索サービス',
      '立て看板を削減し、掲示物の経費を圧縮',
      '2026年の大学祭で実際に運用',
    ],
    cardImage: {
      src: '/find-sagisai-1-v2.png',
      alt: '迷子・落とし物サイト',
      fit: 'cover',
      bg: 'bg-indigo-50',
    },
    cardTags: ['Next.js', 'Cloudflare Workers', 'Cloudflare D1', 'Cloudflare R2'],
    team: ALBUS,
    period: '2026.08-Current',
    categories: ['Web'],
  },
];

/** 詳細のスライダーに出す画像。作品ごと・バージョンごとに持つ。 */
export const workImages: Record<string, Record<string, string[]>> = {
  homeos: {
    v1: ['/My_Room_OS4.jpg', '/My_Room_OS3.jpg'],
    v2: [
      '/Home_OS_2.0.1_0.png',
      '/Home_OS_2.0.1.png',
      '/Home_OS_2.0.1_mobile_1.png',
      '/Home_OS_2.0.1_mobile_2.png',
      '/Home_OS_2.0.1_mobile_3.png',
      '/Home_OS_2.0_architecture.png',
    ],
  },
  findsagisai: {
    v1: [
      '/find-sagisai-1-v2.png',
      '/find-sagisai-2.png',
      '/find-sagisai-3.png',
    ],
  },
  shirasagisai: {
    v2: [
      '/shirasagi-sai_1.png',
      '/shirasagi-sai_2.png',
      '/shirasagi-sai_3.png',
      '/shirasagi-sai_4.png',
    ],
  },
};
