/**
 * 技術スタック（04. TECH STACK & FOCUS）のデータ定義。
 *
 * 1 本の配列を唯一の定義とし、マーキーの行はカテゴリから導出する。
 * 以前は上段/下段で配列を分けており、GAS(TOOLS) が「上段用（LANGUAGE / FRAMEWORK）」に
 * 入るなど、変数名・コメントと中身がずれていた。
 *
 * 技術を追加・修正するときは、このファイルの配列を編集するだけでよい。
 */
import type { IconType } from 'react-icons';
import { FaPython, FaReact, FaDocker, FaGithub } from 'react-icons/fa';
import {
  SiTypescript, SiNextdotjs, SiTailwindcss, SiCplusplus, SiBlender, SiVercel,
  SiGoogleappsscript, SiDart, SiFlutter, SiGimp, SiGo, SiCloudflare, SiLinux, SiPostgresql,
} from 'react-icons/si';

export type SkillCategory = 'LANGUAGE' | 'FRAMEWORK' | 'TOOLS' | 'CREATIVE';

export type Skill = {
  name: string;
  /** JSX ではなくコンポーネントを持つ。データファイルを .ts のまま保てる。 */
  icon: IconType;
  exp: string;
  /** 5 段階。詳細パネルのゲージは level / 5 で描く。 */
  level: number;
  /** アイコンの色（Tailwind のクラス名。purge 対策で完全な形で書く） */
  color: string;
  category: SkillCategory;
  description: string;
  url?: string;
};

export const skills: Skill[] = [
  // --- LANGUAGE ---
  { name: "Python", icon: FaPython, exp: "4年", level: 3, color: "text-blue-500", category: "LANGUAGE", description: "データ解析や、機械学習など様々な用途で使用しています！", url: "https://www.python.org/" },
  { name: "C++", icon: SiCplusplus, exp: "2年", level: 3, color: "text-blue-700", category: "LANGUAGE", description: "CもC#も触ったことあります！", url: "https://cplusplus.com/" },
  { name: "Go", icon: SiGo, exp: "1年", level: 2, color: "text-cyan-600", category: "LANGUAGE", description: "バックエンド開発に使用しています！DBにも触れています！", url: "https://go.dev/" },
  { name: "TypeScript", icon: SiTypescript, exp: "1年", level: 2, color: "text-blue-600", category: "LANGUAGE", description: "Next.jsでのサイト作成に使用しています！", url: "https://www.typescriptlang.org/" },
  { name: "Dart", icon: SiDart, exp: "1年", level: 2, color: "text-blue-400", category: "LANGUAGE", description: "Flutterでのアプリ開発に使用しています！", url: "https://dart.dev/" },

  // --- FRAMEWORK ---
  { name: "Flutter", icon: SiFlutter, exp: "1年", level: 3, color: "text-cyan-400", category: "FRAMEWORK", description: "クロスプラットフォーム最高！！", url: "https://flutter.dev/" },
  { name: "Next.js", icon: SiNextdotjs, exp: "1年", level: 2, color: "text-slate-800", category: "FRAMEWORK", description: "現在メインで使用しているフレームワークです！", url: "https://nextjs.org/" },
  { name: "React", icon: FaReact, exp: "1年", level: 2, color: "text-cyan-400", category: "FRAMEWORK", description: "いろいろ勉強中です！このサイトでも活用しています！", url: "https://react.dev/" },
  { name: "Tailwind CSS", icon: SiTailwindcss, exp: "1年", level: 2, color: "text-cyan-500", category: "FRAMEWORK", description: "CSSについては以前勉強したので結構分かります！", url: "https://tailwindcss.com/" },

  // --- TOOLS ---
  { name: "GAS", icon: SiGoogleappsscript, exp: "4年", level: 3, color: "text-green-600", category: "TOOLS", description: "迷子・落とし物サイトなどで活躍中！高校から使い続けています！", url: "https://developers.google.com/apps-script" },
  { name: "Docker", icon: FaDocker, exp: "1年", level: 3, color: "text-blue-500", category: "TOOLS", description: "Home OSの実験用に複数のコンテナを立ち上げてます！", url: "https://www.docker.com/" },
  { name: "GitHub", icon: FaGithub, exp: "1年", level: 3, color: "text-slate-800", category: "TOOLS", description: "バージョン管理や、チーム開発で活用しています！", url: "https://github.com/" },
  { name: "Vercel", icon: SiVercel, exp: "1年", level: 3, color: "text-slate-900", category: "TOOLS", description: "GitHubのレポジトリをデプロイするのに使用しています！", url: "https://vercel.com/" },
  { name: "Cloudflare", icon: SiCloudflare, exp: "1年未満", level: 2, color: "text-orange-500", category: "TOOLS", description: "Workers / D1 / R2 で迷子・落とし物サイトを構築しています！", url: "https://www.cloudflare.com/" },
  { name: "Linux", icon: SiLinux, exp: "1年", level: 2, color: "text-slate-800", category: "TOOLS", description: "Home OSのサーバー(Ubuntu)などで常用しています！", url: "https://www.kernel.org/" },
  { name: "PostgreSQL", icon: SiPostgresql, exp: "1年未満", level: 2, color: "text-sky-700", category: "TOOLS", description: "バックエンド開発でデータベースとして使用しています！", url: "https://www.postgresql.org/" },

  // --- CREATIVE ---
  { name: "Blender", icon: SiBlender, exp: "4年", level: 3, color: "text-orange-500", category: "CREATIVE", description: "標準的なモデル作成のほか、バイト先で教えたりもしています。", url: "https://www.blender.org/" },
  { name: "GIMP", icon: SiGimp, exp: "3年", level: 2, color: "text-slate-700", category: "CREATIVE", description: "画像編集をするときに使っています！", url: "https://www.gimp.org/" },
];

/** マーキー上段: 書く技術 */
export const topRowSkills = skills.filter((s) => s.category === 'LANGUAGE' || s.category === 'FRAMEWORK');
/** マーキー下段: 使う技術 */
export const bottomRowSkills = skills.filter((s) => s.category === 'TOOLS' || s.category === 'CREATIVE');
