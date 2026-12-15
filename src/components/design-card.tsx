"use client";

import type { HTMLAttributes } from "react";
import SpotlightCard from "./SpotlightCard";
import styles from "./design-card.module.css";

interface DesignCardProps extends HTMLAttributes<HTMLElement> {
  detailTitle: string;
  onOpen: () => void;
}

/** Animata Case Study Card reveal, adapted to the resume's Spotlight surface. */
export default function DesignCard({ children, className, detailTitle, onOpen, ...props }: DesignCardProps) {
  return (
    <article {...props} className={[styles.card, className].filter(Boolean).join(" ")}>
      <a
        className={styles.study}
        href="#detail-panel"
        aria-label={`View details: ${detailTitle}`}
        aria-haspopup="dialog"
        onClick={(event) => { event.preventDefault(); onOpen(); }}
      >
        <span className={styles.backplate} aria-hidden="true" />
        <div className={styles.cover}>
          <SpotlightCard
            className={styles.surface}
            theme="light"
            spotlightColor="#bc6c25"
            intensity={0.15}
            spotlightSize={240}
            softness={0.7}
            shape="circle"
            borderGlow={0.6}
            proximity={80}
            smoothing={0.3}
            grain={0}
            ambient={false}
            flare
            style={{
              "--spotlight-card-surface": "#ffffff33",
              "--spotlight-card-border": "rgba(255, 255, 255, 0.65)",
              "--spotlight-card-shadow": "none",
            }}
          >
            {children}
          </SpotlightCard>
        </div>
        <span className={styles.slip} aria-hidden="true">
          <span className={styles.slipLabel}>VIEW DETAILS <span className={styles.arrow}>→</span></span>
        </span>
      </a>
    </article>
  );
}
