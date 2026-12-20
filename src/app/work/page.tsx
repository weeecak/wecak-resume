import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Contact, PageIntro, ProjectFeature } from "@/components/portfolio";
import styles from "@/components/portfolio.module.css";
export const metadata: Metadata = { title: "Work — Selected projects" };
export default function WorkPage() {
  return <><PageIntro title="Selected work" /><section aria-label="Selected projects"><h2 className="sr-only">Selected projects</h2><ProjectFeature /></section><div className={styles.workAside}><Link className={styles.textLink} href="/fun">View design explorations <ArrowUpRight aria-hidden="true" /></Link></div><Contact /></>;
}
