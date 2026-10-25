import Image from 'next/image';
import type { PublicProjectCard } from '@/lib/content/types';
import { ActionLink } from '@/components/ui/ActionLink';
import { Badge } from '@/components/ui/Badge';
export function ProjectCard({ project }: {
    project: PublicProjectCard;
}) { return <article className="project-card">{project.thumbnail && <Image src={project.thumbnail.src} alt={project.thumbnail.alt} width={project.thumbnail.width} height={project.thumbnail.height} loading="lazy"/>}<h3>{project.publicTitle}</h3><p>{project.summary}</p><p>{project.roleSummary}</p><ul>{project.stack.map(tech => <li key={tech.name}>{tech.name} — {tech.usage}</li>)}</ul><p>{project.outcomeSummary}</p>{project.period && <p className="meta">{project.period}</p>}{project.tags && <div className="badge-list">{project.tags.map(tag => <Badge text={tag} key={tag}/>)}</div>}<ActionLink href={`/projects/${project.slug}/`} label={`${project.publicTitle} 상세 보기`}/></article>; }
