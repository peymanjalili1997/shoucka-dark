import React, { useId } from 'react';

interface ShouckaLogoProps {
  compact?: boolean;
  className?: string;
}

export const ShouckaLogo: React.FC<ShouckaLogoProps> = ({ compact = false, className = '' }) => {
  const rawId = useId();
  const gradientId = `shoucka-gold-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const strokeUrl = `url(#${gradientId})`;

  return (
  <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
    <svg
      viewBox="0 0 44 48"
      fill="none"
      aria-hidden="true"
      className={compact ? 'w-8 h-9 shrink-0' : 'w-9 h-10 sm:w-10 sm:h-11 shrink-0'}
    >
      <defs>
        <linearGradient id={gradientId} x1="4" y1="2" x2="40" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0D075" />
          <stop offset="55%" stopColor="#CFA649" />
          <stop offset="100%" stopColor="#966D19" />
        </linearGradient>
      </defs>
      <path
        d="M6 6H38V23C38 33.8 30.8 41.2 22 44.5C13.2 41.2 6 33.8 6 23V6Z"
        stroke={strokeUrl}
        strokeWidth="2.4"
        fill="#1D1A16"
      />
      <path
        d="M22 10V40"
        stroke={strokeUrl}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M22 25C16.5 22.8 12.2 18.8 10 13.5"
        stroke={strokeUrl}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M22 19.5C27.2 17.5 31 14 33.5 9.5"
        stroke={strokeUrl}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M22 33C16.8 31 12.8 27.6 10.6 22.8"
        stroke={strokeUrl}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M22 28.5C27.5 26.8 31.8 23.2 34.4 18.5"
        stroke={strokeUrl}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
    <span className="flex flex-col leading-none text-right">
      <span
        className={
          compact
            ? 'text-base font-black tracking-tight text-[#F5F2EB]'
            : 'text-lg sm:text-xl font-black tracking-tight text-[#F5F2EB]'
        }
      >
        شوکا
      </span>
      <span
        dir="ltr"
        className={
          compact
            ? 'text-[9px] font-bold tracking-[0.22em] text-[#DFC27D] mt-0.5 uppercase'
            : 'text-[10px] font-bold tracking-[0.24em] text-[#DFC27D] mt-1 uppercase'
        }
      >
        Shoucka
      </span>
    </span>
  </span>
  );
};
