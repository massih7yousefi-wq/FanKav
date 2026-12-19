interface Props {
  size?: number
  className?: string
}

export function FanKavLogo({ size = 40, className }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="FanKav Logo"
    >
      <defs>
        <linearGradient
          id="fk-bg"
          x1="8"
          y1="5"
          x2="56"
          y2="59"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#60A5FA" />
          <stop offset="0.5" stopColor="#3B82F6" />
          <stop offset="1" stopColor="#1E40AF" />
        </linearGradient>

        <linearGradient
          id="fk-line"
          x1="20"
          y1="16"
          x2="46"
          y2="49"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#BFDBFE" />
        </linearGradient>

        <filter
          id="fk-shadow"
          x="-30%"
          y="-30%"
          width="160%"
          height="160%"
        >
          <feDropShadow
            dx="0"
            dy="3"
            stdDeviation="3"
            floodColor="#1E3A8A"
            floodOpacity="0.3"
          />
        </filter>
      </defs>

      <circle
        cx="32"
        cy="32"
        r="29"
        fill="url(#fk-bg)"
        filter="url(#fk-shadow)"
      />

      <circle
        cx="32"
        cy="32"
        r="28.5"
        stroke="white"
        strokeOpacity="0.25"
        strokeWidth="1"
      />

      <path
        d="M32 15.5 L48 44.5 Q49 47 46 47 H18 Q15 47 16 44.5 Z"
        stroke="url(#fk-line)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      <path
        d="M32 25 L41.5 41 H22.5 Z"
        stroke="white"
        strokeOpacity="0.45"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      <circle
        cx="32"
        cy="15.5"
        r="2.2"
        fill="white"
      />

      <circle
        cx="32"
        cy="15.5"
        r="4"
        fill="white"
        fillOpacity="0.12"
      />
    </svg>
  )
}
