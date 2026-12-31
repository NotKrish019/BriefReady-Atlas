const PATHS = {
  search: "M4 10.5a6.5 6.5 0 1 0 13 0 6.5 6.5 0 1 0-13 0M15.5 15.5 21 21",
  chat: "M4 5h16v11H11l-5 4v-4H4zM9.5 10.5h5",
  document: "M6 4h12v17H6zM9 9h6M9 13h6M9 17h3",
  list: "M3 7l2 2 3-4M3 16l2 2 3-4M12 7h9M12 16h9",
  check: "M5 13l5 5L20 7",
  down: "M12 5v14M6 13l6 6 6-6",
  pencil: "M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4",
  question: "M8.5 9a3.5 3.5 0 1 1 5.6 2.8c-1.4 1-2.1 1.7-2.1 3.2M12 19.2v.1",
  play: "M8 5l11 7-11 7z",
  wave: "M3 14c3-6 6-6 9-2s6 4 9-2",
  cross: "M6 6l12 12M18 6 6 18",
  clipboard: "M8 5H5v16h14V5h-3M9 3h6v4H9zM9 12h6M9 16h4",
  lock: "M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3",
  swap: "M4 8h14l-4-4M20 16H6l4 4",
  hourglass: "M6 3h12M6 21h12M7 3c0 5 4 6 4 9s-4 4-4 9M17 3c0 5-4 6-4 9s4 4 4 9",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
};

export type IconName = keyof typeof PATHS;

/** Decoration only, so screen readers skip it. Always put words beside it. */
export function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`shrink-0 fill-none stroke-current ${className}`}
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
