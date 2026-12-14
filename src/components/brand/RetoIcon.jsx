import React from "react";

export function RetoIcon({ size = 24, label, ...props }) {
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
      <path d="m12 3.75 2.6 5.25 5.8.85-4.2 4.1.99 5.78L12 17l-5.19 2.73.99-5.78-4.2-4.1 5.8-.85L12 3.75Z" />
    </svg>
  );
}
