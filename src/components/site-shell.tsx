"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import styles from "./portfolio.module.css";

const navigation = [
  { name: "Work", href: "/work" },
  { name: "Fun", href: "/fun" },
  { name: "About", href: "/about" },
];

export function SiteShell({ children, showNotes }: { children: ReactNode; showNotes: boolean }) {
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function closeOnOutsidePress(event: PointerEvent) {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setMenuPath(null);
      }
    }
    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, [menuOpen]);

  if (pathname === "/studio" || pathname.startsWith("/studio/")) return children;
  const items = showNotes ? [...navigation.slice(0, 2), { name: "Notes", href: "/notes" }, navigation[2]] : navigation;

  return (
    <div className={styles.site}>
      <a href="#content" className={styles.skip}>Skip to content</a>
      <header ref={headerRef} className={styles.header}
        onKeyDown={event => {
          if (event.key === "Escape" && menuOpen) {
            setMenuPath(null);
            toggleRef.current?.focus();
          }
        }}
        onBlur={event => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenuPath(null);
        }}>

        <Link href="/" className={styles.logo} aria-label="wecak — Home" onClick={() => setMenuPath(null)}>
          <img src="/figma/wecak-logo.svg" width={123} height={40} alt="wecak" />
        </Link>
        <Button ref={toggleRef} variant="ghost" size="icon" className={styles.menuToggle}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen} aria-controls="main-navigation"
          onClick={() => setMenuPath(menuOpen ? null : pathname)}>
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </Button>
        <nav id="main-navigation" aria-label="Main navigation" className={cn(styles.nav, menuOpen && styles.navOpen)}>
          <Button asChild variant={pathname === "/" ? "secondary" : "ghost"} className={styles.navHome}>
            <Link href="/" aria-current={pathname === "/" ? "page" : undefined} onClick={() => setMenuPath(null)}>Home</Link>
          </Button>
          {items.map(item => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return <Button asChild key={item.name} variant={active ? "secondary" : "ghost"}>
              <Link href={item.href} aria-current={active ? "page" : undefined} onClick={() => setMenuPath(null)}>{item.name}</Link>
            </Button>;
          })}
        </nav>
      </header>
      <main id="content" tabIndex={-1} className={styles.main}>{children}</main>
      <footer className={styles.footer}>
        <Link href="/" aria-label="wecak — Home"><img src="/figma/wecak-logo.svg" alt="wecak" width={100} height={33} /></Link>
        <p>Wicaksono · Jakarta, Indonesia</p>
        <div className={styles.footerLinks}><Link href="/resume">Résumé</Link><a href="https://www.linkedin.com/in/wecak/" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight aria-hidden="true" /></a><a href="https://dribbble.com/Wecak" target="_blank" rel="noreferrer">Dribbble <ArrowUpRight aria-hidden="true" /></a></div>
      </footer>
    </div>
  );
}
