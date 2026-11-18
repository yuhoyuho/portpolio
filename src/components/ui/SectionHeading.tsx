/** Left-aligned section title. `.section-heading` is also the reveal-motion target in HomeEnhancement. */
export function SectionHeading({ id, title, description }: {
    id: string;
    title: string;
    description?: string;
}) { return <div className="section-heading"><h2 id={id}>{title}</h2>{description && <p className="prose">{description}</p>}</div>; }
