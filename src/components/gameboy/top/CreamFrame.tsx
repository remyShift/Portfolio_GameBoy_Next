import WineBorder from './WineBorder';

export default function CreamFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative top-[3%] z-30 flex h-full w-full items-center justify-center rounded-xl bg-cream shadow-shadowTop sm:rounded-3xl md:rounded-[2.5rem]">
      <WineBorder>{children}</WineBorder>
    </div>
  );
}
