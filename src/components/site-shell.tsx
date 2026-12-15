"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import ButtonShuffle from "./button-shuffle";
import useEffectsReady from "./use-effects-ready";
import styles from "./resume.module.css";

const Dither = dynamic(() => import("./Dither"), { ssr: false });
const ShapeBlur = dynamic(() => import("./ShapeBlur"), { ssr: false });
const Noise = dynamic(() => import("./Noise"), { ssr: false });

export type Section = "Notes" | "Fun" | "About";

const portraitSrc = "/media/hero-portrait.331d25b5.webp";

export function SiteShell({ children, onNavigate }: {
  children: ReactNode;
  onNavigate: (section: Section) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const effectsReady = useEffectsReady();
  function closeMenu() { setMenuOpen(false); }

  return (
    <div className={styles.site}>
      <a href="#content" className={styles.skipLink}>Skip to content</a>
      <div className={styles.heroBackground} aria-hidden="true">
        <div className={styles.heroDither}>
          {effectsReady && <Dither
            waveColor="#bc6c25"
            backgroundColor="#e8e2dd"
            ditherMode="bayer"
            colorNum={4}
            pixelSize={2}
            waveSpeed={0.05}
            waveFrequency={3}
            waveAmplitude={0.3}
            mouseEffect="erase"
            mouseRadius={0.3}
            dpr={1}
            maxFps={30}
          />}
        </div>
        <div className={styles.heroPortrait}>
            <img src={portraitSrc} width={819} height={990} alt="" fetchPriority="high" decoding="async" />
            <div className={styles.heroPortraitEffect}>
              {effectsReady && <ShapeBlur
                size={0.6}
                fill={true}
                color="#120f17"
                blur={16}
                lensSize={0.3}
                lensSoftness={0.7}
                chroma={0.3}
                idle={true}
                src={portraitSrc}
                dpr={1}
                maxFps={30}
              />}
            </div>
            {effectsReady && <Noise className={styles.heroPortraitNoise} opacity={0.15} fps={15} />}
        </div>
      </div>
      <div className={styles.heroFade} aria-hidden="true" />
      <div className={styles.headerSlot}>
        <header className={styles.header}>
          <Link href="/" className={styles.logo} aria-label="wecak home" onClick={closeMenu}>
            <picture>
              <source media="(max-width: 600px)" srcSet="/figma/wecak-mark.svg" />
              <img src="/figma/wecak-logo.svg" width="123" height="40" alt="wecak" />
            </picture>
          </Link>
          <button type="button" className={styles.menuToggle} aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen(!menuOpen)}>
            <img src="/figma/menu.svg" width="20" height="20" alt="" />
          </button>
          <nav id="main-navigation" aria-label="Main navigation" className={`${styles.nav} ${menuOpen ? styles.navOpen : ""}`} onKeyDown={(event) => { if (event.key === "Escape") closeMenu(); }}>
            <a href="#work" className={styles.navPill} onClick={closeMenu}><ButtonShuffle label="Work" /></a>
            {(["Notes", "Fun", "About"] as const).map((section) => (
              <button type="button" key={section} className={styles.navPill} onClick={() => { closeMenu(); onNavigate(section); }}><ButtonShuffle label={section} /></button>
            ))}
          </nav>
        </header>
      </div>
      <main id="content" tabIndex={-1} className={styles.main}>{children}</main>
    </div>
  );
}
