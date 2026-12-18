interface BrandMarkProps {
  inverted?: boolean;
  size?: 'sm' | 'md';
  showWordmark?: boolean;
}

export function BrandMark({ inverted = false, size = 'md', showWordmark = true }: BrandMarkProps) {
  const iconDim = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  return (
    <span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap">
      <svg
        viewBox="0 0 36 36"
        className={`${iconDim} shrink-0`}
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="32"
          height="32"
          rx="10"
          fill={inverted ? '#2A2A44' : '#FFF5F7'}
          stroke={inverted ? '#434366' : '#FFD1DC'}
          strokeWidth="1.4"
        />
        <rect x="6.5" y="13" width="23" height="15.5" rx="3" fill="#E91E63" />
        <path
          d="M8 14.5 18 22l10-7.5"
          fill="none"
          stroke="#FFF9FB"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M18 11.4c-1-1.9-3.7-2-4.2-.2-.5 1.6 1.3 3.1 4.2 4.7 2.9-1.6 4.7-3.1 4.2-4.7-.5-1.8-3.2-1.7-4.2.2Z"
          fill="#FFD1DC"
        />
      </svg>
      {showWordmark && (
        <span
          className={`font-sans text-[21px] leading-none font-bold tracking-[-0.02em] whitespace-nowrap ${
            inverted ? 'text-white' : 'text-[#1A1A2E]'
          }`}
        >
          Our<span className="text-[#E91E63]">Moments</span>
        </span>
      )}
    </span>
  );
}
