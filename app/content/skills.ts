/**
 * 技術スタック（04. TECH STACK & FOCUS）のデータ定義。
 *
 * 1 本の配列を唯一の定義とし、マーキーの行はカテゴリから導出する。
 * 以前は上段/下段で配列を分けており、GAS(TOOLS) が「上段用（LANGUAGE / FRAMEWORK）」に
 * 入るなど、変数名・コメントと中身がずれていた。
 *
 * 技術を追加・修正するときは、このファイルの配列を編集するだけでよい。
 */
export type SkillCategory = 'LANGUAGE' | 'FRAMEWORK' | 'TOOLS' | 'CREATIVE';

export type Skill = {
  name: string;
  /**
   * フルカラーのロゴ（public/icons/ の SVG）。devicon 2.18.0（MIT）の *-original.svg を
   * そのまま置いている（ライセンス文は public/icons/LICENSE.txt）。差し替えるときも同じ場所に同じ名前で置けばよい。
   */
  logo: string;
  exp: string;
  /** 5 段階。詳細パネルのゲージは level / 5 で描く。 */
  level: number;
  category: SkillCategory;
  description: string;
  url?: string;
};

export const skills: Skill[] = [
  // --- LANGUAGE ---
  { name: "Python", logo: "/icons/python.svg", exp: "4年", level: 3, category: "LANGUAGE", description: "データ解析や、機械学習など様々な用途で使用しています！", url: "https://www.python.org/" },
  { name: "C++", logo: "/icons/cplusplus.svg", exp: "2年", level: 3, category: "LANGUAGE", description: "CもC#も触ったことあります！", url: "https://cplusplus.com/" },
  { name: "Go", logo: "/icons/go.svg", exp: "1年", level: 2, category: "LANGUAGE", description: "バックエンド開発に使用しています！DBにも触れています！", url: "https://go.dev/" },
  { name: "TypeScript", logo: "/icons/typescript.svg", exp: "1年", level: 2, category: "LANGUAGE", description: "Next.jsでのサイト作成に使用しています！", url: "https://www.typescriptlang.org/" },
  { name: "Dart", logo: "/icons/dart.svg", exp: "1年", level: 2, category: "LANGUAGE", description: "Flutterでのアプリ開発に使用しています！", url: "https://dart.dev/" },

  // --- FRAMEWORK ---
  { name: "Flutter", logo: "/icons/flutter.svg", exp: "1年", level: 3, category: "FRAMEWORK", description: "クロスプラットフォーム最高！！", url: "https://flutter.dev/" },
  { name: "Next.js", logo: "/icons/nextjs.svg", exp: "1年", level: 2, category: "FRAMEWORK", description: "現在メインで使用しているフレームワークです！", url: "https://nextjs.org/" },
  { name: "React", logo: "/icons/react.svg", exp: "1年", level: 2, category: "FRAMEWORK", description: "いろいろ勉強中です！このサイトでも活用しています！", url: "https://react.dev/" },
  { name: "Tailwind CSS", logo: "/icons/tailwindcss.svg", exp: "1年", level: 2, category: "FRAMEWORK", description: "CSSについては以前勉強したので結構分かります！", url: "https://tailwindcss.com/" },

  // --- TOOLS ---
  { name: "GAS", logo: "/icons/googleappscript.svg", exp: "4年", level: 3, category: "TOOLS", description: "迷子・落とし物サイトなどで活躍中！高校から使い続けています！", url: "https://developers.google.com/apps-script" },
  { name: "Docker", logo: "/icons/docker.svg", exp: "1年", level: 3, category: "TOOLS", description: "Home OSの実験用に複数のコンテナを立ち上げてます！", url: "https://www.docker.com/" },
  { name: "GitHub", logo: "/icons/github.svg", exp: "1年", level: 3, category: "TOOLS", description: "バージョン管理や、チーム開発で活用しています！", url: "https://github.com/" },
  { name: "Vercel", logo: "/icons/vercel.svg", exp: "1年", level: 3, category: "TOOLS", description: "GitHubのレポジトリをデプロイするのに使用しています！", url: "https://vercel.com/" },
  { name: "Cloudflare", logo: "/icons/cloudflare.svg", exp: "1年", level: 2, category: "TOOLS", description: "Workers / D1 / R2 で迷子・落とし物サイトを構築しています！", url: "https://www.cloudflare.com/" },
  { name: "Google Cloud", logo: "/icons/googlecloud.svg", exp: "1年", level: 2, category: "TOOLS", description: "バックエンド開発でインフラとして使用しています！", url: "https://cloud.google.com/" },
  { name: "Linux", logo: "/icons/linux.svg", exp: "1年", level: 2, category: "TOOLS", description: "Home OSのサーバー(Ubuntu)などで常用しています！", url: "https://www.kernel.org/" },
  { name: "PostgreSQL", logo: "/icons/postgresql.svg", exp: "1年", level: 2, category: "TOOLS", description: "バックエンド開発でデータベースとして使用しています！", url: "https://www.postgresql.org/" },

  // --- CREATIVE ---
  { name: "Blender", logo: "/icons/blender.svg", exp: "4年", level: 3, category: "CREATIVE", description: "標準的なモデル作成のほか、バイト先で教えたりもしています。", url: "https://www.blender.org/" },
  // ロゴは public/icons/figma.svg（devicon ではなく、公式ロゴの形を SVG で書き起こしたもの）
  { name: "Figma", logo: "/icons/figma.svg", exp: "1年", level: 2, category: "CREATIVE", description: "UI のデザインや画面の構成を共有するときに使っています！", url: "https://www.figma.com/" },
  { name: "GIMP", logo: "/icons/gimp.svg", exp: "3年", level: 2, category: "CREATIVE", description: "画像編集をするときに使っています！", url: "https://www.gimp.org/" },
];

/** マーキー上段: 書く技術 */
export const topRowSkills = skills.filter((s) => s.category === 'LANGUAGE' || s.category === 'FRAMEWORK');
/** マーキー下段: 使う技術 */
export const bottomRowSkills = skills.filter((s) => s.category === 'TOOLS' || s.category === 'CREATIVE');

/** 分類の見出し（広げた技術スタックで、分類ごとにまとめるときの順と説明） */
export const skillCategories: { id: SkillCategory; label: string; note: string }[] = [
  { id: 'LANGUAGE', label: 'Language', note: '書く言語' },
  { id: 'FRAMEWORK', label: 'Framework', note: '組み立てる土台' },
  { id: 'TOOLS', label: 'Tools', note: '動かす・届ける道具' },
  { id: 'CREATIVE', label: 'Creative', note: 'つくる道具' },
];

/**
 * いま力を入れている分野（CURRENT FOCUS）。閉じた技術スタックのボックスの下端にだけ出す。
 * 点と枠の色は Tailwind が拾えるよう、クラス名をそのまま書く。
 */
export const focusAreas: { label: string; dot: string; hover: string; pulse?: boolean }[] = [
  { label: 'Security', dot: 'bg-emerald-500', hover: 'hover:border-emerald-300' },
  { label: 'DB', dot: 'bg-blue-500', hover: 'hover:border-blue-300' },
  { label: 'Web Application', dot: 'bg-indigo-500', hover: 'hover:border-indigo-300' },
  { label: '3D Modeling', dot: 'bg-orange-500', hover: 'hover:border-orange-300' },
  { label: 'IoT', dot: 'bg-cyan-500', hover: 'hover:border-cyan-300', pulse: true },
];
