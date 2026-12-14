import React from "react";

export function RouteLecturaLogo({ size = 32, label, ...props }) {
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
      <rect x="3" y="3" width="58" height="58" rx="16" fill="#2563eb" />
      <g
        fill="none"
        stroke="#fff"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M32 24c-4-4-10-5-16-4v23c6-1 12 0 16 4 4-4 10-5 16-4V20c-6-1-12 0-16 4v23"
          strokeWidth="4"
        />
        <path d="M22 29l4 1m12 0 4-1m-20 7 4 1m12 0 4-1" strokeWidth="3" />
      </g>
    </svg>
  );
}
