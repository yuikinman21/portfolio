'use client';

import Image from "next/image";
import dynamic from 'next/dynamic';
import { useState, useEffect, useRef, ViewTransition } from 'react';
import { usePathname, useRouter } from 'next/navigation';
// アニメーション用ライブラリ
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ReactNode } from 'react';
import ContributionGraph from '../ContributionGraph';
import AnimatedBentoCard from '../AnimatedBentoCard';
import Label from '../Label';
import AutoScrollText from '../AutoScrollText';
import NewsTicker from '../NewsTicker';
import TimelineDrum from '../TimelineDrum';
import ProjectsBox from './ProjectsBox';
import ExperienceFull from './ExperienceFull';
import TechFull from './TechFull';
import { ExpandLink } from './BoxControls';
import { parseSection, sectionPath, type Section } from './sections';
import { skills, topRowSkills, bottomRowSkills, focusAreas, type Skill } from '@/app/content/skills';
import { FaGithub, FaEnvelope } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import { SiZenn, SiQiita, SiNote } from 'react-icons/si';

// 3Dコンポーネントを動的インポート（SSR無効化）
const ModelViewer = dynamic(() => import('../ModelViewer'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center text-slate-300 bg-slate-900">
      <div className="animate-spin h-6 w-6 border-2 border-indigo-500 rounded-full border-t-transparent"></div>
    </div>
  )
});

// --- サイバー風テキストコンポーネント ---
const CYBER_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+";

function ScrambleText({ text, className }: { text: string; className?: string }) {
  const [displayText, setDisplayText] = useState(text);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const startScramble = () => {
    let iteration = 0;
    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setDisplayText((prev) =>
        text
          .split("")
          .map((char, index) => {
            if (index < iteration) {
              return text[index];
            }
            return CYBER_CHARS[Math.floor(Math.random() * CYBER_CHARS.length)];
          })
          .join("")
      );

      if (iteration >= text.length) {
        if (intervalRef.current) clearInterval(intervalRef.current);
      }

      iteration += 1 / 3;
    }, 30);
  };

  useEffect(() => {
    startScramble();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <span className={className} onMouseEnter={startScramble}>
      {displayText}
    </span>
  );
}

/**
 * トップの Bento（app/(home)/layout.tsx から表示する）。
 *
 * ボックスを押すとモーダルではなく、そのボックスがその場で広がり（PC では実務・開発経験と技術スタックは 2 列分、
 * プロジェクトは横幅いっぱい）、まわりのボックスを押しのける。
 * - 広げているボックスは URL で決まる（/experience、/skills、/projects、/projects/[slug]）。ページは分かれていても、
 *   このコンポーネントはレイアウトに置いてあるので作り直されず、並びだけが変わる。
 * - 押しのけたあとの並びは globals.css の .home-grid[data-open] で決める（PC・タブレット）。スマホは 1 列のまま、
 *   広がったボックスが下のボックスを押し下げる。
 * - 位置と大きさの変化は、各ボックスを包む <ViewTransition> がつなぐ。ページ遷移は React の Transition なので、
 *   ブラウザの View Transitions API で前後の見た目が補間される（未対応のブラウザでは即座に切り替わる）。
 */
