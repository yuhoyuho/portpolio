'use client';

import { startTransition, useState, ViewTransition, type ReactNode } from 'react';
import { filters, type Filter } from './catalog';

/** Cards arrive server-rendered; the filter only decides which ones stay. Every card is listed when JavaScript is off. */
export function ProjectGrid({ cards }: { cards: { slug: string; filters: readonly Filter[]; node: ReactNode }[] }) {
    const [filter, setFilter] = useState<Filter>('전체');
    const shown = cards.filter(card => filter === '전체' || card.filters.includes(filter));
    return <>
        <div className="filters" role="group" aria-label="프로젝트 분류">
            {filters.map(name => <button key={name} type="button" className="filter" aria-pressed={name === filter} onClick={() => startTransition(() => setFilter(name))}>{name}</button>)}
        </div>
        <p className="sr-only" role="status">{filter === '전체' ? '' : `${filter} ${shown.length}개`}</p>
        <ul className="project-grid" role="list">{shown.map(card => <ViewTransition key={card.slug} enter="card-enter" exit="card-exit" update="card-move" default="none">
            <li>{card.node}</li>
        </ViewTransition>)}</ul>
    </>;
}
