import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BackLink, CaseStudyLayout, Contact } from "@/components/portfolio";
import { Badge } from "@/components/ui/badge";
import { links } from "@/lib/portfolio";
import styles from "@/components/portfolio.module.css";

export const metadata: Metadata = { title: "myBCA — Login exploration" };

const sections = [
  { id: "overview", name: "Overview" },
  { id: "challenge", name: "Challenge" },
  { id: "decisions", name: "Decisions" },
  { id: "solution", name: "Solution" },
  { id: "reflection", name: "Next steps" },
];

const originalScreen = "/portfolio/mybca/detail.webp";
const redesign = "/portfolio/mybca/cover.webp";

export default function MybcaPage() {
  return (
    <>
      <div className={styles.caseHeading}>
        <BackLink href="/fun">Back to Fun</BackLink>
        <div className={styles.tags}>
          <Badge variant="outline">Personal exploration</Badge>
          <Badge variant="outline">Digital banking</Badge>
        </div>
        <h1>myBCA<span>Login redesign</span></h1>
        <p>Exploring one-handed access to banking shortcuts.</p>
        <dl className={styles.caseFacts}>
          <div><dt>My role</dt><dd>UI/UX Designer</dd></div>
          <div><dt>Scope</dt><dd>Login screen</dd></div>
          <div><dt>Platform</dt><dd>Mobile app</dd></div>
          <div><dt>Documentation</dt><dd><a href={links.mybca} target="_blank" rel="noreferrer">View on Dribbble ↗</a></dd></div>
        </dl>
      </div>

      <CaseStudyLayout sections={sections}>
        <section id="overview">
          <h2>Overview</h2>
          <p>I started this redesign from my own experience using myBCA on the go, from commuting and waiting in line to topping up Flazz.</p>
        </section>

        <section id="challenge">
          <h2>Using shortcuts with one hand</h2>
          <p>The login screen already offered shortcuts, but I found some hard to reach or tap while holding my phone in one hand.</p>
          <a className={styles.casePortrait} href={originalScreen} target="_blank" rel="noreferrer" aria-label="Open the full-size original myBCA screen and design brief">
            <figure className={styles.articleImage}>
              <Image src={originalScreen} alt="Original myBCA login screen with four compact shortcuts, alongside the redesign brief" width={1600} height={2000} sizes="(max-width: 560px) calc(100vw - 32px), 520px" />
              <figcaption>Original login screen and brief · Open full size ↗</figcaption>
            </figure>
          </a>
        </section>

        <section id="decisions">
          <h2>Design decisions</h2>
          <h3>Shortcut placement</h3>
          <p>Move frequent actions closer to where the thumb naturally rests.</p>
          <h3>Touch targets</h3>
          <p>Give key actions larger tap areas, including a dedicated row for scanning QRIS.</p>
          <h3>Consistent language</h3>
          <p>Use Indonesian labels consistently, including Pindai QRIS and Tanpa Kartu.</p>
        </section>

        <section id="solution">
          <h2>Redesigned login screen</h2>
          <p>The proposal groups the shortcuts in one panel above Masuk. Pindai QRIS has its own full-width button below the shortcut row.</p>
          <a className={styles.casePortrait} href={redesign} target="_blank" rel="noreferrer" aria-label="Open the full-size myBCA redesign">
            <figure className={styles.articleImage}>
              <Image src={redesign} alt="Redesigned myBCA login screen with four shortcuts and a wide Pindai QRIS button above Masuk" width={1600} height={2000} sizes="(max-width: 560px) calc(100vw - 32px), 520px" />
              <figcaption>Proposed login screen · Open full size ↗</figcaption>
            </figure>
          </a>
        </section>

        <section id="reflection">
          <h2>Next steps</h2>
          <p>Test whether users can find and tap Pindai QRIS and Flazz with one hand. Usability results have not been published.</p>
        </section>
      </CaseStudyLayout>

      <div className={styles.nextProject}>
        <p className={styles.eyebrow}>Selected work</p>
        <Link href="/work/sipala">SIPALA <em>Employee services app</em><ArrowRight aria-hidden="true" /></Link>
      </div>
      <Contact />
    </>
  );
}