export default function HomeView() {
  const pathname = usePathname();
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const { open, slug } = parseSection(pathname);

  // 広げたボックスを画面に入れ、見出しへフォーカスを移す。閉じたら、広げるときに押したリンクへ戻す。
  // 直接 URL を開いたときは、動きなしでそのボックスまでスクロールする。
  const mounted = useRef(false);
  const prevOpen = useRef<Section | null>(null);
  useEffect(() => {
    const first = !mounted.current;
    mounted.current = true;
    const before = prevOpen.current;
    prevOpen.current = open;
    if (open) {
      const box = document.getElementById(`box-${open}`);
      const heading = document.getElementById(`${open}-heading`);
      const reveal = () => {
        if (!box) return;
        const top = box.getBoundingClientRect().top;
        // 上端が画面の上 4 割に見えていれば、スクロールしない（読んでいる位置を動かさない）
        if (first || top < 0 || top > window.innerHeight * 0.4) {
          box.scrollIntoView({ block: 'start', behavior: first || reduceMotion ? 'auto' : 'smooth' });
        }
        heading?.focus({ preventScroll: true });
      };
      if (first) {
        reveal();
        return;
      }
      // 広がる動き（約 0.45 秒）が終わってから合わせる
      const timer = setTimeout(reveal, reduceMotion ? 0 : 480);
      return () => clearTimeout(timer);
    }
    if (before) document.getElementById(`open-${before}`)?.focus({ preventScroll: true });
  }, [open, slug, reduceMotion]);

  // ボックスの余白を押すと、そのボックスを広げる（別のボックスを広げていても、そのまま切り替わる）。
  // 中の部品（リンク・ボタン・ドラム・技術アイコンなど）を押したときは、その部品の操作だけにする。
  // 文字を選択しようとしてドラッグしたときも広げない。
  const expandOnClick = (section: Section) => (e: React.MouseEvent) => {
    if (open === section) return;
    const t = e.target;
    if (t instanceof Element && t.closest('a, button, input, select, textarea, label, [role="listbox"], [data-no-expand]')) return;
    if (window.getSelection()?.toString()) return;
    router.push(sectionPath(section), { scroll: false });
  };

  // Esc で閉じる（作品の詳細なら一覧へ戻る）
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      const t = e.target;
      if (t instanceof Element && t.closest('input, textarea, select, [contenteditable="true"]')) return;
      router.push(open === 'projects' && slug ? sectionPath('projects') : '/', { scroll: false });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, slug, router]);

  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [lastInteraction, setLastInteraction] = useState<number>(0);

  useEffect(() => {
    if (skills.length > 0 && !selectedSkill) {
      setSelectedSkill(skills[Math.floor(Math.random() * skills.length)]);
    }
  }, [selectedSkill]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (Date.now() - lastInteraction < 10000) return;
      
      // ★ 引数に明示的に型 (prev: Skill | null) をつけて any エラーを解消
      setSelectedSkill((prev: Skill | null) => {
        if (!prev) return skills[0];
        const currentIndex = skills.findIndex((s: Skill) => s.name === prev.name);
        const nextIndex = (currentIndex + 1) % skills.length;
        return skills[nextIndex];
      });
    }, 4000); 

    return () => clearInterval(interval);
  }, [lastInteraction]);

  const handleSkillClick = (skill: Skill) => {
    setSelectedSkill(skill);
    setLastInteraction(Date.now());
  };

  return (
    <div className="min-h-screen p-4 md:p-8 lg:p-12 max-w-[1400px] mx-auto space-y-10">
      {/* --- Header Area --- */}
      {/* 横並びは lg から。md(768-1023px) では左のテキスト(max-w-lg)と
          右のボタン列(313px)が収まらず、Contact が画面外へはみ出していた。 */}
      <header className="flex flex-col lg:flex-row justify-between items-end gap-6 py-4">
        <div className="space-y-3">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3"
          >
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <p className="font-mono text-slate-500 text-xs tracking-widest font-bold uppercase">
              Available for Research & Dev
            </p>
          </motion.div>
          
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tighter leading-[0.9]">
            <ScrambleText text="Yuikinman21" />
          </h1>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="text-slate-500 font-medium max-w-lg xl:max-w-none text-lg"
          >
            IoTに興味がある大学生<br/>
            {/* 文節単位で inline-block にし、単語の途中で改行されないようにする */}
            <span className="inline-block"><span className="text-indigo-600">ネットワーク</span>と<span className="text-purple-600">セキュリティ</span>を</span>
            <wbr /><span className="inline-block">研究しながら、</span>
            <wbr /><span className="inline-block">Web開発や</span>
            <wbr /><span className="inline-block">スマートホーム化に</span>
            <wbr /><span className="inline-block">挑戦中。</span>
          </motion.p>
        </div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-wrap items-center justify-end gap-2"
        >
          <SocialButton href="https://github.com/yuikinman21" label="GitHub" icon={<FaGithub />} hover="hover:text-[#181717] hover:border-[#181717]/40 hover:bg-[#181717]/5" />
          <SocialButton href="https://x.com/yuikinman21" label="X" icon={<FaXTwitter />} hover="hover:text-black hover:border-black/40 hover:bg-black/5" />
          <SocialButton href="https://zenn.dev/yuikinman21" label="Zenn" icon={<SiZenn />} hover="hover:text-[#3EA8FF] hover:border-[#3EA8FF]/50 hover:bg-[#3EA8FF]/10" />
          <SocialButton href="https://qiita.com/yuikinman21" label="Qiita" icon={<SiQiita />} hover="hover:text-[#55C500] hover:border-[#55C500]/50 hover:bg-[#55C500]/10" />
          <SocialButton href="https://note.com/yuikinman21" label="Note" icon={<SiNote />} hover="hover:text-[#41C9B4] hover:border-[#41C9B4]/50 hover:bg-[#41C9B4]/10" />
          <ContactButton user="yuikinman21" domain="gmail.com" label="Contact" />
        </motion.div>
      </header>

      {/* --- 最新の投稿（Zenn / Qiita / note）のテロップ --- */}
      <NewsTicker />

      {/* --- Bento Grid Layout ---
          overflow-anchor: none … ボックスの大きさが変わったときに、ブラウザがスクロール位置を自動で補正して画面が跳ねるのを防ぐ */}
      <main
        className="home-grid grid grid-cols-1 md:grid-cols-6 lg:grid-cols-4 gap-4 md:gap-6 auto-rows-[minmax(180px,auto)] [overflow-anchor:none]"
        data-open={open ?? undefined}
      >
        {/* 1. Profile Image Card */}
        <ViewTransition default="box">
        <AnimatedBentoCard delay={0.1} accent="indigo" className="area-prof min-h-[350px] flex flex-col items-center justify-center p-8 group relative overflow-hidden">
          
          <div
            className="relative z-10 w-56 h-56 md:w-64 md:h-64 shadow-2xl shadow-indigo-100 rounded-full overflow-hidden border-[6px] border-white transition-transform duration-500 group-hover:scale-105 group-hover:rotate-2 mx-auto"
          >
            <Image
              src="/サーキュラー8bit.jpg"
              alt="MAKINO YUIKI Profile Icon"
              fill
              className="object-cover"
              // style={{objectPosition: '45% 50%'}}
              priority
            />
          </div>
          <div className="mt-8 text-center space-y-1 relative z-10">
            <h2 className="text-3xl font-bold text-slate-800">MAKINO YUIKI</h2>
            <p className="text-slate-500 font-mono text-sm bg-slate-100 px-3 py-1 rounded-full inline-block">
              Osaka Metropolitan Univ. Student B4
            </p>
          </div>
        </AnimatedBentoCard>
        </ViewTransition>

        {/* 2. About Me */}
        <ViewTransition default="box">
        <AnimatedBentoCard delay={0.2} accent="indigo" className="area-about p-8 flex flex-col justify-center">
          <Label text="01. WHO AM I" color="indigo" />
          <h3 className="text-xl font-bold text-slate-800 leading-snug">
            様々なことに挑戦中の<span className="text-indigo-600">大学生</span>です！
          </h3>
          <p className="text-slate-600 leading-relaxed text-sm">
            フロントエンドからバックエンド、セキュリティからスマートホームに関する研究など幅広く挑戦中。<br/>
            新しい技術が大好きで、大阪関西万博にはボランティア活動のほか、来場者として合計30回会場に足を運びました。<br />
            将来的にはシステム開発に関する仕事に携わりたいと考えています。<br />
            現在は、本大学の情報戦略部学生スタッフおよび大学発ベンチャー企業のバックエンドエンジニアとして勤務しながら、幅広く学び続けています。
          </p>
        </AnimatedBentoCard>
        </ViewTransition>

        {/* 3. 3D Showcase (02. 3D WORKS) */}
        <ViewTransition default="box">
        <AnimatedBentoCard delay={0.3} accent="purple" className="area-d3 min-h-[420px] md:min-h-[300px] relative group bg-slate-900 overflow-hidden border-slate-800">
          <div className="absolute top-6 left-6 z-20 pointer-events-none">
            <Label text="02. 3D WORKS" color="purple" />
            <p className="text-slate-400 text-xs mt-1">Interactive 3D Demo with React Three Fiber</p>
          </div>
          
          <div className="absolute inset-0 z-10">
            <ModelViewer />
          </div>

          <div className="absolute bottom-6 right-6 z-20">
             {/* <span className="text-xs font-mono text-slate-500 bg-slate-800/50 px-2 py-1 rounded border border-slate-700">
               Drag to rotate
             </span> */}
          </div>
        </AnimatedBentoCard>
        </ViewTransition>

        {/* 4. Experience（実務・開発経験。押すと 2 列分に広がり、全件の詳細を読める）
            技術スタックを広げているとき（PC）は 2 列分の横長になり、ドラムと詳細が横に並んで背が低くなるので、最低の高さを外す */}
        <ViewTransition default="box">
          <AnimatedBentoCard
            id="box-experience"
            delay={0.4}
            accent="green"
            onClick={expandOnClick('experience')}
            className={`area-exp scroll-mt-6 p-6 flex flex-col group h-full ${open === 'experience' ? 'md:p-8' : `min-h-[400px] cursor-pointer ${open === 'skills' ? 'lg:min-h-0' : ''}`}`}
          >
            {open === 'experience' ? (
              <ExperienceFull />
            ) : (
              <>
                <div className="flex items-start justify-between gap-2">
                  <Label text="03. EXPERIENCE" color="green" />
                  <ExpandLink href={sectionPath('experience')} id="open-experience" label="実務・開発経験を広げる" />
                </div>
                <TimelineDrum />
              </>
            )}
          </AnimatedBentoCard>
        </ViewTransition>

        {/* 5. Tech Stack & Focus（押すと 2 列分に広がり、全技術を分類ごとに読める） */}
        <ViewTransition default="box">
        <AnimatedBentoCard
          id="box-skills"
          delay={0.5}
          accent="blue"
          onClick={expandOnClick('skills')}
          className={`area-tech scroll-mt-6 p-6 flex flex-col bg-white overflow-hidden h-full ${open === 'skills' ? 'md:p-8' : 'cursor-pointer'}`}
        >
          {open === 'skills' ? (
            <TechFull />
          ) : (
          <>
          <div className="flex items-start justify-between gap-2">
            <Label text="04. TECH STACK & FOCUS" color="blue" />
            <ExpandLink href={sectionPath('skills')} id="open-skills" label="技術スタックを広げる" />
          </div>

          {/* インライン詳細情報エリア
              技術スタック欄は PC では 4 列中の 1 列しかなく、画面幅ではなくボックス自身の幅で
              組み方を切り替える（コンテナクエリ）。詳細パネルが 16rem(256px) 以上なら
              アイコンを左に置く横並び、未満ならアイコンと名前を 1 行にまとめた縦並びにする。
              縦並びで 1 行に収まらない名前と説明文は AutoScrollText で自動的に横へ流す。 */}
          <div className="@container mt-5 h-[140px] relative shrink-0" data-no-expand>
            {/* 消えるのを待たずに重ねて切り替える（mode="wait" にしない）。待つ設定だと、アイコンを続けて押したとき
                途中の技術が残って、押した技術と詳細が食い違うことがある。詳細は絶対配置なので重なっても位置はずれない。 */}
            <AnimatePresence>
              {selectedSkill && (
                <motion.div
                  key={selectedSkill.name}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.3 }}
                  onClick={() => {
                    if (selectedSkill.url) window.open(selectedSkill.url, '_blank', 'noopener,noreferrer');
                  }}
                  className={`absolute inset-0 p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100/50 border border-slate-200 shadow-sm transition-[box-shadow,border-color] group/link
                    grid grid-cols-[auto_minmax(0,1fr)] content-start gap-x-2.5 gap-y-2 [grid-template-areas:'icon_name'_'desc_desc'_'meta_meta']
                    @min-[16rem]:content-stretch @min-[16rem]:grid-rows-[auto_1fr_auto] @min-[16rem]:gap-x-4 @min-[16rem]:gap-y-1.5 @min-[16rem]:[grid-template-areas:'icon_name'_'icon_desc'_'icon_meta']
                    ${selectedSkill.url ? 'cursor-pointer hover:shadow-md hover:border-blue-300' : ''}`}
                >
                  {/* アイコン（横並びでは左列を縦に占有する） */}
                  <div className={`[grid-area:icon] self-start bg-white shadow-sm border border-slate-100 flex items-center justify-center shrink-0
                    w-9 h-9 rounded-lg @min-[16rem]:w-14 @min-[16rem]:h-14 @min-[16rem]:rounded-xl`}>
                    {/* 名前は隣に出ているので、ロゴは装飾として読み上げない */}
                    <Image src={selectedSkill.logo} alt="" width={36} height={36} unoptimized className="w-5 h-5 @min-[16rem]:w-9 @min-[16rem]:h-9" />
                  </div>

                  {/* 名前・カテゴリ・経験年数（経験年数は横並びのときだけここに出す） */}
                  <div className="[grid-area:name] flex justify-between items-start gap-2 min-w-0">
                    <div className="flex flex-col gap-1 min-w-0 flex-1">
                      <h3 className={`font-bold text-slate-800 text-sm min-w-0 ${selectedSkill.url ? 'group-hover/link:text-blue-600 transition-colors' : ''}`}>
                        <AutoScrollText text={selectedSkill.name} />
                      </h3>
                      <span className="w-max text-[8px] font-bold text-slate-500 bg-slate-200/50 px-1.5 py-0.5 rounded border border-slate-200">
                        {selectedSkill.category}
                      </span>
                    </div>
                    <span className="hidden @min-[16rem]:inline-block text-[9px] font-bold text-blue-600 font-mono bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100 shrink-0 whitespace-nowrap">
                      経験: {selectedSkill.exp}
                    </span>
                  </div>

                  {/* 説明文: 縦並びでは 1 行で横に流し、横並びでは 2 行まで折り返す */}
                  <AutoScrollText
                    text={selectedSkill.description}
                    className="[grid-area:desc] text-[10px] text-slate-500 leading-snug @min-[16rem]:hidden"
                  />
                  <p className="[grid-area:desc] hidden @min-[16rem]:line-clamp-2 text-[10px] text-slate-500 leading-snug">
                    {selectedSkill.description}
                  </p>

                  {/* レベル（縦並びでは経験年数もこの行の右端に出す） */}
                  <div className="[grid-area:meta] flex items-center gap-2 self-end min-w-0">
                    <span className="text-[9px] text-slate-400 font-bold w-6 shrink-0">Lv.{selectedSkill.level}</span>
                    <div className="flex-1 min-w-0 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(selectedSkill.level / 5) * 100}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="bg-gradient-to-r from-blue-400 to-indigo-500 h-full rounded-full"
                      ></motion.div>
                    </div>
                    <span className="@min-[16rem]:hidden text-[9px] font-bold text-blue-600 font-mono shrink-0 whitespace-nowrap">
                      {selectedSkill.exp}
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 無限スクロール領域
              ロゴは loading="eager" で最初から読み込む。既定の遅延読み込みだと、カードの外に
              はみ出して隠れているロゴはマーキーで流れてくるまで読み込まれず、空白のまま現れる。
              19 個で合計約 240KB なので、先に読んでおいても負担は小さい。 */}
          <div className="mt-2 flex-1 flex flex-col justify-center gap-2 group-hover-pause mask-horizontal-fade min-h-0 py-2" data-no-expand>
            {/* 上段：LANGUAGE & FRAMEWORKS */}
            <div className="w-full">
              <div className="animate-scroll-left flex gap-4 px-2">
                {[...topRowSkills, ...topRowSkills, ...topRowSkills, ...topRowSkills].map((skill, idx) => (
                  <div
                    key={`lang-${idx}`}
                    onClick={() => handleSkillClick(skill)}
                    className="w-12 h-12 flex items-center justify-center rounded-xl bg-white border border-slate-100 shadow-sm hover:border-blue-200 hover:shadow-md transition-all duration-300 shrink-0 cursor-pointer group/icon"
                  >
                    <Image src={skill.logo} alt={skill.name} width={24} height={24} unoptimized loading="eager" className="w-6 h-6 transition-transform duration-300 group-hover/icon:scale-125" />
                  </div>
                ))}
              </div>
            </div>

            {/* 下段：TOOLS & CREATIVE */}
            <div className="w-full">
              <div className="animate-scroll-right flex gap-4 px-2">
                {[...bottomRowSkills, ...bottomRowSkills, ...bottomRowSkills, ...bottomRowSkills].map((skill, idx) => (
                  <div
                    key={`tool-${idx}`}
                    onClick={() => handleSkillClick(skill)}
                    className="w-12 h-12 flex items-center justify-center rounded-xl bg-white border border-slate-100 shadow-sm hover:border-blue-200 hover:shadow-md transition-all duration-300 shrink-0 cursor-pointer group/icon"
                  >
                    <Image src={skill.logo} alt={skill.name} width={24} height={24} unoptimized loading="eager" className="w-6 h-6 transition-transform duration-300 group-hover/icon:scale-125" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ★ デザインを一新した FOCUS領域（システムインジケーター風） */}
          <div className="mt-4 pt-4 border-t border-slate-100 shrink-0">
            <div className="flex items-center gap-2 mb-3">
              <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider font-bold">Current Focus</p>
              <div className="flex-1 h-px bg-slate-100"></div>
            </div>
            <div className="flex flex-wrap gap-2">
              {focusAreas.map((f) => (
                <div
                  key={f.label}
                  className={`flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-200 rounded-md text-[10px] font-bold text-slate-600 hover:shadow-sm transition-all cursor-default ${f.hover}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full shadow-sm ${f.dot} ${f.pulse ? 'animate-pulse' : ''}`}></span> {f.label}
                </div>
              ))}
            </div>
          </div>
          </>
          )}
        </AnimatedBentoCard>
        </ViewTransition>

        {/* 5. Projects（作品をまとめた 1 つのボックス。押すとその場で広がる） */}
        <ViewTransition default="box">
          <AnimatedBentoCard
            id="box-projects"
            delay={0.6}
            accent="purple"
            onClick={expandOnClick('projects')}
            className={`area-proj scroll-mt-6 p-6 md:p-8 flex flex-col ${open === 'projects' ? '' : 'cursor-pointer'}`}
          >
            <ProjectsBox open={open === 'projects'} slug={slug} />
          </AnimatedBentoCard>
        </ViewTransition>

        {/* 6. GitHub Link */}
        <ViewTransition default="box">
        <AnimatedBentoCard delay={0.9} accent="orange" href="https://github.com/yuikinman21" target="_blank" rel="noopener noreferrer" className="area-repo p-6 md:p-8 flex items-center group transition-colors cursor-pointer">

          <div className="flex flex-col xl:flex-row xl:items-center gap-5 xl:gap-8 w-full h-full">
            {/* 左側：テキスト情報 */}
            <div className="relative z-10 xl:flex-shrink-0 xl:basis-[248px]">
              <Label text="06. REPOSITORY" color="orange" />
              <h3 className="text-2xl md:text-3xl font-bold text-slate-800 mt-2 group-hover:text-orange-600 transition-colors">
                @yuikinman21
              </h3>
              <p className="text-slate-500 text-sm mt-2 max-w-md leading-relaxed">
                ソースコードや開発ログはこちらから
              </p>
            </div>

            {/* 中央：GitHub Contributions グラフ（幅に応じて表示する週数が変わる） */}
            <div className="relative z-10 flex-1 min-w-0 opacity-70 group-hover:opacity-100 transition-opacity duration-500">
              <ContributionGraph username="yuikinman21" />
            </div>

            {/* 右側：アイコンとCTAボタン（xl未満では横並びのフッター） */}
            <div className="relative z-10 flex w-full flex-row items-center justify-center gap-3 border-t border-slate-200/80 pt-4 xl:w-auto xl:flex-shrink-0 xl:flex-col xl:justify-start xl:gap-2 xl:border-0 xl:pt-0">
              <div className="w-11 h-11 xl:w-16 xl:h-16 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 group-hover:text-orange-600 group-hover:border-indigo-200 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300 shadow-sm">
                <svg className="w-6 h-6 xl:w-8 xl:h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
              </div>
              <span className="text-xs font-bold text-slate-400 group-hover:text-orange-500 transition-colors">View Profile</span>
            </div>
          </div>
        </AnimatedBentoCard>
        </ViewTransition>
      </main>

      <footer className="py-12 text-center">
        <p className="text-slate-400 text-xs font-mono">
          &copy; {new Date().getFullYear()} MAKINO YUIKI. All rights reserved. <br/>
          Built with Next.js, Tailwind CSS & React Three Fiber. <br/>
          {/* 技術スタックのロゴ（public/icons/）は devicon の SVG を使っている */}
          Tech icons by{' '}
          <a href="https://github.com/devicons/devicon" target="_blank" rel="noopener noreferrer" className="underline decoration-slate-300 underline-offset-2 hover:text-slate-600 transition-colors">devicon</a>
          {' '}(<a href="/icons/LICENSE.txt" target="_blank" rel="noopener noreferrer" className="underline decoration-slate-300 underline-offset-2 hover:text-slate-600 transition-colors">MIT License</a>)
        </p>
      </footer>
    </div>
  );
}

