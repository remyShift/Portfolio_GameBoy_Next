import Image from 'next/image';
import LightButton from './LightButton';
import SelectStart from './SelectStart';
import Lights from './Lights';

export default function Buttons() {
  return (
    <div className="flex h-[95%] w-full flex-row">
      <div className="flex h-full w-[30%] items-center justify-center">
        <Image
          src="/assets/SVG/Arrow.svg"
          alt=""
          aria-hidden="true"
          className="mb-24 ml-12 w-[85%] max-w-[350px] min-w-[100px] sm:w-full md:ml-24 md:min-w-[190px]"
          width={350}
          height={350}
          priority
          style={{ height: 'auto' }}
          unoptimized
        />
      </div>
      <div className="space-between flex h-full w-[40%] flex-col items-center">
        <LightButton />
        <SelectStart />
      </div>
      <div className="flex h-full w-[25%] items-center justify-center">
        <Image
          src="/assets/SVG/AB.svg"
          alt=""
          aria-hidden="true"
          className="mr-4 mb-24 w-[120px] max-w-[350px] sm:w-full"
          width={120}
          height={120}
          style={{ height: 'auto' }}
          unoptimized
        />
      </div>
      <Lights />
    </div>
  );
}
