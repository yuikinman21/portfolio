/**
 * 経歴タイムライン（03. TIMELINE）のデータ定義。
 *
 * 上から新しい順に並べる。表示順はこの配列の順そのまま。
 * 項目を追加・修正するときは、このファイルの配列を編集するだけでよい。
 */

/**
 * 種別。cert は資格、edu は学業・研究、work は勤務（IT 系のアルバイト・インターンを含む）、
 * activity は学生団体などの開発・運営の活動。
 */
export type TimelineType = 'cert' | 'work' | 'edu' | 'activity';

/** 種別のバッジに出す短い名前 */
export const timelineTypeLabel: Record<TimelineType, string> = {
  cert: 'CERT',
  edu: 'EDU',
  work: 'WORK',
  activity: 'ACTIVITY',
};

/**
 * 広げた経歴（/timeline）で切り替える分け方。
 * 「経歴・実務経験」は学業・勤務・活動、「資格」は資格だけ。
 */
export type TimelineGroup = 'career' | 'cert';
export const timelineGroups: { id: TimelineGroup; label: string; types: TimelineType[] }[] = [
  { id: 'career', label: '経歴・実務経験', types: ['edu', 'work', 'activity'] },
  { id: 'cert', label: '資格', types: ['cert'] },
];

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
  /** 関連するサイト（広げた一覧にボタンとして出す） */
  link?: { href: string; label: string };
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
    date: "2026.05 - Present",
    title: "公立大学法人大阪 情報戦略部 TryAngle",
    short: "TryAngle",
    org: "公立大学法人大阪 情報戦略部",
    type: "work",
    isCurrent: true,
    description: "学生スタッフとして、学内のDX推進事業に携わっています！",
  },
  {
    date: "2026.04 - Present",
    title: "大学発ベンチャー バックエンドエンジニア",
    short: "バックエンドエンジニア",
    org: "大学発ベンチャー",
    type: "work",
    isCurrent: true,
    description: "ソフトウェアエンジニア・バックエンドエンジニアとして、アプリ開発などを手がけています！",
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
    date: "2025.12 - Present",
    title: "学生団体 Albus 立ち上げ",
    short: "Albus設立",
    org: "学生団体 Albus",
    type: "activity",
    isCurrent: true,
    description: "大学祭の OB の視点から、実行委員会をデジタル面でサポートする学生団体を立ち上げました！",
    link: { href: "https://albus-tech.org", label: "Albus の HP" },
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
