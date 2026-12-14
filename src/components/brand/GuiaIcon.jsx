import React from "react";

export function GuiaIcon({ size = 24, label, ...props }) {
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
      <path d="M7 3.5h7l4 4v12.25a.75.75 0 0 1-.75.75H6.75a.75.75 0 0 1-.75-.75V4.5a1 1 0 0 1 1-1Z" />
      <path d="M14 3.5v4h4M9.25 12h5.5m-5.5 4h5.5" />
    </svg>
  );
}
