import Card from './Card';
import { useLocale } from 'next-intl';
import { getLocalizedProjects } from '@/lib/localizedContent';
import type { Locale } from '@/types/locale';

export default function ProjectsList() {
  const locale = useLocale() as Locale;
  const projects = getLocalizedProjects(locale);

  return (
    <div className="mb-28 flex flex-wrap justify-center gap-4">
      {projects.map((project, index) => (
        <Card key={project.id} project={project} index={index} />
      ))}
    </div>
  );
}
