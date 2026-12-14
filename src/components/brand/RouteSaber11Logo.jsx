import React from "react";

export function RouteSaber11Logo({ size = 32, label, ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      {...props}
      viewBox="0 0 64 64"
    >
      <rect x="3" y="3" width="58" height="58" rx="16" fill="#7544df" />
      <g
        fill="none"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M17 18v28h30" />
        <path d="m24 37 8-8 6 4 9-11" />
      </g>
      <circle cx="47" cy="22" r="3.5" fill="#fff" />
    </svg>
  );
}
