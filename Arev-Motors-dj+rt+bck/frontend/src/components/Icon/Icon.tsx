import type { SVGAttributes } from "react";

export type IconName =
  | "menu"
  | "close"
  | "search"
  | "account"
  | "arrow-right"
  | "chevron-down"
  | "car"
  | "wrench"
  | "shield"
  | "map-pin"
  | "phone"
  | "mail"
  | "bell"
  | "sun"
  | "moon"
  | "globe"
  | "settings"
  | "scan";

interface IconProps extends SVGAttributes<SVGSVGElement> {
  name: IconName;
  size?: number;
}

/**
 * Single source of truth for every icon in the app. Centralizing the
 * shared stroke width/cap/join here (rather than per icon) is what
 * keeps the whole set feeling like one consistent system instead of
 * icons pulled from different places, a common failure mode when icons
 * get added ad hoc, one Unicode symbol or one off SVG at a time.
 */
export default function Icon({ name, size = 20, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

const ICON_PATHS: Record<IconName, React.ReactNode> = {
  menu: (
    <>
      <line x1="4" y1="7" x2="20" y2="7" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="17" x2="20" y2="17" />
    </>
  ),
  close: (
    <>
      <line x1="5" y1="5" x2="19" y2="19" />
      <line x1="19" y1="5" x2="5" y2="19" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <line x1="20" y1="20" x2="15.5" y2="15.5" />
    </>
  ),
  account: (
    <>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20c0-3.6 3.1-6.5 7-6.5s7 2.9 7 6.5" />
    </>
  ),
  "arrow-right": (
    <>
      <line x1="4" y1="12" x2="19" y2="12" />
      <polyline points="13,6 19,12 13,18" />
    </>
  ),
  "chevron-down": <polyline points="6,9 12,15 18,9" />,
  car: (
    <>
      <path d="M4 16V12.5L6 8h12l2 4.5V16" />
      <path d="M4 16h16" />
      <circle cx="8" cy="16.5" r="1.5" />
      <circle cx="16" cy="16.5" r="1.5" />
    </>
  ),
  wrench: <path d="M14.5 6.5a3.5 3.5 0 0 1-4.6 4.6L5 16l3 3 4.9-4.9a3.5 3.5 0 0 1 4.6-4.6l-2.3 2.3-2-2 2.3-2.3Z" />,
  shield: <path d="M12 3.5 19 6.5v5c0 4.6-3 7.7-7 9-4-1.3-7-4.4-7-9v-5Z" />,
  "map-pin": (
    <>
      <path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.3" />
    </>
  ),
  phone: <path d="M5 4h3.2c.5 0 1 .4 1.1.9l.8 3.6c.1.4-.1.9-.4 1.2L8.2 11c1 2.4 3 4.4 5.4 5.4l1.3-1.5c.3-.3.8-.5 1.2-.4l3.6.8c.5.1.9.6.9 1.1V20c0 1-.8 1.8-1.8 1.7C11.9 21 3 12.1 3.3 5.8 3.3 4.8 4 4 5 4Z" />,
  mail: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="1.8" />
      <polyline points="4,7 12,13 20,7" />
    </>
  ),
  bell: (
    <>
      <path d="M6 10a6 6 0 0 1 12 0c0 4 1.5 5.5 1.5 5.5H4.5S6 14 6 10Z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4.5" />
      <line x1="12" y1="2.5" x2="12" y2="5" />
      <line x1="12" y1="19" x2="12" y2="21.5" />
      <line x1="4.5" y1="4.5" x2="6.2" y2="6.2" />
      <line x1="17.8" y1="17.8" x2="19.5" y2="19.5" />
      <line x1="2.5" y1="12" x2="5" y2="12" />
      <line x1="19" y1="12" x2="21.5" y2="12" />
      <line x1="4.5" y1="19.5" x2="6.2" y2="17.8" />
      <line x1="17.8" y1="6.2" x2="19.5" y2="4.5" />
    </>
  ),
  moon: <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <ellipse cx="12" cy="12" rx="3.5" ry="8.5" />
      <line x1="3.5" y1="12" x2="20.5" y2="12" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2.4M12 18.1v2.4M4.6 7l2.1 1.2M17.3 15.8l2.1 1.2M3.5 12h2.4M18.1 12h2.4M4.6 17l2.1-1.2M17.3 8.2l2.1-1.2" />
    </>
  ),
  scan: (
    <>
      <path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8" />
      <path d="M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8" />
      <path d="M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16" />
      <path d="M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" />
      <line x1="4" y1="12" x2="20" y2="12" />
    </>
  ),
};
