import { LuChevronDown } from 'react-icons/lu';
import './ScrollCta.css';

export default function ScrollCTA() {
  return (
    <div className="flex w-1/3 flex-col items-center justify-center">
      <span className="font-pressStart2P text-[0.5rem] sm:text-[0.6rem] md:text-xs lg:text-sm">SCROLL</span>
      <LuChevronDown aria-hidden="true" className="bounce mb-2 h-3 w-3 sm:h-4 sm:w-4 lg:h-6 lg:w-6" />
    </div>
  );
}
