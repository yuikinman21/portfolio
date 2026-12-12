'use client';

import { motion, useMotionTemplate, useMotionValue } from 'framer-motion';
import { MouseEvent } from 'react';
import { accentRgb, type CardAccent } from '@/app/content/accents';

/** スポットライト付きの Bento カード。作品カード以外からも使うため独立させている。 */
/**
 * `reveal` を渡すと、スクロール連動（whileInView）ではなくマウント時に
 * ばねで立ち上がる。「もっと見る」で後から現れるカードはこちらを使う。
 */
/**
 * `accent` はホバー時の光と枠線の色。カード左上のラベルと同じ色を渡す。
 * 色は CSS 変数 --card-accent で配るため、::after（globals.css）からも同じ色を参照できる。
 */
export default function AnimatedBentoCard({ children, className, delay = 0, href, reveal = false, accent = 'indigo', style, ...props }: any) {
  const Component = href ? motion.a : motion.div;
  
  // マウス座標の管理
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }: MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <Component
      initial={reveal ? { opacity: 0, y: 32, scale: 0.94 } : { opacity: 0, y: 20 }}
      {...(reveal
        ? { animate: { opacity: 1, y: 0, scale: 1 } }
        : { whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-50px" } })}
      transition={reveal
        ? { type: "spring", stiffness: 300, damping: 30, mass: 0.9, delay }
        : { duration: 0.5, delay: delay, ease: "easeOut" }}
      className={`bento-card group relative overflow-hidden ${className}`}
      href={href}
      onMouseMove={handleMouseMove}
      style={{ '--card-accent': accentRgb[accent as CardAccent], ...style }}
      {...props}
    >
      {/* スポットライトエフェクト (背景) */}
      <motion.div
        className="pointer-events-none absolute -inset-px opacity-0 group-hover:opacity-100 transition duration-300"
        style={{
          background: useMotionTemplate`
            radial-gradient(
              650px circle at ${mouseX}px ${mouseY}px,
              rgba(var(--card-accent), 0.1),
              transparent 80%
            )
          `,
        }}
      />
      {/* コンテンツ（w-fullがないと横並びカードの中身が縮んでしまう） */}
      <div className="relative h-full w-full">
        {children}
      </div>
      
      {/* ボーダーを光らせるエフェクト */}
      <motion.div
         className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition duration-300"
         style={{
           border: "1px solid rgba(var(--card-accent), 0.3)",
           maskImage: useMotionTemplate`
             radial-gradient(
               300px circle at ${mouseX}px ${mouseY}px,
               black,
               transparent
             )
           `,
           WebkitMaskImage: useMotionTemplate`
             radial-gradient(
               300px circle at ${mouseX}px ${mouseY}px,
               black,
               transparent
             )
           `,
         }}
      />
    </Component>
  );
}
