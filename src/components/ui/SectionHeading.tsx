/** Centered terminal-path label + title + accent bar. The path label is decorative. */
export function SectionHeading({ id, index, title, description }: {
    id: string;
    index: string;
    title: string;
    description?: string;
}) { return <div className="section-heading"><span className="section-path" aria-hidden="true">{index}</span><h2 id={id}>{title}</h2><span className="section-bar" aria-hidden="true"/>{description && <p className="prose">{description}</p>}</div>; }
