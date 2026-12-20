import Link from "next/link";
import HomeHeroBackdrop from "@/components/home-hero";
import ScrambleIn from "@/components/scramble-in";
import { ArrowRight, ArrowUpRight, Component, Route, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Contact, ExplorationFeature, ProjectFeature } from "@/components/portfolio";
import styles from "@/components/portfolio.module.css";

export default function HomePage() {
  return <>
    <section className={styles.hero} aria-labelledby="intro-title">
      <HomeHeroBackdrop />
      <div className={styles.heroCopy}>
        <ScrambleIn as="p" className={styles.heroEyebrow} text="Wicaksono · UI/UX Designer" />
        <ScrambleIn as="h1" id="intro-title" text="Less friction. Better rhythm." />
        <ScrambleIn as="p" className={styles.heroDescription} text="I simplify complex workflows through thoughtful digital experiences." />
        <div className={styles.actions}>
          <Button asChild size="lg"><Link href="/work">Selected Work <ArrowUpRight data-icon="inline-end" aria-hidden="true" /></Link></Button>
          <Button asChild variant="outline" size="lg"><Link href="/resume">View Résumé</Link></Button>
        </div>
      </div>
    </section>
    <section className={styles.experienceStrip} aria-label="Focus and experience">
      <Link href="/work/sipala" className={styles.experienceLink}>
        <span className={styles.eyebrow}>Design experience</span>
        <span className={styles.experienceTitle}>Public services <ArrowUpRight aria-hidden="true" /></span>
      </Link>
      <Link href="/fun/mybca" className={styles.experienceLink}>
        <span className={styles.eyebrow}>Personal exploration</span>
        <span className={styles.experienceTitle}>Digital banking <ArrowUpRight aria-hidden="true" /></span>
      </Link>
      <Button asChild variant="ghost" className={styles.experienceResume}>
        <Link href="/resume">View experience <ArrowRight data-icon="inline-end" aria-hidden="true" /></Link>
      </Button>
    </section>
    <section id="work" className={styles.section} aria-labelledby="work-title"><div className={styles.sectionHeading}><div><h2 id="work-title">Selected work</h2></div><Link className={styles.textLink} href="/work">All work <ArrowUpRight aria-hidden="true" /></Link></div><ProjectFeature /></section>
    <section className={styles.section} aria-labelledby="beyond-title"><div className={styles.sectionHeading}><div><h2 id="beyond-title">Design explorations</h2></div><Link className={styles.textLink} href="/fun">All explorations <ArrowUpRight aria-hidden="true" /></Link></div><ExplorationFeature /></section>
    <section className={styles.capabilities} aria-labelledby="cap-title"><div><h2 id="cap-title">Design skills</h2></div><div className={styles.capabilityList}>{[{icon:Route,title:"User flows",text:"Task flows and information hierarchy."},{icon:Component,title:"UI components",text:"Reusable components and interaction patterns."},{icon:Type,title:"Visual design",text:"Typography, spacing, and layout."}].map(item=><div key={item.title}><item.icon aria-hidden="true" /><h3>{item.title}</h3><p>{item.text}</p></div>)}</div></section>
    <section className={styles.homeAbout}><p className={styles.eyebrow}>About</p><div><h2>Wicaksono</h2><p>UI/UX Designer based in Jakarta, Indonesia. Outside work, I run and share travel photos.</p><Link className={styles.textLink} href="/about">About me <ArrowUpRight aria-hidden="true" /></Link></div></section>
    <Contact />
  </>;
}
