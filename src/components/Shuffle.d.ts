import type { ReactElement } from "react";

export default function Shuffle(props: {
  text: string;
  tag?: "span" | "p";
  hoverOnly?: boolean;
  shuffleDirection?: "left" | "right" | "up" | "down";
  animationMode?: "evenodd" | "center" | "sequence" | "random";
  maxDelay?: number;
  duration?: number;
  stagger?: number;
  triggerOnHover?: boolean;
  respectReducedMotion?: boolean;
}): ReactElement;
