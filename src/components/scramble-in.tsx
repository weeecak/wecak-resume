"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ElementType,
  type HTMLAttributes,
} from "react";
import styles from "./scramble-in.module.css";

// Adapted from https://fancycomponents.dev/docs/components/text/scramble-in.md
interface ScrambleInProps extends HTMLAttributes<HTMLElement> {
  text: string;
  as?: ElementType;
  scrambleSpeed?: number;
  scrambledLetterCount?: number;
  characters?: string;
  scrambledClassName?: string;
  autoStart?: boolean;
  onStart?: () => void;
  onComplete?: () => void;
}

export interface ScrambleInHandle {
  start: () => void;
  reset: () => void;
}

const ScrambleIn = forwardRef<ScrambleInHandle, ScrambleInProps>(function ScrambleIn(
  {
    text,
    as = "span",
    scrambleSpeed = 25,
    scrambledLetterCount = 3,
    characters = "abcdefghijklmnopqrstuvwxyz!@#$%^&*()_+",
    className,
    scrambledClassName,
    autoStart = true,
    onStart,
    onComplete,
    ...props
  },
  ref,
) {
  const containerRef = useRef<HTMLElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [frame, setFrame] = useState<{ revealed: string; scrambled: string } | null>(null);

  const stop = useCallback(() => {
    if (timerRef.current !== null) clearInterval(timerRef.current);
    timerRef.current = null;
  }, []);

  const reset = useCallback(() => {
    stop();
    setFrame(null);
  }, [stop]);

  const start = useCallback(() => {
    stop();
    onStart?.();
    if (!text || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFrame(null);
      onComplete?.();
      return;
    }

    let visibleCount = 0;
    const alphabet = Array.from(characters || "abcdefghijklmnopqrstuvwxyz");
    const letters = Array.from(text);
    const getFrame = () => ({
      revealed: letters.slice(0, visibleCount).join(""),
      scrambled: letters
        .slice(visibleCount, visibleCount + Math.max(0, Math.floor(scrambledLetterCount)))
        .map((letter) => /\s/.test(letter) ? letter : alphabet[Math.floor(Math.random() * alphabet.length)])
        .join(""),
    });

    setFrame(getFrame());
    timerRef.current = setInterval(() => {
      visibleCount += 1;
      if (visibleCount >= letters.length) {
        stop();
        setFrame(null);
        onComplete?.();
      } else {
        setFrame(getFrame());
      }
    }, Math.max(1, scrambleSpeed));
  }, [text, scrambleSpeed, scrambledLetterCount, characters, onStart, onComplete, stop]);

  useImperativeHandle(ref, () => ({ start, reset }), [start, reset]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => { if (media.matches) reset(); };
    media.addEventListener("change", onMotionChange);

    const container = containerRef.current;
    let observer: IntersectionObserver | undefined;
    if (autoStart && container && !media.matches) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer?.disconnect();
          start();
        }
      }, { threshold: 0.05 });
      observer.observe(container);
    }

    return () => {
      observer?.disconnect();
      media.removeEventListener("change", onMotionChange);
      stop();
    };
  }, [autoStart, start, reset, stop]);

  const ElementTag = as;
  return (
    <ElementTag
      {...props}
      ref={containerRef}
      className={[styles.text, className].filter(Boolean).join(" ")}
      data-scramble-text={text}
      data-scrambling={frame !== null ? "true" : "false"}
    >
      <span className={styles.layout} aria-hidden="true" style={frame ? { visibility: "hidden" } : undefined}>{text}</span>
      {frame && (
        <span className={styles.animation} aria-hidden="true">
          <span>{frame.revealed}</span><span className={scrambledClassName}>{frame.scrambled}</span>
        </span>
      )}
      <span className={styles.screenReaderOnly}>{text}</span>
    </ElementTag>
  );
});

export default ScrambleIn;