// --- Helper Components ---


/**
 * SNS へのリンク。ホバーすると、文字・枠・背景が遷移先のテーマカラーになる。
 * hover には Tailwind が拾えるよう、クラス名をそのまま渡す（GitHub #181717 / X 黒 / Zenn #3EA8FF / Qiita #55C500 / note #41C9B4）。
 */
function SocialButton({ href, label, icon, hover }: { href: string; label: string; icon: ReactNode; hover: string }) {
  return (
    <a 
      href={href} 
      target="_blank" 
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className={`w-10 h-10 flex items-center justify-center rounded-full bg-white border border-slate-200 text-slate-600 text-lg transition-all shadow-sm hover:shadow active:scale-95 ${hover}`}
    >
      {icon}
    </a>
  );
}

//メールアドレススパム対策のため、ユーザ名とドメインを分割して渡すコンポーネント
function ContactButton({ user, domain, label }: { user: string; domain: string; label: string }) {
  return (
    <button 
      onClick={() => { window.location.href = `mailto:${user}@${domain}`; }}
      className="ml-1 h-10 px-5 flex items-center gap-2 rounded-full bg-slate-900 text-white text-sm font-bold hover:bg-indigo-600 transition-all shadow-sm hover:shadow active:scale-95"
    >
      <FaEnvelope />
      {label}
    </button>
  );
}
