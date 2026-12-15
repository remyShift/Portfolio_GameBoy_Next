import ProjectStacks from './Stacks/ProjectStacks';

export default function ProjectDescription({
  name,
  description,
  stacks,
  isEven,
  classStacks,
}: {
  name: string;
  description: string;
  stacks: string[];
  isEven: boolean;
  classStacks: string;
}) {
  return (
    <div
      className={`flex h-full w-full flex-col justify-between p-4 leading-normal ${isEven ? 'md:items-end' : 'md:items-start'}`}
    >
      <h5 className="mb-2 font-gillSans text-xl font-bold text-white">{name}</h5>
      <p className="font-gillSans text-sm text-white lg:text-base">{description}</p>
      <ProjectStacks stacks={stacks} classStacks={classStacks} isEven={isEven} />
    </div>
  );
}
