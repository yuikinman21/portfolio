import Image from 'next/image';
import { skills, skillCategories, focusAreas, type Skill } from '@/app/content/skills';
import Label from '../Label';
import { CloseLink } from './BoxControls';

/**
 * 技術スタックのボックスを広げたときの中身（/skills）。
 * 閉じているときはマーキーで流れていて 1 つずつしか詳しく読めないので、
 * ここでは分類ごとに全技術の経験年数・レベル・ひとことを一度に読めるようにする。
 * 広がる幅は画面によって違うので、並びはボックス自身の幅（コンテナクエリ）で決める。
 */
export default function TechFull() {
  return (
    <div className="@container">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Label text="04. TECH STACK & FOCUS" color="blue" />
          <h2 id="skills-heading" tabIndex={-1} className="text-2xl font-bold text-slate-800 outline-none">
            技術スタック
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            使っている技術を分類ごとに並べています。名前を押すと公式サイトが開きます。
          </p>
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

      <div className="mt-6 space-y-6">
        {skillCategories.map((c) => {
          const list = skills.filter((s) => s.category === c.id);
          return (
            <section key={c.id} aria-labelledby={`skills-${c.id}`}>
              <div className="mb-3 flex items-center gap-2">
                <h3 id={`skills-${c.id}`} className="font-mono text-[11px] font-bold uppercase tracking-widest text-blue-600">
                  {c.label}
                </h3>
                <span className="text-[10px] text-slate-400">
                  {c.note}・{list.length}
                </span>
                <span className="h-px flex-1 bg-slate-100" aria-hidden />
              </div>
              <ul className="grid grid-cols-1 gap-3 @min-[30rem]:grid-cols-2 @min-[60rem]:grid-cols-3">
                {list.map((s) => (
                  <SkillCard key={s.name} skill={s} />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function SkillCard({ skill }: { skill: Skill }) {
  const name = <span className="font-bold text-slate-800">{skill.name}</span>;
  return (
    <li className="flex gap-3 rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-50 to-white p-3.5">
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
    </li>
  );
}
