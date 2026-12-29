/** Section title with an optional one-line lead. Reveals once when first scrolled into view (SiteMotion). */
export function SectionHeading({ id, title, lead }: { id: string; title: string; lead?: string }) {
    return <div className="section-heading" data-reveal="">
        <h2 id={id}>{title.split('\n').map((line, i) => <span key={i} className="line">{line} </span>)}</h2>
        {lead && <p className="lead">{lead}</p>}
    </div>;
}
