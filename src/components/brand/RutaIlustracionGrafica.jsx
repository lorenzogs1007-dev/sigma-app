import React from "react";

export function RutaIlustracionGrafica({ width = 180, label, style, ...props }) {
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
      <rect x="14" y="9" width="152" height="122" rx="22" fill="#2563eb" opacity=".12" />
      <path
        d="M37 48h112M37 68h112M37 88h112M64 31v77m27-77v77m27-77v77m27-77v77"
        stroke="currentColor"
        strokeOpacity=".17"
        strokeWidth="1"
      />
      <path d="M44 94 68 76l23 10 24-34 27-14v70H44Z" fill="#2563eb" opacity=".16" />
      <path d="M37 31v77h112m-116-73 4-4 4 4m104 69 4 4-4 4" stroke="currentColor" strokeWidth="2" />
      <path d="M44 94 68 76l23 10 24-34 27-14" stroke="#2563eb" strokeWidth="3.5" />
      <g fill="#fff" stroke="#2563eb" strokeWidth="2.5">
        <circle cx="44" cy="94" r="3" />
        <circle cx="68" cy="76" r="3" />
        <circle cx="91" cy="86" r="3" />
        <circle cx="115" cy="52" r="3" />
        <circle cx="142" cy="38" r="3.75" />
      </g>
    </svg>
  );
}
