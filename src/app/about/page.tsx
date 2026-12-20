import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Contact } from "@/components/portfolio";
import styles from "@/components/portfolio.module.css";

export const metadata: Metadata = { title: "About — Wicaksono" };

const personalPhotos = [
  {
    title: "Running",
    image: "/portfolio/personal/running.0b978e81.webp",
    alt: "Wicak’s running photo with a Strava activity overlay",
  },
  {
    title: "Fashion enthusiast",
    image: "/portfolio/personal/beach.e4be4b5f.webp",
    alt: "Wicak sitting on the sand beside the water",
  },
  {
    title: "Travel & outdoors",
    image: "/portfolio/personal/outdoors.7c8e85e4.webp",
    alt: "A winding road through green hills",
  },
];

export default function AboutPage() {
  return <>
    <section className={styles.aboutHero}>
      <div>
        <p className={styles.eyebrow}>About</p>
        <h1>Wicaksono</h1>
        <p>UI/UX Designer based in Jakarta, Indonesia. I design web and mobile products.</p>
        <p>Outside work, I run and share photos from my travels.</p>
        <Button asChild variant="outline"><Link href="/resume">View résumé <ArrowRight data-icon="inline-end" aria-hidden="true" /></Link></Button>
      </div>
    </section>

    <section className={styles.personalSection} aria-labelledby="personal-title">
      <div className={styles.sectionHeading}>
        <div>
          <h2 id="personal-title">Off the clock</h2>
          <p className={styles.personalDescription}>I enjoy running, exploring personal style, and traveling to new places.</p>
        </div>
      </div>
      <div className={styles.personalPhotos}>
        {personalPhotos.map(photo => <figure key={photo.title}>
          <Image src={photo.image} alt={photo.alt} width={512} height={640} loading="lazy" sizes="(max-width: 700px) 90vw, (max-width: 1050px) 29vw, 360px" />
          <figcaption>
            <h3>{photo.title}</h3>
          </figcaption>
        </figure>)}
      </div>
    </section>

    <section className={styles.aboutLinks}>
      <Link href="/work/sipala"><span className={styles.eyebrow}>Project experience</span><h2>SIPALA</h2><p>UI/UX Designer · Public services</p><ArrowRight aria-hidden="true" /></Link>
      <Link href="/fun/mybca"><span className={styles.eyebrow}>Design exploration</span><h2>myBCA</h2><p>Personal redesign · Digital banking</p><ArrowRight aria-hidden="true" /></Link>
    </section>
    <Contact />
  </>;
}
