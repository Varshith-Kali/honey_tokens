import React from 'react';

interface LogoMarkProps {
  className?: string;
  size?: number;
}

export const LogoMark: React.FC<LogoMarkProps> = ({ className = '', size = 28 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer Vault Honeycomb Hexagon */}
      <path
        d="M16 2.5L27.69 9.25V22.75L16 29.5L4.31 22.75V9.25L16 2.5Z"
        stroke="#D97706"
        strokeWidth="2"
        fill="#F59E0B"
        fillOpacity="0.14"
      />
      {/* Inner Hex Cell / Vault Core */}
      <path
        d="M16 8L22.06 11.5V18.5L16 22L9.94 18.5V11.5L16 8Z"
        stroke="#D97706"
        strokeWidth="1.6"
      />
      {/* Precision Tripwire Bars */}
      <line x1="13" y1="13.5" x2="19" y2="13.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="12.5" y1="16.2" x2="19.5" y2="16.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      {/* Active Crimson Tripwire Pin */}
      <path d="M16 22V25.5" stroke="#E11D48" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
};

export const HoneycombIcon: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 14,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M8 1.5L13.63 4.75V11.25L8 14.5L2.37 11.25V4.75L8 1.5Z"
      stroke="currentColor"
      strokeWidth="1.5"
      fill="currentColor"
      fillOpacity="0.18"
    />
  </svg>
);
