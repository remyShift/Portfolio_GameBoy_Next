export default function Stack({ stack }: { stack: string }) {
  return (
    <div
      className="h-8 w-8 bg-contain bg-center bg-no-repeat sm:h-10 sm:w-10 md:h-12 md:w-12 lg:h-14 lg:w-14"
      style={{
        backgroundImage: `url(/assets/img/stacks/${stack}.webp)`,
      }}
    ></div>
  );
}
