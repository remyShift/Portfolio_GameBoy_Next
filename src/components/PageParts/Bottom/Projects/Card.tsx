'use client';

import Image from 'next/image';
import ProjectDescription from './ProjectDescription';
import { useIsInView } from '@/hooks/useIsInView';
import type { Project } from '@/types/project';

const STACK_IMAGE_BASE_CLASS = 'max-w-[50px] md:min-w-[30px] lg:min-w-[40px] md:max-w-none object-contain';

const STACK_IMAGE_WIDTH_CLASS: Record<string, string> = {
  lua: 'w-[8%] md:w-[30%]',
};

const DEFAULT_STACK_IMAGE_WIDTH_CLASS = 'w-[7%]';

export function stacksClass(stacks: string[]): string {
  const [mainStack = ''] = stacks;
  const widthClass = STACK_IMAGE_WIDTH_CLASS[mainStack] ?? DEFAULT_STACK_IMAGE_WIDTH_CLASS;
  return `${widthClass} ${STACK_IMAGE_BASE_CLASS}`;
}

function visibilityClass(isInView: boolean, isEven: boolean): string {
  if (isInView) return 'opacity-100 translate-x-0';
  return isEven ? 'opacity-0 -translate-x-full' : 'opacity-0 translate-x-full';
}

export default function Card({ project, index }: { project: Project; index: number }) {
  const { ref, isInView } = useIsInView<HTMLAnchorElement>();
  const isEven = index % 2 === 0;

  return (
    <a
      href={project.link}
      ref={ref}
      target="_blank"
      rel="noopener noreferrer"
      className={`flex h-auto w-[80%] transform flex-col items-center justify-between rounded-xl border-4 border-solid border-[#C6AF87] bg-wine drop-shadow-lg transition-transform duration-500 hover:scale-105 hover:cursor-pointer hover:bg-wine/80 md:w-[75%] md:flex-row ${visibilityClass(isInView, isEven)}`}
    >
      {isEven && (
        <Image
          className="w-full rounded-t-lg object-cover md:h-full md:w-[40%] md:rounded-none md:rounded-l-lg"
          src={project.image}
          alt={project.name}
          width={500}
          height={500}
        />
      )}

      <ProjectDescription {...project} classStacks={stacksClass(project.stacks)} isEven={isEven} />

      {!isEven && (
        <Image
          className="rounded-b-lg object-cover md:h-full md:w-[40%] md:rounded-none md:rounded-r-lg"
          src={project.image}
          alt={project.name}
          width={500}
          height={500}
        />
      )}
    </a>
  );
}
