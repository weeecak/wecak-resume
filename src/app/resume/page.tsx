import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Contact, PageIntro } from "@/components/portfolio";
import { Button } from "@/components/ui/button";
import styles from "@/components/portfolio.module.css";
export const metadata: Metadata = { title: "Résumé — Wicaksono" };
export default function ResumePage() {
  return <><PageIntro label="Résumé" title="Wicaksono" italic="UI/UX Designer" description="Jakarta, Indonesia" /><div className={styles.resumeLayout}><aside><p className={styles.eyebrow}>Design focus</p><p>User flows<br />UI components<br />Visual design</p><p className={styles.smallText}>PDF résumé unavailable.</p><Button asChild variant="outline"><a href="https://www.linkedin.com/in/wecak/" target="_blank" rel="noreferrer">LinkedIn profile <ArrowUpRight data-icon="inline-end" aria-hidden="true" /></a></Button></aside><section><p className={styles.eyebrow}>Project experience</p><div className={styles.resumeEntry}><h2>SIPALA</h2><p className={styles.resumeRole}>UI/UX Designer</p><p>Attendance, leave requests, and activity logging for government employees in Fakfak Regency.</p><Link className={styles.textLink} href="/work/sipala">View project <ArrowUpRight aria-hidden="true" /></Link></div><p className={styles.eyebrow}>Personal exploration</p><div className={styles.resumeEntry}><h2>myBCA Login Redesign</h2><p>Personal exploration of one-handed access to banking shortcuts.</p><Link className={styles.textLink} href="/fun/mybca">View exploration <ArrowUpRight aria-hidden="true" /></Link></div></section></div><Contact /></>;
}
