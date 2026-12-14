import React from "react";

export function AnaliticaIcon({ size = 24, label, ...props }) {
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
      <path d="M4.5 4v15.5H20" />
      <path d="M9 15.5v-4m4.5 4V7m4.5 8.5v-6" />
    </svg>
  );
}
