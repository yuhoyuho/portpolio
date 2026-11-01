import Image from 'next/image';
import type { PublicProjectCard } from '@/lib/content/types';
import { ActionLink } from '@/components/ui/ActionLink';
import { Badge } from '@/components/ui/Badge';
import { MurmurVisual } from './MurmurVisual';
export function ProjectCard({ project }: { project: PublicProjectCard }) {
  return <article className={`project-card${project.slug === 'murmur' ? ' project-featured' : ''}`}>
    {project.slug === 'murmur' ? <MurmurVisual/> : project.thumbnail && <Image src={project.thumbnail.src} alt={project.thumbnail.alt} width={project.thumbnail.width} height={project.thumbnail.height} loading="lazy"/>}
    <div className="project-copy"><p className="meta">FEATURED PROJECT / 2026</p><h3>{project.publicTitle}</h3><p className="project-summary">{project.summary}</p><p className="project-role">{project.roleSummary}</p><div className="badge-list">{(project.tags ?? []).map(tag=><Badge key={tag} text={tag}/>)}</div><ul className="project-stack">{project.stack.map(tech=><li key={tech.name}>{tech.name}</li>)}</ul><p className="project-outcome">{project.outcomeSummary}</p><ActionLink href={`/projects/${project.slug}/`} label={`${project.publicTitle} 상세 보기`}/></div>
  </article>;
}
