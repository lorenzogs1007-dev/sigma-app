import React from "react";

export function SigmaLogo({ size = 32, label, ...props }) {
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
      <path
        d="M43 19H21l12 13-12 13h16l7-7"
        fill="none"
        stroke="#fff"
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
