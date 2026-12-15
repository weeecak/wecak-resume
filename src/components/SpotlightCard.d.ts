import type { CSSProperties, HTMLAttributes, ReactNode } from "react";

export interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  theme?: "light" | "dark";
  spotlightColor?: string;
  intensity?: number;
  spotlightSize?: number;
  softness?: number;
  shape?: "circle" | "beam";
  borderGlow?: number;
  proximity?: number;
  smoothing?: number;
  grain?: number;
  ambient?: boolean;
  flare?: boolean;
  style?: CSSProperties & { [key: `--${string}`]: string | number | undefined };
}

export default function SpotlightCard(props: SpotlightCardProps): React.JSX.Element;
