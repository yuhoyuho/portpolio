import Image from 'next/image';
import type { PublicProjectCard } from '@/lib/content/types';
import { ActionLink } from '@/components/ui/ActionLink';
import { ProjectFlow } from './ProjectFlow';

/** Summary first; problem → role → decision → evidence and the execution flow sit behind a native "자세히 보기" toggle.
 *  The card is not a link; every link names its target. The detail page keeps everything visible. */
export function ProjectCard({ project }: { project: PublicProjectCard }) {
  const [status, ...tags] = project.tags ?? [];
  const titleId = `project-${project.slug}-title`;
  return <article id={`project-${project.slug}`} className="project-card paper-card" aria-labelledby={titleId}>
    <header className="project-head">
      <p className="project-meta"><span className="meta">{project.period}</span>{status && <span className="status-pill"><span className="status-dot" aria-hidden="true"/>{status}</span>}</p>
      <h3 id={titleId}>{project.publicTitle}</h3>
      <p className="project-summary">{project.summary}</p>
      {project.outcomeSummary && <p className="project-outcome">{project.outcomeSummary}</p>}
      {!!tags.length && <p className="meta project-tags">{tags.join(' · ')}</p>}
    </header>
    {project.thumbnail && <Image src={project.thumbnail.src} alt={project.thumbnail.alt} width={project.thumbnail.width} height={project.thumbnail.height} loading="lazy"/>}
    {/* Native details: works without JS, keyboard-operable, and Chromium find-in-page opens it on a match. */}
    <details className="project-more">
      <summary className="action action-secondary project-more-toggle">
        <span className="project-more-open">자세히 보기</span><span className="project-more-close">접기</span><span className="sr-only">: {project.publicTitle}</span>
        <span className="project-more-icon" aria-hidden="true"/>
      </summary>
      <div className="project-body">
        <dl className="project-facts">
          <div><dt>문제</dt><dd><ol className="numbered">{project.problems.map((text, i) => <li key={i}>{text}</li>)}</ol></dd></div>
          <div><dt>역할</dt><dd><p>{project.roleSummary}</p></dd></div>
          <div><dt>설계 판단</dt><dd><ol className="numbered">{project.decisions.map((text, i) => <li key={i}>{text}</li>)}</ol></dd></div>
          <div><dt>검증 근거</dt><dd><p>{project.evidence.observations ?? project.evidence.statement}</p>{project.evidence.conditions && <p className="evidence-note">{project.evidence.conditions}</p>}</dd></div>
        </dl>
        <ProjectFlow slug={project.slug}/>
      </div>
    </details>
    <ul className="project-stack" aria-label="기술 스택">{project.stack.map(tech => <li key={tech.name}>{tech.name}</li>)}</ul>
    <div className="project-actions">
      <ActionLink href={`/projects/${project.slug}/`} label={`${project.publicTitle} 상세 보기`} variant="primary"/>
      {project.links?.map(link => <ActionLink key={link.href} {...link} newTab/>)}
    </div>
  </article>;
}
