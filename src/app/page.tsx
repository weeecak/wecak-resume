"use client";

import { useEffect, useRef, useState } from "react";
import { SiteShell, type Section } from "../components/site-shell";
import ScrambleIn from "../components/scramble-in";
import ButtonShuffle from "../components/button-shuffle";
import DesignCard from "../components/design-card";
import NorraCaseStudy, { norraDescription } from "../components/norra-case-study";
import styles from "../components/resume.module.css";

const services = [
  {
    id: "ui-clarity",
    name: "Brought Clarity to Our Messy UI",
    description: "turned scattered screens into a scalable component system that our engineers shipped in half the time.",
    icon: "product-design-shape.svg",
    tags: [{ label: "Product Design", width: 109 }],
  },
  {
    id: "onboarding",
    name: "Made Onboarding Feel Simple",
    description: "Replaced a long setup form with a guided flow that shows new users what to do next.",
    icon: "onboarding-shape.svg",
    tags: [{ label: "Product Design", width: 109 }, { label: "Product Strategy", width: 117 }],
  },
  {
    id: "search",
    name: "Made Search Results Clearer",
    description: "Gave results clearer labels and put filters within reach so users could quickly narrow down their options.",
    icon: "search-shape.svg",
    tags: [{ label: "Research", width: 78 }, { label: "User Behavior", width: 102 }],
  },
];

type Panel = Section | (typeof services)[number];

export default function HomePage() {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [playRotation, setPlayRotation] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !panel) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    closeRef.current?.focus();
    return () => { dialog.close(); document.body.style.overflow = previousOverflow; };
  }, [panel]);

  return (
    <SiteShell onNavigate={setPanel}>
      <div className={styles.homeContent}>
        <section className={styles.intro} aria-labelledby="intro-title">
          <div className={styles.introText}>
            <ScrambleIn as="p" className={styles.eyebrow} text="Digital Product & Visual Craft" />
            <ScrambleIn as="h1" id="intro-title" text="Less friction. Better rhythm." />
            <ScrambleIn as="p" className={styles.description} text="I design web and mobile apps built on clean component logic, sharp typography, and zero unnecessary noise." />
          </div>
          <div className={styles.actions}>
            <a className={styles.primaryButton} href="#work"><ButtonShuffle label="Selected Work" /></a>
            <button type="button" className={styles.secondaryButton}><ButtonShuffle label="Contact Me" /></button>
          </div>
        </section>

        <section id="work" className={styles.projects} aria-label="Design highlights">
          {services.map((service) => (
            <DesignCard key={service.id} className={styles.serviceCard} detailTitle={service.name} onOpen={() => setPanel(service)}>
              <div className={styles.serviceCopy}>
                <ScrambleIn as="h2" className={styles.serviceTitle} text={service.name} />
                <ScrambleIn as="p" className={styles.serviceDescription} text={service.description} />
              </div>
              <div className={styles.serviceFooter}>
                <img className={styles.serviceIcon} src={`/figma/${service.icon}`} width="32" height="32" alt="" />
                {service.tags.map((tag, index) => (
                  <span key={tag.label} className={[styles.serviceBadge, index > 0 ? styles.serviceBadgeAdditional : ""].join(" ")} style={{ width: tag.width }}>{tag.label}</span>
                ))}
                {service.tags.length > 1 && <span className={`${styles.serviceBadge} ${styles.serviceBadgeCount}`} aria-hidden="true">+{service.tags.length - 1}</span>}
              </div>
            </DesignCard>
          ))}
        </section>
        <NorraCaseStudy onOpen={() => setPanel({ id: "norra", name: "Norra", description: norraDescription, icon: "", tags: [{ label: "Product Design", width: 109 }] })} />
      </div>

      <dialog id="detail-panel" ref={dialogRef} className={styles.dialog} aria-labelledby="panel-title" onCancel={() => setPanel(null)} onClick={(event) => { if (event.target === event.currentTarget) { const rect = event.currentTarget.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) setPanel(null); } }}>
        <button ref={closeRef} type="button" className={styles.closeButton} aria-label="Close panel" onClick={() => setPanel(null)}><ButtonShuffle label="×" /></button>
        {panel && (
          <div key={typeof panel === "string" ? panel : panel.id}>
            {typeof panel !== "string" ? (
              <>
                <ScrambleIn as="p" className={styles.panelEyebrow} text={panel.tags.map((tag) => tag.label).join(" · ")} />
                <ScrambleIn as="h2" id="panel-title" text={panel.name} />
                <ScrambleIn as="p" className={styles.panelBody} text={panel.description} />
                {panel.icon && <img className={styles.panelIcon} src={`/figma/${panel.icon}`} width="32" height="32" alt="" />}
              </>
            ) : panel === "About" ? (
              <>
                <ScrambleIn as="p" className={styles.panelEyebrow} text="About" />
                <ScrambleIn as="h2" id="panel-title" text="Digital Product & Visual Craft" />
                <ScrambleIn as="p" className={styles.panelBody} text="I design web and mobile apps built on clean component logic, sharp typography, and zero unnecessary noise." />
                <ScrambleIn as="p" className={styles.panelSubtitle} text="Less friction. Better rhythm." />
              </>
            ) : panel === "Fun" ? (
              <>
                <ScrambleIn as="p" className={styles.panelEyebrow} text="Visual Craft" />
                <ScrambleIn as="h2" id="panel-title" text="A little play." />
                <button type="button" className={styles.playground} onClick={() => setPlayRotation(playRotation + 90)} aria-label="Rotate the shape">
                  <img src="/figma/sipala-shape.svg" width="48" height="48" alt="" style={{ transform: `rotate(${playRotation}deg)` }} />
                </button>
                <ScrambleIn as="p" className={styles.panelSubtitle} text="Click the shape. Find a new rhythm." />
              </>
            ) : (
              <>
                <ScrambleIn as="p" className={styles.panelEyebrow} text="Notes" />
                <ScrambleIn as="h2" id="panel-title" text="Notes" />
                <ScrambleIn as="p" className={styles.panelBody} text="No notes published yet." />
              </>
            )}
          </div>
        )}
      </dialog>
    </SiteShell>
  );
}
