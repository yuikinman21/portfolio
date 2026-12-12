'use client';

import Image from 'next/image';
import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { skills, skillCategories, focusAreas, type Skill, type SkillCategory } from '@/app/content/skills';
import Label from '../Label';
import { CloseLink } from './BoxControls';
import SectionTabs, { type SectionTab } from './SectionTabs';

type Filter = 'all' | SkillCategory;

/** 「すべて」で、スクロールせずに見せる分類の数（Language と Framework） */
const VISIBLE_SECTIONS = 2;
/** 次の分類を覗かせる高さ（px）。下端のぼかし（2.5rem）と揃える */
const PEEK = 40;
/** 一覧の高さの上限（画面の高さに対する割合） */
const MAX_VIEWPORT = 0.6;

/**
 * 技術スタックのボックスを広げたときの中身（/skills）。
 * 閉じているときはマーキーで流れていて 1 つずつしか詳しく読めないので、
 * ここでは全技術の経験年数・レベル・ひとことを一度に読めるようにする。
 *
 * - 「すべて / Language / Framework / Tools / Creative」を、実務・開発経験と同じ文字だけのタブで切り替える。
 *   切り替えるとカードが順に現れる。
 * - 一覧の高さは固定（「すべて」で先頭 2 分類ぶん）にして、それ以降はボックスの中でスクロールする。
 * - 並びはボックス自身の幅（コンテナクエリ）で決める。
 */
