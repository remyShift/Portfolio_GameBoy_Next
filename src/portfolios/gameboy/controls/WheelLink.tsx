import { useLocale } from '@/language/useLanguage';
import { addressOf } from '@/lib/addresses';
import { useObservable } from '@/scene/useObservable';
import type { GameBoy } from '../gameBoy';
import { WHEEL_ICON, WHEEL_ICON_HEIGHT, WHEEL_ICON_WIDTH } from '../wheelIcon';
import { FOCUS_RING } from './styles';

interface WheelLinkProps {
  gameBoy: GameBoy;
  label: string;
}

/** Leads to the other portfolios while the console is closed. Once it opens, the cartridges come there, and its menu has the same. */
export default function WheelLink({ gameBoy, label }: WheelLinkProps) {
  const isOpen = useObservable(gameBoy.isScreenInSight);
  const locale = useLocale();

  return (
    <a
      href={addressOf('wheel', locale)}
      draggable={false}
      className={`absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] flex w-22 touch-manipulation flex-col items-center gap-2 rounded-lg p-1 text-center text-[0.625rem] leading-normal duration-300 select-none [-webkit-touch-callout:none] motion-safe:transition-[opacity,visibility] ${FOCUS_RING} ${isOpen ? 'invisible opacity-0' : ''}`}
    >
      <span className="border-3 border-current bg-[#fff4e6] p-1.5">
        <PixelWheel />
      </span>
      {label}
    </a>
  );
}

const PIXEL = 3;

function PixelWheel() {
  return (
    <svg
      aria-hidden="true"
      shapeRendering="crispEdges"
      width={WHEEL_ICON_WIDTH * PIXEL}
      height={WHEEL_ICON_HEIGHT * PIXEL}
      viewBox={`0 0 ${WHEEL_ICON_WIDTH} ${WHEEL_ICON_HEIGHT}`}
    >
      {WHEEL_ICON.map(({ x, y, isBright }) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width="1"
          height="1"
          className={isBright ? 'fill-[#c22b3a]' : 'fill-current'}
        />
      ))}
    </svg>
  );
}
