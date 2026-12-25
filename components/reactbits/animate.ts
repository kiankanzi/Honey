import type { MotionValue, ValueAnimationTransition } from "motion/react";

type Animate = (value: MotionValue<number>, to: number, options: ValueAnimationTransition<number>) => { then: (done: () => void) => unknown };
let run: Animate | undefined;

/** Filled in by components/store/moves.ts, so the pages don't have to wait for the part that moves things. */
export const setAnimate = (fn: Animate) => {
  run = fn;
};

/** Moves a value, or simply sets it while the part that moves things is still on its way. */
export const animate: Animate = (value, to, options) => {
  if (run) return run(value, to, options);
  value.jump(to);
  return { then: (done) => done() };
};
