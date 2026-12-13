/**
 * Ilustraciones SVG temáticas rescatadas de SIGMA (sigma, cosmic, nature)
 */
export default function ThemeArtSvg({ variant = 'sigma', className = '' }) {
  if (variant === 'cosmic') {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420" fill="none" className={className} aria-hidden="true">
        <g fill="#9c83cf" opacity=".18">
          <ellipse cx="-3" cy="63" rx="98" ry="85" />
          <ellipse cx="409" cy="271" rx="100" ry="108" />
        </g>
        <g transform="translate(331 64)">
          <circle r="23" fill="#7564a2" opacity=".65" />
          <ellipse rx="38" ry="10" transform="rotate(-27)" stroke="#c1b2ea" strokeWidth="2.3" />
          <path d="M-20-8q20 15 38 8" stroke="#9481c2" strokeWidth="2" opacity=".8" />
        </g>
        <g fill="#f5c878">
          <path d="M55 120l5 15 15 5-15 5-5 15-5-15-15-5 15-5z" />
          <path d="M347 319l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" opacity=".84" />
          <circle cx="95" cy="47" r="3" />
          <circle cx="311" cy="153" r="3.5" />
          <circle cx="51" cy="283" r="2.5" />
        </g>
        <g fill="#d9cff6" opacity=".73">
          <circle cx="29" cy="37" r="1.5" />
          <circle cx="369" cy="192" r="2" />
          <circle cx="93" cy="351" r="1.5" />
          <circle cx="354" cy="389" r="1.5" />
          <circle cx="74" cy="215" r="1.5" />
        </g>
        <g transform="translate(58 366)" stroke="#b5a3e2" strokeWidth="1.6" opacity=".55">
          <circle r="13" />
          <ellipse rx="23" ry="5" transform="rotate(30)" />
        </g>
      </svg>
    );
  }

  if (variant === 'nature') {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420" fill="none" className={className} aria-hidden="true">
        <g fill="#86ad75" opacity=".22">
          <ellipse cx="-5" cy="27" rx="109" ry="67" />
          <ellipse cx="403" cy="265" rx="85" ry="91" />
        </g>
        <g stroke="#87aa77" strokeWidth="2" strokeLinejoin="round" fill="#6d996e" opacity=".88">
          <path d="M39 85l24-39 24 39H75l18 26H32l19-26z" />
          <path d="M63 111v13" strokeWidth="4" />
          <path d="M318 256l19-32 19 32h-10l15 22h-48l15-22z" />
          <path d="M337 278v10" strokeWidth="4" />
          <path d="M26 322l13-23 14 23h-7l10 17H22l10-17z" />
          <path d="M39 339v9" strokeWidth="3" />
        </g>
        <g fill="#c4ad72" opacity=".76">
          <circle cx="93" cy="135" r="3" />
          <circle cx="103" cy="143" r="2" />
          <circle cx="315" cy="302" r="3" />
        </g>
      </svg>
    );
  }

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420" fill="none" className={className} aria-hidden="true">
      <g fill="#9876c5" opacity=".2">
        <ellipse cx="4" cy="50" rx="91" ry="68" />
        <ellipse cx="402" cy="265" rx="84" ry="98" />
      </g>
      <g transform="translate(56 110) rotate(-12)">
        <rect x="-20" y="-17" width="40" height="40" rx="10" fill="#8056ad" opacity=".4" />
        <rect x="-20" y="-22" width="40" height="40" rx="10" fill="#e4bd6c" />
        <path d="m0-11 10 18h-20z" stroke="#79511b" strokeWidth="3" strokeLinejoin="round" />
      </g>
      <g transform="translate(342 166)" opacity=".64" stroke="#a18acb" strokeWidth="3.5" strokeLinecap="round">
        <path d="M-12-8h24M-6-7v16M7-7v12q0 5 5 3" />
      </g>
      <g transform="translate(43 330)" opacity=".45" stroke="#a18acb" strokeWidth="2">
        <rect x="-13" y="-13" width="26" height="26" rx="5" transform="rotate(25)" />
        <circle r="4" />
      </g>
    </svg>
  );
}
