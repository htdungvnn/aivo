export type LandingIconName =
  | "sparkles"
  | "arrow"
  | "calendar"
  | "camera"
  | "chart"
  | "plate"
  | "check"
  | "shield"
  | "person"
  | "walk"
  | "menu"
  | "close"
  | "chevron"
  | "volume"
  | "pause";

const paths: Record<LandingIconName, string> = {
  sparkles:
    "m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3L12 3ZM20 2v4M18 4h4",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  calendar:
    "M7 2v4M17 2v4M3 9h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2ZM7 13h1m3 0h1m3 0h1M7 17h1m3 0h1m3 0h1",
  camera: "M8 6 10 3h4l2 3h5v14H3V6h5ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  chart: "M3 3v18h18M7 16v-4m5 4V9m5 7V5M5 9l5-4 5 2 5-5",
  plate: "M7 3v7m-3-7v5a3 3 0 0 0 6 0V3M7 11v10M19 3c-3 2-4 6-4 9h4m0-9v18",
  check: "m7 12 3 3 7-7",
  shield: "m12 2 9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V6l9-4Zm-4 10 3 3 5-6",
  person: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 22v-3a8 8 0 0 1 16 0v3",
  walk: "M15 4a1 1 0 1 0 0 .1M10 21l2-6-3-3 3-5 3 5 4 2M5 14l4-2M12 15l5 6",
  menu: "M4 6h16M4 12h16M4 18h16",
  close: "m6 6 12 12M18 6 6 18",
  chevron: "m6 9 6 6 6-6",
  volume: "m11 4-6 5H2v6h3l6 5V4Zm4 4a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14",
  pause: "M8 4v16M16 4v16",
};

export function LandingIcon({
  name,
  className = "",
}: {
  name: LandingIconName;
  className?: string;
}) {
  return (
    <svg
      className={`lp-icon w-6 h-6 shrink-0 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {name === "check" && <circle cx="12" cy="12" r="9" />}
      <path d={paths[name]} />
    </svg>
  );
}
