import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { BackLink, Contact } from "@/components/portfolio";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { links } from "@/lib/portfolio";
import styles from "@/components/portfolio.module.css";
export const metadata: Metadata = { title: "myBCA — Login exploration" };
export default function MybcaPage() {
  return <><div className={styles.caseHeading}><BackLink href="/fun">Back to Fun</BackLink><div className={styles.tags}><Badge variant="outline">Personal exploration</Badge><Badge variant="outline">Digital banking</Badge></div><h1>myBCA<span>Login redesign</span></h1><p>Exploring one-handed access to login-page shortcuts.</p></div>
    <div className={styles.experimentLayout}><figure className={styles.experimentCover}><Image src="/portfolio/mybca/cover.webp" alt="Wicak’s personal myBCA login redesign with shortcuts and a QRIS scanning button" width={1600} height={2000} priority sizes="(max-width: 700px) 92vw, 46vw" /></figure><div className={styles.experimentNotes}><h2>Proposed changes</h2><p>The redesign started from using banking shortcuts while commuting, waiting in line, and topping up Flazz.</p><div className={styles.decision}><h3>Shortcut placement</h3><p>Move frequent actions within thumb reach.</p></div><div className={styles.decision}><h3>Touch targets</h3><p>Enlarge tap targets.</p></div><div className={styles.decision}><h3>Consistent language</h3><p>Use Indonesian feature labels consistently.</p></div><p className={styles.smallText}>Usability results are not published.</p><Button asChild variant="outline"><a href={links.mybca} target="_blank" rel="noreferrer">View on Dribbble <ArrowUpRight data-icon="inline-end" aria-hidden="true" /></a></Button></div></div>
    <section className={styles.section}><div className={styles.sectionHeading}><div><h2>Problem statement</h2></div></div><figure className={styles.researchFigure}><Image src="/portfolio/mybca/detail.webp" alt="Original material describing one-handed use and three improvement ideas for myBCA" width={1600} height={2000} sizes="(max-width: 700px) 92vw, 65vw" /></figure></section><Contact /></>;
}
