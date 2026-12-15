"use client";

import SpotlightCard from "./SpotlightCard";
import ScrambleIn from "./scramble-in";
import ButtonShuffle from "./button-shuffle";
import styles from "./norra-case-study.module.css";

export const norraDescription = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit.";
const summary = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";

const spotlight = {
  theme: "light", spotlightColor: "#bc6c25", intensity: 0.15,
  spotlightSize: 240, softness: 0.7, shape: "circle", borderGlow: 0.6,
  proximity: 80, smoothing: 0.3, grain: 0, ambient: false, flare: true,
  style: {
    "--spotlight-card-surface": "#ffffff33",
    "--spotlight-card-border": "rgba(255, 255, 255, 0.65)",
    "--spotlight-card-shadow": "none",
  },
} as const;

export default function NorraCaseStudy({ onOpen }: { onOpen: () => void }) {
  return (
    <section className={styles.section} aria-labelledby="norra-title">
      <ScrambleIn as="h2" id="norra-title" className={styles.heading} text="Norra" />
      <div className={styles.panels}>
        <SpotlightCard {...spotlight} className={styles.copyPanel}>
          {/* Reserved for the original Figma shape-20 asset once its export is available. */}
          <span className={styles.projectMark} aria-hidden="true" />
          <div className={styles.copyContent}>
            <ScrambleIn as="p" className={styles.description} text={norraDescription} />
            <div className={styles.metadata}><span>Doc code</span><span>Product Design</span></div>
            <button type="button" className={styles.detailsButton} onClick={onOpen}>
              <ButtonShuffle label="View Details" />
            </button>
          </div>
        </SpotlightCard>
        <SpotlightCard {...spotlight} className={styles.imagePanel}>
          <img className={styles.montra} src="/media/norra-montra.b06d5da5.jpg" width={736} height={552} loading="lazy" decoding="async" alt="Montra website design with red backgrounds and portrait photography" />
        </SpotlightCard>
        <SpotlightCard {...spotlight} className={styles.visualPanel}>
          <div className={styles.composition} role="img" aria-label="Editorial branding, industrial design, and Instinkt product photography">
            <div className={styles.editorial}><img src="/media/norra-editorial.b670b727.jpg" width={736} height={920} loading="lazy" decoding="async" alt="" /></div>
            <div className={styles.instinkt}><img src="/media/norra-instinkt.ede3ccac.jpg" width={736} height={920} loading="lazy" decoding="async" alt="" /></div>
            <div className={styles.industrial}><img src="/media/norra-industrial.20ca2a75.jpg" width={236} height={314} loading="lazy" decoding="async" alt="" /></div>
          </div>
          <ScrambleIn as="p" className={styles.summary} text={summary} />
        </SpotlightCard>
      </div>
    </section>
  );
}
