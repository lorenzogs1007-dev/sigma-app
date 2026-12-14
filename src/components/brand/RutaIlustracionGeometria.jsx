import React from "react";

export function RutaIlustracionGeometria({ width = 180, label, style, ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      {...props}
      viewBox="0 0 180 140"
      style={{ display: "block", maxWidth: "100%", height: "auto", ...style }}
    >
      <rect x="14" y="9" width="152" height="122" rx="22" fill="#0d9488" opacity=".12" />
      <path d="M39 106 79 33l65 73Z" fill="#0d9488" opacity=".18" />
      <path d="M39 106 79 33v73Z" fill="#0d9488" opacity=".14" />
      <path d="M79 33v73" stroke="currentColor" strokeWidth="2" strokeDasharray="3 5" />
      <path d="M79 96h10v10M57 106a18 18 0 0 0-9.35-15.79" stroke="currentColor" strokeWidth="2" />
      <path d="M39 106 79 33l65 73Z" stroke="#0d9488" strokeWidth="3.5" />
      <g fill="#fff" stroke="#0d9488" strokeWidth="2.5">
        <circle cx="39" cy="106" r="3.5" />
        <circle cx="79" cy="33" r="3.5" />
        <circle cx="144" cy="106" r="3.5" />
      </g>
    </svg>
  );
}
