import React from "react";

export function RachaIcon({ size = 24, label, ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      {...props}
      viewBox="0 0 24 24"
    >
      <path d="M12.75 3.5c.35 3.35 2.3 4.7 4 6.55 1.2 1.3 1.75 2.62 1.75 4.2a6.5 6.5 0 0 1-13 0c0-1.54.65-3.1 1.85-4.34.27 1.48 1.19 2.34 2.38 2.72-.86-3.35.52-6.3 3.02-9.13Z" />
    </svg>
  );
}
