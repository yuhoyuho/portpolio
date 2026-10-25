export function SectionHeading({ id, index, title, description }: {
    id: string;
    index: string;
    title: string;
    description?: string;
}) { return <div className="section-heading"><span className="meta" aria-hidden="true">{index}</span><div><h2 id={id}>{title}</h2>{description && <p className="prose">{description}</p>}</div></div>; }
