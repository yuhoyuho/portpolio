'use client';

import { useEffect, useRef, useState } from 'react';

/** Sticky section links of a detail page. The marked tab follows the reader; without JavaScript they are plain anchors. */
export function SectionTabs({ items }: { items: readonly (readonly [id: string, label: string])[] }) {
    const [active, setActive] = useState(items[0][0]);
    const list = useRef<HTMLUListElement>(null);
    useEffect(() => {
        const nodes = items.map(([id]) => document.getElementById(id)).filter(node => node !== null);
        const locate = () => {
            const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
            const line = window.innerHeight * .35;
            // A short section the reader jumped to stays marked even though the next one is already in view.
            const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
            const asked = nodes.find(node => `#${node.id}` === window.location.hash && Math.abs(node.getBoundingClientRect().top - padding - (parseFloat(getComputedStyle(node).scrollMarginTop) || 0)) < 4);
            const passed = nodes.filter(node => node.getBoundingClientRect().top <= line);
            setActive((asked ?? (atEnd && passed.length ? nodes.at(-1) : passed.at(-1)) ?? nodes[0]).id);
        };
        const observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver(locate, { rootMargin: '-35% 0px -64% 0px' }) : undefined;
        nodes.forEach(node => observer?.observe(node));
        window.addEventListener('hashchange', locate);
        window.addEventListener('scrollend', locate);
        return () => { observer?.disconnect(); window.removeEventListener('hashchange', locate); window.removeEventListener('scrollend', locate); };
    }, [items]);
    useEffect(() => {
        const row = list.current;
        if (!row) return;
        const place = () => {
            const link = row.querySelector<HTMLElement>('[aria-current]');
            if (!link) return;
            // The indicator is a 1px pseudo-element; moving and scaling it stays on the compositor.
            row.style.setProperty('--x', `${link.offsetLeft}px`);
            row.style.setProperty('--w', String(link.offsetWidth));
            if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: link.offsetLeft - (row.clientWidth - link.offsetWidth) / 2, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        };
        place();
        document.fonts?.ready.then(place);
        window.addEventListener('resize', place);
        return () => window.removeEventListener('resize', place);
    }, [active]);
    return <nav aria-label="프로젝트 목차" className="tabs">
        <ul ref={list} role="list">{items.map(([id, label]) => <li key={id}><a href={`#${id}`} aria-current={id === active ? 'location' : undefined}>{label}</a></li>)}</ul>
    </nav>;
}
