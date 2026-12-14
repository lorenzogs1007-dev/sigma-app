import React from "react";

export function RouteCienciasLogo({ size = 32, label, ...props }) {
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
      <rect x="3" y="3" width="58" height="58" rx="16" fill="#0d9488" />
      <g fill="none" stroke="#fff" strokeWidth="3.5">
        <ellipse cx="32" cy="32" rx="19" ry="9" transform="rotate(45 32 32)" />
        <ellipse cx="32" cy="32" rx="19" ry="9" transform="rotate(-45 32 32)" />
      </g>
      <circle cx="32" cy="32" r="3.5" fill="#fff" />
    </svg>
  );
}
