import React from "react";
import type { CategorySlug } from "../types/domner";

interface IconProps {
  size?: number;
  className?: string;
}

const baseProps = (size: number, className?: string) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className,
  "aria-hidden": true as const,
});

export function TempleIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M3 20h18" />
      <path d="M5 20v-6h14v6" />
      <path d="M4 14h16" />
      <path d="M7 14V9h10v5" />
      <path d="M6 9h12" />
      <path d="M9.5 9V6h5v3" />
      <path d="M12 3v3" />
      <path d="M10 20v-4h4v4" />
    </svg>
  );
}

export function LeafJourneyIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M19 4C10 4 5 8.5 5 16c0 1.5.5 2.5 1.5 3.5 7.5 0 12.5-5 12.5-15.5Z" />
      <path d="M4 20 15 9" />
      <path d="M10 14v-4" />
      <path d="M10 14h4" />
    </svg>
  );
}

export function HeartIcon({
  size = 20,
  className,
  filled = false,
}: IconProps & { filled?: boolean }) {
  return (
    <svg
      {...baseProps(size, className)}
      fill={filled ? "currentColor" : "none"}
    >
      <path d="M19.5 5.5a4.8 4.8 0 0 0-6.8 0L12 6.2l-.7-.7a4.8 4.8 0 0 0-6.8 6.8L12 19.8l7.5-7.5a4.8 4.8 0 0 0 0-6.8Z" />
    </svg>
  );
}

export function SunCoastIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" />
    </svg>
  );
}

export function CulinaryIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M6 3v6a3 3 0 0 0 6 0V3" />
      <path d="M9 3v18" />
      <path d="M18 3c-2.8 2.8-2.8 7.5 0 10.2V21" />
      <path d="M18 3v18" />
    </svg>
  );
}

export function MountainTrailIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M3 20 9.5 6l4.5 8.5 2.5-4.5L21 20H3Z" />
      <path d="M7.5 11.5 10 13l2.5-1.5" />
    </svg>
  );
}

export function CitySkylineIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M3 20h18" />
      <path d="M5 20V9h6v11" />
      <path d="M11 20V5h8v15" />
      <path d="M13 5V3h4v2" />
      <path d="M7.5 13h1M7.5 16h1M14 10h2M14 14h2" />
    </svg>
  );
}

export function SearchIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 4.5 4.5" />
    </svg>
  );
}

export function GlobeIcon({ size = 18, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4" ry="9" />
      <path d="M3 12h18" />
    </svg>
  );
}

export function ArrowRightIcon({ size = 18, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M4 12h16" />
      <path d="m14 6 6 6-6 6" />
    </svg>
  );
}

export function MapPinIcon({ size = 18, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M19 10c0 5.2-7 11-7 11S5 15.2 5 10a7 7 0 1 1 14 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

export function CalendarIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <rect x="3" y="5" width="18" height="16" rx="2.5" />
      <path d="M8 3v4M16 3v4M3 10h18M8 14h2M14 14h2" />
    </svg>
  );
}

export function CompassSparkIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="m12 3 2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3Z" />
      <path d="M19.5 3v3M18 4.5h3" />
    </svg>
  );
}

export function UserIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  );
}

export function CategoryIcon({
  category,
  size = 26,
  className,
}: {
  category: Exclude<CategorySlug, "all">;
  size?: number;
  className?: string;
}) {
  switch (category) {
    case "culture":
      return <TempleIcon size={size} className={className} />;
    case "nature":
      return <LeafJourneyIcon size={size} className={className} />;
    case "beaches":
      return <SunCoastIcon size={size} className={className} />;
    case "food":
      return <CulinaryIcon size={size} className={className} />;
    case "adventure":
      return <MountainTrailIcon size={size} className={className} />;
    case "city":
      return <CitySkylineIcon size={size} className={className} />;
  }
}
