import Stack from './Stack';

export default function StacksList() {
  const stacks = ['html', 'css', 'js', 'ts', 'tailwindcss', 'c', 'lua', 'next', 'react', 'ruby', 'rails', 'sql'];

  return (
    <div className="my-4 flex w-full flex-wrap items-center justify-center gap-5 md:gap-7">
      {stacks.map((stack) => (
        <Stack key={stack} stack={stack} />
      ))}
    </div>
  );
}
