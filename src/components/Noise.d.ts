import type { CSSProperties, ReactNode } from "react";

export interface NoiseProps {
  opacity?: number;
  size?: number;
  fps?: number;
  blendMode?: "normal" | "overlay" | "soft-light" | "multiply" | "screen" | "difference";
  contrast?: number;
  colored?: boolean;
  dust?: number;
  scratches?: number;
  scanlines?: number;
  flicker?: number;
  fixed?: boolean;
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}

export default function Noise(props: NoiseProps): ReactNode;
