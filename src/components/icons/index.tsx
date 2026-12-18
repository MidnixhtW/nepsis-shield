import type { SVGProps } from "react";

/*
  The app's own control glyphs. Drawn on a 24 grid with square ends and
  sharp joins, so they read as printed marks next to the type. They size
  to the surrounding text (1em) unless a size is given.
*/

export type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };

function make(paths: React.ReactNode, displayName: string, filled = false) {
  const Icon = ({ size = "1em", strokeWidth = 1.75, ...rest }: IconProps) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
      strokeWidth={strokeWidth}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {paths}
    </svg>
  );
  Icon.displayName = displayName;
  return Icon;
}

export const Play = make(<path d="M7 4.5v15L19.5 12z" />, "Play", true);
export const Pause = make(
  <>
    <path d="M6.5 4.5h3.5v15H6.5z" />
    <path d="M14 4.5h3.5v15H14z" />
  </>,
  "Pause",
  true,
);
export const Stop = make(<path d="M6 6h12v12H6z" />, "Stop", true);
export const SkipBack = make(
  <>
    <path d="M18 5v14L8 12z" fill="currentColor" stroke="none" />
    <path d="M6 5v14" />
  </>,
  "SkipBack",
);
export const SkipForward = make(
  <>
    <path d="M6 5v14l10-7z" fill="currentColor" stroke="none" />
    <path d="M18 5v14" />
  </>,
  "SkipForward",
);

export const ChevronDown = make(<path d="M6 9l6 6 6-6" />, "ChevronDown");
export const ChevronUp = make(<path d="M6 15l6-6 6 6" />, "ChevronUp");
export const ChevronLeft = make(<path d="M15 6l-6 6 6 6" />, "ChevronLeft");
export const ChevronRight = make(<path d="M9 6l6 6-6 6" />, "ChevronRight");
export const ArrowLeft = make(<path d="M19 12H6M11 6l-6 6 6 6" />, "ArrowLeft");
export const ArrowRight = make(<path d="M5 12h13M13 6l6 6-6 6" />, "ArrowRight");
/** Leaves the app: a short arrow out of a corner. */
export const ExternalLink = make(<path d="M9 5h10v10M19 5L6 18" />, "ExternalLink");

export const Close = make(<path d="M6 6l12 12M18 6L6 18" />, "Close");
export const Check = make(<path d="M4.5 12.5l5 5 10-11" />, "Check");
export const Plus = make(<path d="M12 5v14M5 12h14" />, "Plus");
export const Minus = make(<path d="M5 12h14" />, "Minus");
export const Menu = make(<path d="M4 7h16M4 12h16M4 17h16" />, "Menu");
export const More = make(
  <>
    <path d="M5 11h2v2H5zM11 11h2v2h-2zM17 11h2v2h-2z" fill="currentColor" />
  </>,
  "More",
);

export const Reset = make(<path d="M4.5 5v5h5M5 10a7.5 7.5 0 1 1-.5 4" />, "Reset");
export const Refresh = make(
  <path d="M19.5 5v5h-5M19 10a7.5 7.5 0 1 0 .5 4" />,
  "Refresh",
);
export const Trash = make(
  <path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6" />,
  "Trash",
);
export const Copy = make(<path d="M8 8h11v11H8zM5 15V5h10" />, "Copy");
export const Share = make(<path d="M12 3.5v11M7.5 8L12 3.5 16.5 8M5 12v8h14v-8" />, "Share");
export const Download = make(<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14" />, "Download");
export const Upload = make(<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 19.5h14" />, "Upload");
export const Printer = make(
  <path d="M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z" />,
  "Printer",
);
export const Send = make(<path d="M4 11.5L20 4l-6.5 16-2.5-6.5z" />, "Send");
export const LinkIcon = make(
  <path d="M10 14l4-4M8.5 11.5L6 14a3 3 0 0 0 4 4l2.5-2.5M15.5 12.5L18 10a3 3 0 0 0-4-4l-2.5 2.5" />,
  "Link",
);

export const Search = make(<path d="M10.5 4.5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l5 5" />, "Search");
export const Volume = make(
  <>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
    <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
  </>,
  "Volume",
);
export const Mic = make(
  <path d="M9.5 4h5v9h-5zM6 11a6 6 0 0 0 12 0M12 17v3.5" />,
  "Mic",
);
export const MicOff = make(
  <path d="M9.5 4h5v9h-5zM6 11a6 6 0 0 0 12 0M12 17v3.5M4 4l16 16" />,
  "MicOff",
);

export const Sun = make(
  <>
    <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" />
    <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3L7 7M17 17l1.7 1.7M5.3 18.7L7 17M17 7l1.7-1.7" />
  </>,
  "Sun",
);
export const Moon = make(<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" />, "Moon");
export const Star = make(
  <path d="M12 3.5l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6-4.5-4.1 6-.7z" />,
  "Star",
);
/* Outline by default; pass fill="currentColor" to show it set. */
export const Bookmark = make(<path d="M6.5 3.5h11v17L12 16l-5.5 4.5z" />, "Bookmark");
export const Eye = make(
  <>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
    <path d="M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" />
  </>,
  "Eye",
);
export const EyeOff = make(
  <>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
    <path d="M4 4l16 16" />
  </>,
  "EyeOff",
);
export const Lock = make(<path d="M5.5 11h13v9.5h-13zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11" />, "Lock");
export const Bell = make(
  <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4" />,
  "Bell",
);
export const Clock = make(
  <>
    <path d="M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z" />
    <path d="M12 7.5V12l3 2" />
  </>,
  "Clock",
);
export const Calendar = make(
  <path d="M4.5 6h15v14h-15zM4.5 10h15M8.5 3.5V7M15.5 3.5V7" />,
  "Calendar",
);
export const CalendarAdd = make(
  <path d="M4.5 6h15v14h-15zM4.5 10h15M8.5 3.5V7M15.5 3.5V7M12 12.5v5M9.5 15h5" />,
  "CalendarAdd",
);
export const Sliders = make(
  <path d="M4 7h9M17 7h3M4 17h3M11 17h9M13 4.5v5M7 14.5v5" />,
  "Sliders",
);
export const MapPin = make(
  <>
    <path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" />
    <path d="M12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" />
  </>,
  "MapPin",
);
export const Phone = make(
  <path d="M5 4h4l1.5 4.5-2.5 1.5a11 11 0 0 0 6 6l1.5-2.5L20 15v4a1.5 1.5 0 0 1-1.5 1.5A16 16 0 0 1 3.5 5.5 1.5 1.5 0 0 1 5 4z" />,
  "Phone",
);
export const Offline = make(
  <path d="M2.5 9a14 14 0 0 1 19 0M6 12.5a9 9 0 0 1 12 0M9.5 16a4 4 0 0 1 5 0M12 19.5h.01M4 4l16 16" />,
  "Offline",
);
export const TextSize = make(<path d="M4 18L9 6l5 12M5.7 14h6.6M15 18l3-7 3 7M15.9 16h4.2" />, "TextSize");

/** A slow spinner for waiting states. */
export const Spinner = make(<path d="M12 3.5a8.5 8.5 0 1 1-8.5 8.5" />, "Spinner");
