import { CakeFlavor } from '../lib/types';

interface CakeIllustrationProps {
  flavor?: CakeFlavor;
  lit?: boolean;
  blownOut?: boolean;
  sliced?: boolean;
  interactive?: boolean;
  onCandleClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

const FLAVOR_STYLES: Record<
  CakeFlavor,
  { t1: string; t2: string; drip: string; sp1: string; sp2: string; sliceFill: string }
> = {
  strawberry: {
    t1: '#F7B3C6',
    t2: '#FFE1E9',
    drip: '#FFFFFF',
    sp1: '#E91E63',
    sp2: '#FFD93D',
    sliceFill: '#FCE4EC',
  },
  chocolate: {
    t1: '#4A2C2A',
    t2: '#6B403B',
    drip: '#2A1615',
    sp1: '#FFD93D',
    sp2: '#FF9EBB',
    sliceFill: '#8D5B4C',
  },
  vanilla: {
    t1: '#F5DFB0',
    t2: '#FFF3D6',
    drip: '#FFFFFF',
    sp1: '#D4941E',
    sp2: '#FF8FA3',
    sliceFill: '#FFF9EC',
  },
};

export function CakeIllustration({
  flavor = 'strawberry',
  lit = true,
  blownOut = false,
  sliced = false,
  interactive = false,
  onCandleClick,
  size = 'md',
}: CakeIllustrationProps) {
  const palette = FLAVOR_STYLES[flavor];
  const scaleClass =
    size === 'sm' ? 'scale-[0.58] -my-11' : size === 'lg' ? 'scale-[1.2] my-5' : 'scale-100';

  const Wrapper = interactive ? 'button' : 'div';

  return (
    <Wrapper
      {...(interactive
        ? {
            type: 'button' as const,
            onClick: onCandleClick,
            'aria-label': blownOut ? 'Relight birthday candle' : 'Blow out birthday candle',
          }
        : {})}
      className={`relative mx-auto block h-[236px] w-[200px] select-none ${scaleClass} ${
        interactive ? 'cursor-pointer focus-visible:rounded-2xl' : ''
      }`}
    >
      {/* Radial warm glow behind flame */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[150px] left-1/2 -ml-[65px] h-[130px] w-[130px] rounded-full transition-opacity duration-500 ${
          lit && !blownOut ? 'om-glow-pulse opacity-100' : 'opacity-0'
        }`}
        style={{
          background: 'radial-gradient(circle, rgb(255 196 110 / 0.45), transparent 65%)',
        }}
      />

      {/* Rising smoke puffs when blown out */}
      {blownOut && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0">
          <i className="om-smoke-puff absolute bottom-[186px] left-1/2 -ml-[5px] h-[10px] w-[10px] rounded-full bg-[#8C8CA0]/45" />
          <i
            className="om-smoke-puff absolute bottom-[186px] left-1/2 -ml-[5px] h-[10px] w-[10px] rounded-full bg-[#8C8CA0]/40"
            style={{ animationDelay: '180ms' }}
          />
          <i
            className="om-smoke-puff absolute bottom-[186px] left-1/2 -ml-[5px] h-[10px] w-[10px] rounded-full bg-[#8C8CA0]/35"
            style={{ animationDelay: '360ms' }}
          />
        </span>
      )}

      {/* Flame */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[180px] left-1/2 -ml-[8px] h-[27px] w-[16px] transition-all duration-300 ${
          lit && !blownOut ? 'om-flame scale-100 opacity-100' : 'scale-0 opacity-0'
        }`}
      />

      {/* Wick */}
      <span
        aria-hidden="true"
        className="absolute bottom-[181px] left-1/2 -ml-[1px] h-[5px] w-[2px] rounded-full bg-[#2E242B]"
      />

      {/* Striped candle */}
      <span
        aria-hidden="true"
        className="om-candle-stripe absolute bottom-[134px] left-1/2 -ml-[5px] h-[48px] w-[10px] rounded-[2px] shadow-xs"
      />

      {/* Top tier */}
      <span
        aria-hidden="true"
        className="om-tier-scallop absolute bottom-[80px] left-1/2 h-[56px] w-[122px] -translate-x-1/2 overflow-hidden rounded-[12px_12px_6px_6px] shadow-xs"
        style={
          {
            backgroundColor: palette.t2,
            '--drip': palette.drip,
            '--sp1': palette.sp1,
            '--sp2': palette.sp2,
          } as React.CSSProperties
        }
      />

      {/* Bottom tier */}
      <span
        aria-hidden="true"
        className="om-tier-scallop absolute bottom-[10px] left-1/2 h-[72px] w-[172px] -translate-x-1/2 overflow-hidden rounded-[12px_12px_6px_6px] shadow-xs"
        style={
          {
            backgroundColor: palette.t1,
            '--drip': palette.drip,
            '--sp1': palette.sp1,
            '--sp2': palette.sp2,
          } as React.CSSProperties
        }
      >
        {sliced && (
          <span
            className="absolute top-[16px] right-[26px] bottom-0 w-[26px] origin-bottom-left -skew-x-6 border-l-2 border-[#1A1A2E]/20 transition-transform duration-500"
            style={{ backgroundColor: palette.sliceFill }}
          />
        )}
      </span>

      {/* Floating cut slice indicator */}
      {sliced && (
        <span
          aria-hidden="true"
          className="om-pop absolute -right-2 bottom-[14px] flex h-[44px] w-[36px] flex-col justify-end overflow-hidden rounded-t-md rounded-br-sm border border-[#F5DDE5] shadow-md"
          style={{ backgroundColor: palette.t1 }}
        >
          <span className="h-[10px] w-full" style={{ backgroundColor: palette.drip }} />
          <span className="h-[8px] w-full" style={{ backgroundColor: palette.sliceFill }} />
          <span className="h-[12px] w-full" style={{ backgroundColor: palette.t2 }} />
          <span className="h-[14px] w-full" style={{ backgroundColor: palette.t1 }} />
        </span>
      )}

      {/* Ceramic plate */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[18px] rounded-full bg-white"
        style={{ boxShadow: '0 8px 14px -6px rgb(194 24 91 / 0.3)' }}
      />
    </Wrapper>
  );
}
