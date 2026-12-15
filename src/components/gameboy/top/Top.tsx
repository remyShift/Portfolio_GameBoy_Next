import CreamFrame from './CreamFrame';
import TopBorder from './TopBorder';
import { ParallaxProvider } from '@/hooks/ParallaxProvider';

export default function Top({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-1/2 w-full md:h-[92%]">
      <TopBorder />
      <ParallaxProvider>
        <CreamFrame>{children}</CreamFrame>
      </ParallaxProvider>
    </div>
  );
}
