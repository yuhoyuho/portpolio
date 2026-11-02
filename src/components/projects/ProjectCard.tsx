import Image from 'next/image';
import type { PublicProjectCard } from '@/lib/content/types';
import { ActionLink } from '@/components/ui/ActionLink';
import { Badge } from '@/components/ui/Badge';
import { MurmurVisual } from './MurmurVisual';
export function ProjectCard({ project, index = 1 }: { project: PublicProjectCard; index?: number }) {
  const featured = project.slug === 'murmur';
  return <article className={`project-card paper-card${featured ? ' project-featured' : ''}`} data-motion="rise">
    {featured ? <MurmurVisual/> : project.thumbnail && <Image src={project.thumbnail.src} alt={project.thumbnail.alt} width={project.thumbnail.width} height={project.thumbnail.height} loading="lazy"/>}
    <div className="project-copy">
      <p className="meta project-index">{String(index).padStart(2, '0')} / {project.period ?? 'Featured project'}</p>
      <h3>{project.publicTitle}</h3>
      {!!project.tags?.length && <div className="badge-list">{project.tags.map(tag => <Badge key={tag} text={tag}/>)}</div>}
      <p className="project-summary">{project.summary}</p>
      <p className="project-role">{project.roleSummary}</p>
      <ul className="project-stack chip-list">{project.stack.map(tech => <li key={tech.name}>{tech.name}</li>)}</ul>
      <p className="project-outcome">{project.outcomeSummary}</p>
      <ActionLink href={`/projects/${project.slug}/`} label={`${project.publicTitle} 상세 보기`} variant="primary"/>
    </div>
  </article>;
}
