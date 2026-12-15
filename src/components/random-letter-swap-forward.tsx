"use client";

import debounce from "lodash/debounce";
import { motion, useAnimate, useReducedMotion, type AnimationOptions } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "./random-letter-swap-forward.module.css";

const DEFAULT_TRANSITION: AnimationOptions = { type: "spring", duration: 0.8 };

interface RandomLetterSwapForwardProps {
  label: string;
  reverse?: boolean;
  transition?: AnimationOptions;
  staggerDuration?: number;
  className?: string;
}

// The first “Right here!” example from Fancy Random Letter Swap.
export default function RandomLetterSwapForward({
  label,
  reverse = true,
  transition = DEFAULT_TRANSITION,
  staggerDuration = 0.02,
  className,
}: RandomLetterSwapForwardProps) {
  const [scope, animate] = useAnimate<HTMLSpanElement>();
  const reducedMotion = useReducedMotion();
  const busyRef = useRef(false);
  const generationRef = useRef(0);
  const controlsRef = useRef<ReturnType<typeof animate>[]>([]);
  const [animating, setAnimating] = useState(false);
  const letters = Array.from(label);

  const start = useCallback(() => {
    if (busyRef.current || reducedMotion || !scope.current || !label) return;
    busyRef.current = true;
    const generation = ++generationRef.current;
    setAnimating(true);

    const indices = Array.from({ length: Array.from(label).length }, (_, index) => index);
    for (let index = indices.length - 1; index > 0; index -= 1) {
      const other = Math.floor(Math.random() * (index + 1));
      [indices[index], indices[other]] = [indices[other], indices[index]];
    }

    const animations = indices.map((letterIndex, order) => {
      const primarySelector = `[data-swap-primary="${letterIndex}"]`;
      const secondarySelector = `[data-swap-secondary="${letterIndex}"]`;
      const options = { ...transition, delay: order * staggerDuration };
      const primary = animate(primarySelector, { y: reverse ? "100%" : "-100%" }, options);
      const secondary = animate(secondarySelector, { top: "0%" }, options);
      controlsRef.current.push(primary, secondary);

      return Promise.all([primary, secondary]).then(() => {
        if (generationRef.current !== generation || !scope.current) return;
        return Promise.all([
          animate(primarySelector, { y: 0 }, { duration: 0 }),
          animate(secondarySelector, { top: reverse ? "-100%" : "100%" }, { duration: 0 }),
        ]);
      });
    });

    void Promise.all(animations).finally(() => {
      if (generationRef.current !== generation || !scope.current) return;
      controlsRef.current = [];
      busyRef.current = false;
      setAnimating(false);
    });
  }, [animate, label, reducedMotion, reverse, scope, staggerDuration, transition]);

  const hoverStart = useMemo(() => debounce(start, 100, { leading: true, trailing: true }), [start]);

  useEffect(() => {
    const text = scope.current;
    if (!text) return;
    // Listen on the enclosing control so its padding also triggers the effect.
    const control = text.closest<HTMLElement>("button, a") ?? text;
    const onPointerEnter = (event: PointerEvent) => {
      if (event.pointerType !== "touch") hoverStart();
    };
    const onFocus = () => {
      if (control.matches(":focus-visible")) hoverStart();
    };
    control.addEventListener("pointerenter", onPointerEnter);
    control.addEventListener("focusin", onFocus);

    return () => {
      control.removeEventListener("pointerenter", onPointerEnter);
      control.removeEventListener("focusin", onFocus);
      hoverStart.cancel();
      generationRef.current += 1;
      controlsRef.current.forEach((animation) => animation.stop());
      controlsRef.current = [];
      busyRef.current = false;
    };
  }, [hoverStart, scope]);

  useEffect(() => {
    if (!reducedMotion || !scope.current) return;
    animate("[data-swap-primary]", { y: 0 }, { duration: 0 });
    animate("[data-swap-secondary]", { top: reverse ? "-100%" : "100%" }, { duration: 0 });
    setAnimating(false);
  }, [animate, reducedMotion, reverse, scope]);

  return (
    <span ref={scope} className={[styles.text, className].filter(Boolean).join(" ")} data-letter-swap={label} data-swapping={animating ? "true" : "false"}>
      <span className={styles.screenReaderOnly}>{label}</span>
      {letters.map((letter, index) => (
        <span key={index} className={styles.letter} aria-hidden="true">
          <motion.span className={styles.primary} data-swap-primary={index} style={{ top: 0 }}>{letter}</motion.span>
          <motion.span className={styles.secondary} data-swap-secondary={index} style={{ top: reverse ? "-100%" : "100%" }}>{letter}</motion.span>
        </span>
      ))}
    </span>
  );
}
