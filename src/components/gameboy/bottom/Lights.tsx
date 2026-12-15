'use client';

import Image from 'next/image';
import { useIsValidPath } from '@/hooks/useIsValidPath';

export default function Lights() {
  const lights = useIsValidPath() ? 'GreenLights' : 'RedLights';

  return (
    <div className="flex h-full w-[5%] justify-end overflow-x-hidden">
      <Image
        src={`/assets/SVG/${lights}.svg`}
        alt=""
        aria-hidden="true"
        className="relative right-[-21%] h-[15%] w-full sm:right-[-30%] md:right-[-21%]"
        width={100}
        height={100}
        unoptimized
      />
    </div>
  );
}
