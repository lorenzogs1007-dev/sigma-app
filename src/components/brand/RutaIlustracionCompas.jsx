import React from "react";

export function RutaIlustracionCompas({ width = 180, label, style, ...props }) {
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
      <rect x="14" y="9" width="152" height="122" rx="22" fill="#7544df" opacity=".12" />
      <circle
        cx="71"
        cy="87"
        r="39"
        stroke="#7544df"
        strokeWidth="2"
        strokeDasharray="2 5"
      />
      <path d="M71 87h39" stroke="currentColor" strokeOpacity=".55" strokeWidth="1.5" />
      <circle cx="71" cy="87" r="2.5" fill="currentColor" />
      <path d="M91 29 74 78m17-49 9 28" stroke="#7544df" strokeWidth="7" />
      <path d="m74 78-3 9m10-34h18" stroke="currentColor" strokeWidth="2" />
      <g transform="translate(91 29) rotate(-18)">
        <rect x="-5" y="21" width="10" height="32" rx="2" fill="#7544df" />
        <path d="M0 29v16" stroke="#e9ddff" strokeWidth="2" />
        <path d="M-5 51H5L0 61Z" fill="#7544df" />
        <path d="m-2 57 2 4 2-4Z" fill="currentColor" />
      </g>
      <circle cx="91" cy="29" r="9" fill="#7544df" />
      <circle cx="91" cy="29" r="3" fill="#e9ddff" />
    </svg>
  );
}
