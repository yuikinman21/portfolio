'use client';

import { useLayoutEffect, useRef, useState } from 'react';

/** 流れる速さ(px/秒)。読める速さを優先して遅めにしている。 */
const SPEED_PX_PER_SEC = 28;
/** 端に着いたときに止まる時間(ms)。往復で 2 回止まる。 */
const PAUSE_MS = 1400;

/**
 * 1 行に収まらないときだけ、はみ出した分を自動で横に往復させるテキスト。
 * 収まっているときは普通の 1 行として描画し、何も動かさない。
 *
 * - 幅は ResizeObserver で追う。カードの幅が変わったときや、フォントの読み込みで
 *   文字幅が変わったときも、往復する距離を測り直す。
 * - 停止時間を距離によらず一定にしたいので、CSS の keyframes ではなく
 *   Web Animations API で区間ごとの割合を計算して指定している
 *   （keyframes の区間の境目には CSS 変数を使えない）。
 * - 動きを減らす設定（prefers-reduced-motion）では流さず、末尾を「…」で省略する。
 */
export default function AutoScrollText({ text, className = '' }: { text: string; className?: string }) {
  const boxRef = useRef<HTMLSpanElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);
  const [distance, setDistance] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);

  // はみ出し量の計測
  useLayoutEffect(() => {
    const box = boxRef.current;
    const inner = innerRef.current;
    if (!box || !inner) return;
    const measure = () => setDistance(Math.max(0, Math.ceil(inner.scrollWidth - box.clientWidth)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    ro.observe(inner);
    return () => ro.disconnect();
  }, [text]);

  // 動きを減らす設定の追従
  useLayoutEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduceMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const scrolling = distance > 0 && !reduceMotion;

  // 往復アニメーション
  useLayoutEffect(() => {
    const inner = innerRef.current;
    if (!inner || !scrolling) return;
    const moveMs = (distance / SPEED_PX_PER_SEC) * 1000;
    const total = (moveMs + PAUSE_MS) * 2;
    const p = PAUSE_MS / total;
    const start = 'translateX(0)';
    const end = `translateX(-${distance}px)`;
    const animation = inner.animate(
      [
        { transform: start, offset: 0 },
        { transform: start, offset: p, easing: 'ease-in-out' },  // 先頭で止まる
        { transform: end, offset: 0.5 },
        { transform: end, offset: 0.5 + p, easing: 'ease-in-out' }, // 末尾で止まる
        { transform: start, offset: 1 },
      ],
      { duration: total, iterations: Infinity },
    );
    return () => animation.cancel();
  }, [distance, scrolling]);

  return (
    <span
      ref={boxRef}
      className={`block overflow-hidden whitespace-nowrap ${className}`}
      // 流れている途中でも、マウスを乗せれば全文を読めるようにする
      title={distance > 0 ? text : undefined}
    >
      {/* 幅を測るため常に inline-block にする（inline だと scrollWidth が取れない）。
          省略表示のときは自分自身を親の幅に収め、自分の中で「…」を出す。 */}
      <span
        ref={innerRef}
        className={`inline-block align-top ${reduceMotion ? 'max-w-full overflow-hidden text-ellipsis' : ''}`}
      >
        {text}
      </span>
    </span>
  );
}
