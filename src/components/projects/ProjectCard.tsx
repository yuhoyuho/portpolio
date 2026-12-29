import type { CSSProperties } from 'react';
import Link from 'next/link';
import { Badges } from '@/components/ui/Badges';
import { Icon } from '@/components/ui/Icon';
import type { CardData } from './cards';
import { ProjectVisual } from './ProjectVisual';

/** The title link covers the card, so the whole card opens the detail page and is announced once, by its title. */
export function ProjectCard({ card: c, priority }: { card: CardData; priority?: boolean }) {
    return <article className="project-card" style={{ '--tint': c.tint } as CSSProperties}>
        <ProjectVisual slug={c.slug} className="project-visual" priority={priority}/>
        <div className="project-body">
            <Badges items={c.badges} label={`${c.title} 분류`}/>
            <h2><Link className="card-link" href={c.href}>{c.title}</Link></h2>
            <p className="project-headline">{c.headline}</p>
            <p className="project-problem">{c.problem}</p>
            {!!c.figures.length && <dl className="project-figures">{c.figures.map(figure => <div key={figure.label}><dt>{figure.label}{figure.condition && <span className="figure-condition">{figure.condition}</span>}</dt><dd>{figure.value}<span className="unit">{figure.unit}</span></dd></div>)}</dl>}
            <div className="project-foot">
                <ul className="keywords" role="list" aria-label="기술 키워드">{c.keywords.map(text => <li key={text}>{text}</li>)}</ul>
                <span className="card-more" aria-hidden="true">상세 보기<Icon name="arrow"/></span>
            </div>
        </div>
    </article>;
}
