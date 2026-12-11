import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { HoneycombIcon } from './LogoMark';

interface TokenChipProps {
  value: string;
  tripped?: boolean;
  label?: string;
  size?: 'sm' | 'md';
  onClick?: () => void;
}

/**
 * Consistent honeytoken chip: monospace value with honey outline and honeycomb mark.
 * Shifts to crimson with a "Tripped" indicator when triggered.
 */
export const TokenChip: React.FC<TokenChipProps> = ({
  value,
  tripped = false,
  label,
  size = 'md',
  onClick,
}) => {
  const baseClasses =
    size === 'sm'
      ? 'px-2.5 py-1 text-[11px] gap-1.5'
      : 'px-3 py-1.5 text-xs sm:text-[13px] gap-2';

  const stateClasses = tripped
    ? 'border-[#E11D48]/60 bg-[#FFF1F2] dark:bg-[#E11D48]/14 text-[#9F1239] dark:text-[#FDA4AF] shadow-[0_0_0_2px_rgba(225,29,72,0.12)]'
    : 'border-[#D97706]/45 bg-[#FFFBEB] dark:bg-[#F59E0B]/10 text-[#171614] dark:text-[#F2F0EB]';

  const Tag = onClick ? 'button' : 'span';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`inline-flex items-center font-mono-code rounded-md border transition-colors duration-150 ${baseClasses} ${stateClasses} ${
        onClick
          ? 'cursor-pointer hover:bg-[#FEF3C7] dark:hover:bg-[#F59E0B]/18 focus-visible:outline-2 focus-visible:outline-[#D97706]'
          : ''
      }`}
    >
      {tripped ? (
        <AlertTriangle
          className="w-3.5 h-3.5 shrink-0 text-[#E11D48] dark:text-[#FB7185]"
          aria-hidden="true"
        />
      ) : (
        <HoneycombIcon
          size={13}
          className="shrink-0 text-[#B45309] dark:text-[#F59E0B]"
        />
      )}
      {label && (
        <span className="text-[11px] font-sans font-medium opacity-75">{label}:</span>
      )}
      <span className="tracking-tight break-all">{value}</span>
      {tripped ? (
        <span className="ml-1 px-1.5 py-0.5 text-[10px] font-sans font-semibold rounded bg-[#E11D48] text-white shrink-0">
          Tripped
        </span>
      ) : (
        <span className="ml-1 text-[10px] font-sans font-medium text-[#B45309] dark:text-[#FBBF24] shrink-0">
          Bait
        </span>
      )}
    </Tag>
  );
};
