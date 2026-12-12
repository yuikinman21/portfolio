/**
 * 経歴タイムライン（03. TIMELINE）のデータ定義。
 *
 * 上から新しい順に並べる。表示順はこの配列の順そのまま。
 * 項目を追加・修正するときは、このファイルの配列を編集するだけでよい。
 */

/** 丸ポチの色分けに使う種別。cert は資格、edu は学業・研究、work は勤務。 */
export type TimelineType = 'cert' | 'work' | 'edu';

export type TimelineEntry = {
  /** 表示する期間（例: "2025.09 - Present"） */
  date: string;
  title: string;
  /** ドラムの行に出す短い名前（行は幅が狭いため）。正式名称は title で詳細側に出す。 */
  short: string;
  /** 所属・発行元 */
  org?: string;
  type?: TimelineType;
  /** 現在も続いているもの。CURRENT バッジと緑の丸ポチになる。 */
  isCurrent?: boolean;
  /** 結果待ち（受験済みで合否が出ていない資格など）。「結果待ち」バッジになる。 */
  pending?: boolean;
  /** 項目を開いたときに出す説明文 */
  description: string;
};

export const timeline: TimelineEntry[] = [
  {
    date: "2026.10 - 2026.11",
    title: "情報処理安全確保支援士 (SC)",
    short: "セキスペ (SC)",
    org: "情報処理推進機構 (IPA)",
    type: "cert",
    pending: true,
    description: "世の中でセキュリティがますます重視されていると感じ、受験しました！10月に科目A、11月に科目Bを受け、現在は結果待ちです。",
  },
  {
    date: "2026.04",
    title: "ファイナンシャル・プランニング技能士3級 (FP3級)",
    short: "FP3級",
    org: "日本FP協会",
    type: "cert",
    description: "社会人として最低限のお金の知識を手に入れました！",
  },
  {
    date: "2025.12",
    title: "応用情報技術者 (AP)",
    short: "応用情報 (AP)",
    org: "情報処理推進機構 (IPA)",
    type: "cert",
    description: "基本情報技術者の次のステップとして勉強し、一発で合格することができました！",
  },
  {
    date: "2025.09 - Present",
    title: "研究室配属",
    short: "研究室配属",
    org: "知的ネットワーキング研究グループ",
    type: "edu",
    isCurrent: true,
    description: "IoTや無線、機械学習に関する研究を行なっています！",
  },
  {
    date: "2025.08",
    title: "基本情報技術者 (FE)",
    short: "基本情報 (FE)",
    org: "情報処理推進機構 (IPA)",
    type: "cert",
    description: "大学の授業での学びを活かして、短期間で合格することができました！",
  },
  {
    date: "2023.04 - Present",
    title: "大阪公立大学 工学部 情報工学科",
    short: "大阪公立大学",
    org: "Osaka Metropolitan University",
    type: "edu",
    isCurrent: true,
    description: "情報工学の基礎から応用まで幅広く学びながら、ネットワークやセキュリティ、IoTに関する研究に取り組んでいます。",
  },
  {
    date: "2020.04 - 2023.03",
    title: "京都市立西京高等学校 エンタープライジング科",
    short: "西京高校 EP科",
    org: "Kyoto Saikyo High School",
    type: "edu",
    description: "探究活動や委員会活動を通じて、主体的に様々なことに挑戦しました。部活は競技かるた部でした。",
  },
];
