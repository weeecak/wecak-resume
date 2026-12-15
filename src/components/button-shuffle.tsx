"use client";

import dynamic from "next/dynamic";
import useEffectsReady from "./use-effects-ready";
import styles from "./button-shuffle.module.css";

const Shuffle = dynamic(() => import("./Shuffle"), { ssr: false });

export default function ButtonShuffle({ label }: { label: string }) {
  const effectsReady = useEffectsReady();
  return (
    <span className={styles.text}>
      <span className={styles.label}>{label}</span>
      <span className={styles.animation} aria-hidden="true">
        {effectsReady && <Shuffle
          text={label}
          tag="span"
          hoverOnly
          shuffleDirection="down"
          animationMode="random"
          maxDelay={0.2}
          duration={0.45}
          stagger={0.02}
          triggerOnHover
          respectReducedMotion
        />}
      </span>
    </span>
  );
}
