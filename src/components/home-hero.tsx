"use client";

import dynamic from "next/dynamic";
import useEffectsReady from "./use-effects-ready";
import styles from "./home-hero.module.css";

const Dither = dynamic(() => import("./Dither"), { ssr: false });
const ShapeBlur = dynamic(() => import("./ShapeBlur"), { ssr: false });
const Noise = dynamic(() => import("./Noise"), { ssr: false });
const portraitSrc = "/media/hero-portrait.331d25b5.webp";

export default function HomeHeroBackdrop() {
  const effectsReady = useEffectsReady();

  return <div className={styles.backdrop} aria-hidden="true">
    <div className={styles.dither}>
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
    <div className={styles.portrait}>
      <img src={portraitSrc} width={819} height={990} alt="" fetchPriority="high" decoding="async" />
      <div className={styles.portraitEffect}>
        {effectsReady && <ShapeBlur
          size={0.6}
          fill
          color="#120f17"
          blur={16}
          lensSize={0.3}
          lensSoftness={0.7}
          chroma={0.3}
          idle
          src={portraitSrc}
          dpr={1}
          maxFps={30}
        />}
      </div>
      {effectsReady && <Noise className={styles.portraitNoise} opacity={0.15} fps={15} />}
    </div>
    <div className={styles.fade} />
  </div>;
}
