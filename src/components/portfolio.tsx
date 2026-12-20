import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { MobileCaseNav } from "./mobile-case-nav";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { links } from "@/lib/portfolio";
import styles from "./portfolio.module.css";

export function Contact() {
  return <section id="contact" className={styles.contact} aria-labelledby="contact-title">
    <h2 id="contact-title">Contact</h2>
    <div className={styles.contactAction}>
      <Button asChild size="lg"><a href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight data-icon="inline-end" aria-hidden="true" /></a></Button>
      <Link className={styles.textLink} href="/resume">View résumé <ArrowRight aria-hidden="true" /></Link>
    </div>
  </section>;
}

export function ProjectFeature() {
  return <article className={styles.feature}>
    <Link href="/work/sipala" className={styles.featureImage} aria-label="View SIPALA">
      <Image src="/portfolio/sipala/overview.webp" alt="SIPALA leave requests and leave history" width={1600} height={1200} sizes="(max-width: 700px) 92vw, 60vw" />
      <span className={styles.imageLink}><ArrowUpRight aria-hidden="true" /></span>
    </Link>
    <div className={styles.featureBody}>
      <div className={styles.tags}><Badge variant="outline">Public services</Badge><Badge variant="outline">Mobile app</Badge></div>
      <h3>SIPALA</h3>
      <p>Attendance, leave requests, and activity logging for government employees in Fakfak Regency.</p>
      <dl className={styles.projectMeta}><div><dt>Role</dt><dd>UI/UX Designer</dd></div></dl>
      <Button asChild variant="outline"><Link href="/work/sipala">View project <ArrowRight data-icon="inline-end" aria-hidden="true" /></Link></Button>
    </div>
  </article>;
}

export function ExplorationFeature() {
  return <article className={styles.exploration}>
    <div className={styles.explorationCopy}>
      <p className={styles.eyebrow}>Personal redesign</p>
      <h3>myBCA <em>Login redesign</em></h3>
      <p>Exploring one-handed access to banking shortcuts.</p>
    </div>
    <Button asChild variant="outline"><Link href="/fun/mybca">View exploration <ArrowUpRight data-icon="inline-end" aria-hidden="true" /></Link></Button>
  </article>;
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link className={styles.back} href={href}><ArrowRight aria-hidden="true" />{children}</Link>;
}

export function CaseStudyLayout({ sections, children }: {
  sections: ReadonlyArray<{ id: string; name: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className={styles.caseLayout}>
      <MobileCaseNav sections={sections} />
      <nav className={styles.caseNav} aria-label="In this case study">
        {sections.map(({ id, name }) => <a key={id} href={`#${id}`}>{name}</a>)}
      </nav>
      <article className={styles.caseArticle}>{children}</article>
    </div>
  );
}

export function PageIntro({ label, title, italic, description }: {
  label?: string;
  title: string;
  italic?: string;
  description?: string;
}) {
  return <div className={styles.pageIntro}>
    {label && <p className={styles.eyebrow}>{label}</p>}
    <h1>{title}{italic && <><br /><em>{italic}</em></>}</h1>
    {description && <p className={styles.pageDescription}>{description}</p>}
  </div>;
}
