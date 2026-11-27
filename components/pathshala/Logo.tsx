import React from "react";

export interface LogoProps {
  size?: "sm" | "md" | "lg";
  withText?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 24, text: "text-lg", gap: "gap-2" },
  md: { icon: 32, text: "text-2xl", gap: "gap-2.5" },
  lg: { icon: 44, text: "text-3xl", gap: "gap-3" },
};

/**
 * Pathshala Logo
 * An inline SVG mark featuring an open book with a rising saffron-gold spark/star,
 * accented with pedagogical teal, paired with the wordmark "Pathshala".
 */
export const Logo: React.FC<LogoProps> = ({
  size = "md",
  withText = true,
  className = "",
}) => {
  const conf = SIZE_MAP[size] || SIZE_MAP.md;

  return (
    <div className={`inline-flex items-center ${conf.gap} select-none ${className}`}>
      <svg
        width={conf.icon}
        height={conf.icon}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <defs>
          {/* Saffron spark gradient */}
          <linearGradient id="pathshala-spark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(38 95% 62%)" />
            <stop offset="100%" stopColor="hsl(32 92% 48%)" />
          </linearGradient>

          {/* Book left wing gradient */}
          <linearGradient id="pathshala-book-left" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(178 78% 46%)" />
            <stop offset="100%" stopColor="hsl(224 45% 24%)" />
          </linearGradient>

          {/* Book right wing gradient */}
          <linearGradient id="pathshala-book-right" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(38 92% 52%)" />
            <stop offset="100%" stopColor="hsl(224 45% 24%)" />
          </linearGradient>

          {/* Glow filter */}
          <filter id="pathshala-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Ambient aura glow behind the star */}
        <circle cx="24" cy="15" r="9" fill="hsl(38 92% 52% / 0.22)" filter="url(#pathshala-glow)" />

        {/* Book Spine / Central Node */}
        <path
          d="M24 23V39"
          stroke="hsl(210 25% 96% / 0.4)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Open Book: Left Page (Teal Accent) */}
        <path
          d="M24 37C18 34 11 35 6 38V23C11 20 18 19 24 22V37Z"
          fill="url(#pathshala-book-left)"
          fillOpacity="0.85"
          stroke="hsl(178 78% 46%)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Open Book: Right Page (Saffron Accent) */}
        <path
          d="M24 37C30 34 37 35 42 38V23C37 20 30 19 24 22V37Z"
          fill="url(#pathshala-book-right)"
          fillOpacity="0.85"
          stroke="hsl(38 92% 52%)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Inner Page lines */}
        <path
          d="M10 26C14 24 18 24 21 25"
          stroke="hsl(210 25% 98% / 0.6)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M10 30C14 28 18 28 21 29"
          stroke="hsl(210 25% 98% / 0.4)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M38 26C34 24 30 24 27 25"
          stroke="hsl(210 25% 98% / 0.6)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M38 30C34 28 30 28 27 29"
          stroke="hsl(210 25% 98% / 0.4)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Rising Saffron Spark / 4-Point Star */}
        <path
          d="M24 5L26 12L33 14L26 16L24 23L22 16L15 14L22 12L24 5Z"
          fill="url(#pathshala-spark)"
          filter="url(#pathshala-glow)"
        />

        {/* Star Center Bright Core */}
        <circle cx="24" cy="14" r="1.5" fill="#FFFFFF" />

        {/* Small pedagogical secondary spark / teal particle */}
        <circle cx="35" cy="8" r="1.25" fill="hsl(178 78% 56%)" />
        <circle cx="13" cy="9" r="1" fill="hsl(38 95% 68%)" />
      </svg>

      {withText && (
        <span
          className={`font-display font-bold tracking-tight text-foreground ${conf.text}`}
          style={{ fontFamily: "'Baloo 2', var(--font-sans)" }}
        >
          Path<span className="text-primary">shala</span>
        </span>
      )}
    </div>
  );
};

export default Logo;
