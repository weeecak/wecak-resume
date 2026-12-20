"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown } from "lucide-react";
import { Popover } from "radix-ui";
import { Button } from "./ui/button";
import styles from "./portfolio.module.css";

type CaseSection = { id: string; name: string };

export function MobileCaseNav({ sections }: { sections: readonly CaseSection[] }) {
  const nav = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const skipFocusRestore = useRef(false);
  const [current, setCurrent] = useState(0);
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id));
    let frame = 0;
    let idleTimer = 0;
    let lastScrollY = window.scrollY;

    function updateCurrent() {
      frame = 0;
      const readingLine = window.innerHeight * 0.3;
      const nearPageEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 16;
      let index = targets.length - 1;
      while (!nearPageEnd && index > 0 && (targets[index]?.getBoundingClientRect().top ?? Infinity) > readingLine) {
        index--;
      }
      setCurrent(index);
    }

    function scheduleCurrent() {
      if (!frame) frame = requestAnimationFrame(updateCurrent);
    }

    function onScroll() {
      scheduleCurrent();
      if (Math.abs(window.scrollY - lastScrollY) < 2) return;
      lastScrollY = window.scrollY;
      setVisible(true);
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => setVisible(false), 1800);
    }

    scheduleCurrent();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", scheduleCurrent);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(idleTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", scheduleCurrent);
    };
  }, [sections]);

  if (!sections.length) return null;

  const active = sections[current] ?? sections[0];
  const previous = sections[current - 1];
  const next = sections[current + 1];

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Anchor asChild>
        <nav
          ref={nav}
          className={`${styles.mobileCaseNav} ${visible || open ? styles.mobileCaseNavVisible : ""}`}
          aria-label="In this case study"
          inert={!visible && !open}
        >
          <Popover.Trigger asChild>
            <Button ref={trigger} type="button" variant="ghost" className={styles.caseNavTrigger}>
              <span><small>Sections</small><strong>{active.name}</strong></span>
              <ChevronDown className={styles.caseNavChevron} aria-hidden="true" />
            </Button>
          </Popover.Trigger>
          <SectionArrow section={previous} direction="previous" />
          <SectionArrow section={next} direction="next" />
        </nav>
      </Popover.Anchor>

      <Popover.Portal>
        <Popover.Content
          className={styles.caseNavPanel}
          aria-label="Case study sections"
          sideOffset={8}
          collisionPadding={12}
          hideWhenDetached
          onInteractOutside={() => { skipFocusRestore.current = true; }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (!skipFocusRestore.current) trigger.current?.focus({ preventScroll: true });
            skipFocusRestore.current = false;
          }}
        >
          {sections.map(({ id, name }) => (
            <Popover.Close asChild key={id}>
              <a
                href={`#${id}`}
                aria-current={id === active.id ? "location" : undefined}
                onClick={(event) => {
                  skipFocusRestore.current = !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
                }}
              >
                {name}
                {id === active.id && <Check aria-hidden="true" />}
              </a>
            </Popover.Close>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function SectionArrow({ section, direction }: { section?: CaseSection; direction: "previous" | "next" }) {
  const Icon = direction === "previous" ? ArrowLeft : ArrowRight;
  const label = direction === "previous" ? "Previous section" : "Next section";

  return section ? (
    <Button asChild size="icon" variant="ghost" className={styles.caseNavArrow}>
      <a href={`#${section.id}`} aria-label={`${label}, ${section.name}`}><Icon aria-hidden="true" /></a>
    </Button>
  ) : (
    <Button type="button" size="icon" variant="ghost" className={styles.caseNavArrow} aria-label={label} disabled>
      <Icon aria-hidden="true" />
    </Button>
  );
}
