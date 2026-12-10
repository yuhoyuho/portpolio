import Image from 'next/image';
import { firstSentence } from '@/lib/content/public-selectors';
import type { PublicProjectCard } from '@/lib/content/types';
import { ActionLink } from '@/components/ui/ActionLink';
import { ProjectFlow, ProjectFlowPreview } from './ProjectFlow';
import { ProjectProgress } from './ProjectProgress';

export function ProjectCard({ project }: { project: PublicProjectCard }) {
  const [status, ...tags] = project.tags ?? [];
  const titleId = `project-${project.slug}-title`;
  const summary = firstSentence(project.summary);
  const context = project.summary.slice(summary.length).trimStart();

  return <article id={`project-${project.slug}`} className="project-card paper-card" aria-labelledby={titleId}>
    <div className="project-preview">
      <header className="project-head">
        <h3 id={titleId}>{project.publicTitle}</h3>
        <div className="project-meta">
          {status && <span className="status-pill"><span className="status-dot" aria-hidden="true"/>{status}</span>}
          {project.stack[0] && <span className="meta">{project.stack[0].name}</span>}
        </div>
        <p className="project-summary">{summary}</p>
        {project.outcomeSummary && <p className="project-outcome">{project.outcomeSummary}</p>}
        <div className="project-actions">
          <ActionLink href={`/projects/${project.slug}/`} label="View Details" context={project.publicTitle} variant="primary"/>
          {project.links?.map(link => <ActionLink key={link.href} {...link} newTab/>)}
        </div>
      </header>
      {project.thumbnail
        ? <Image className="project-thumbnail" src={project.thumbnail.src} alt={project.thumbnail.alt} width={project.thumbnail.width} height={project.thumbnail.height} loading="lazy"/>
        : <ProjectFlowPreview slug={project.slug}/>}
    </div>
    <ProjectProgress slug={project.slug}/>
    <details className="project-more">
      <summary className="action action-secondary project-more-toggle">
        <span className="project-more-open">More</span>
        <span className="project-more-close">Less</span>
        <span className="sr-only">: {project.publicTitle}</span>
        <span className="project-more-icon" aria-hidden="true"/>
      </summary>
      <div className="project-body">
        <dl className="project-facts">
          <div><dt>문제</dt><dd>
            {context && <p>{context}</p>}
            <ul>{project.problems.map((text, i) => <li key={i}>{text}</li>)}</ul>
          </dd></div>
          <div><dt>역할</dt><dd><p>{project.roleSummary}</p></dd></div>
          <div><dt>설계 판단</dt><dd><ul>{project.decisions.map((text, i) => <li key={i}>{text}</li>)}</ul></dd></div>
          <div><dt>검증 근거</dt><dd>
            <p>{project.evidence.observations ?? project.evidence.statement}</p>
            {project.evidence.conditions && <p className="evidence-note">{project.evidence.conditions}</p>}
          </dd></div>
          <div><dt>기간</dt><dd>{project.period}</dd></div>
          {!!tags.length && <div><dt>분류</dt><dd>{tags.join(' · ')}</dd></div>}
          {!!project.stack.length && <div><dt>기술 스택</dt><dd>
            <ul className="project-stack">{project.stack.map(tech => <li key={tech.name}>{tech.name}</li>)}</ul>
          </dd></div>}
        </dl>
        <ProjectFlow slug={project.slug}/>
      </div>
    </details>
  </article>;
}