export default function TechFull() {
  const reduceMotion = useReducedMotion();
  const [filter, setFilter] = useState<Filter>('all');
  const sections = skillCategories
    .filter((c) => filter === 'all' || c.id === filter)
    .map((c) => ({ ...c, list: skills.filter((s) => s.category === c.id) }));

  // 一覧の高さは固定にして、タブを切り替えてもボックスの大きさが変わらないようにする。
  // 高さは「すべて」の先頭 2 分類ぶん（＋次の分類の頭を少し覗かせる分）。
  // 「すべて」を表示しているときに 3 つ目の分類の上端を測って決め、ほかのタブではその高さを使い回す。
  const panelRef = useRef<HTMLDivElement>(null);
  const [panelHeight, setPanelHeight] = useState<number | null>(null);
  const [scrollable, setScrollable] = useState(false);
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const fit = () => {
      if (filter === 'all') {
        const next = panel.children[VISIBLE_SECTIONS] as HTMLElement | undefined;
        // 画面より高い一覧はページのスクロールと取り合って扱いにくいので、画面の 6 割までに抑える
        if (next) setPanelHeight(Math.min(next.offsetTop + PEEK, Math.round(window.innerHeight * MAX_VIEWPORT)));
      }
      setScrollable(panel.scrollHeight > panel.clientHeight + 1);
    };
    fit();
    panel.scrollTop = 0;
    const ro = new ResizeObserver(fit);
    ro.observe(panel);
    return () => ro.disconnect();
  }, [filter]);

  // PC（lg）では、広げたボックスは 3D の横と、寄ってきた隣のボックスの上の 2 行にまたがる。
  // そこで一覧は固定の高さにせず、残りの高さいっぱいに伸び縮みさせる（flex-1）。
  // contain-size で一覧の中身を行の高さの計算に入れないので、行は 3D と隣のボックスの高さで決まり、下に空きが出ない。
  // それ以外の幅では、測った固定の高さ（--panel-h）を使う。

  const tabs: SectionTab<Filter>[] = [
    { id: 'all', label: 'すべて', count: skills.length },
    ...skillCategories.map((c) => ({ id: c.id, label: c.label, count: skills.filter((s) => s.category === c.id).length })),
  ];

  // カードの現れる順番（分類をまたいで通し番号にする）。先頭の数枚だけずらし、あとはまとめて出す
  let order = 0;

  return (
    <div className="@container flex h-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Label text="04. TECH STACK & FOCUS" color="blue" />
          {/* 見た目の見出しはラベルに任せ、読み上げ用の見出しだけ置く（広げたときのフォーカスの移り先も兼ねる） */}
          <h2 id="skills-heading" tabIndex={-1} className="sr-only">
            技術スタック
          </h2>
        </div>
        <CloseLink />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <p className="mr-1 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">Current Focus</p>
        {focusAreas.map((f) => (
          <span
            key={f.label}
            className={`flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-bold text-slate-600 transition-all hover:shadow-sm ${f.hover}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full shadow-sm ${f.dot} ${f.pulse ? 'animate-pulse' : ''}`} />
            {f.label}
          </span>
        ))}
      </div>

      <div className="mt-6">
        <SectionTabs id="skills" label="技術スタックの分類" tabs={tabs} value={filter} onChange={setFilter} accent="blue" />
      </div>

      {/* key: 切り替えるたびに作り直し、カードを順に出し直す。relative: 各分類の offsetTop をここから測るため */}
      <div
        key={filter}
        ref={panelRef}
        id="skills-panel"
        role="tabpanel"
        aria-labelledby={`skills-tab-${filter}`}
        tabIndex={0}
        style={panelHeight ? ({ '--panel-h': `${panelHeight}px` } as React.CSSProperties) : undefined}
        className={`relative mt-4 h-(--panel-h) space-y-6 overflow-y-auto lg:h-auto lg:min-h-80 lg:flex-1 lg:contain-size overscroll-y-contain outline-none ${scrollable ? 'pb-10 [mask-image:linear-gradient(to_bottom,black_calc(100%-2.5rem),transparent)]' : ''}`}
      >
        {sections.map((c) => (
          <section key={c.id} aria-labelledby={filter === 'all' ? `skills-${c.id}` : undefined}>
            {/* 分類の見出しは「すべて」のときだけ（ほかのタブではタブ自体が見出しになる） */}
            {filter === 'all' && (
              <div className="mb-3 flex items-center gap-2">
                <h3 id={`skills-${c.id}`} className="font-mono text-[11px] font-bold uppercase tracking-widest text-blue-600">
                  {c.label}
                </h3>
                <span className="text-[10px] text-slate-400">
                  {c.note}・{c.list.length}
                </span>
                <span className="h-px flex-1 bg-slate-100" aria-hidden />
              </div>
            )}
            <ul className="grid grid-cols-1 gap-3 @min-[30rem]:grid-cols-2 @min-[60rem]:grid-cols-3">
              {c.list.map((s) => {
                const i = order++;
                return (
                  <motion.li
                    key={s.name}
                    initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: 'easeOut', delay: Math.min(i, 6) * 0.04 }}
                  >
                    <SkillCard skill={s} />
                  </motion.li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function SkillCard({ skill }: { skill: Skill }) {
  const name = <span className="font-bold text-slate-800">{skill.name}</span>;
  return (
    <div className="flex h-full gap-3 rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-50 to-white p-3.5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-100 bg-white shadow-sm">
        <Image src={skill.logo} alt="" width={28} height={28} unoptimized className="h-7 w-7" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h4 className="min-w-0 text-sm leading-tight">
            {skill.url ? (
              <a
                href={skill.url}
                target="_blank"
                rel="noopener noreferrer"
                className="relative z-10 underline-offset-2 transition-colors hover:text-blue-600 hover:underline [&>span]:hover:text-blue-600"
              >
                {name}
              </a>
            ) : (
              name
            )}
          </h4>
          <span className="shrink-0 whitespace-nowrap rounded border border-blue-100 bg-blue-50 px-1.5 py-0.5 font-mono text-[9px] font-bold text-blue-600">
            経験: {skill.exp}
          </span>
        </div>
        <p className="mt-1 text-[11px] leading-snug text-slate-500">{skill.description}</p>
        <div className="mt-2 flex items-center gap-2">
          <span className="w-7 shrink-0 text-[9px] font-bold text-slate-400">Lv.{skill.level}</span>
          <div
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200"
            role="meter"
            aria-label={`${skill.name} のレベル`}
            aria-valuemin={0}
            aria-valuemax={5}
            aria-valuenow={skill.level}
          >
            <div className="h-full rounded-full bg-gradient-to-r from-blue-400 to-indigo-500" style={{ width: `${(skill.level / 5) * 100}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
