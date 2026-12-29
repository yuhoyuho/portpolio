'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import type { WaveHandle } from './wave';

/** `target` names the page behind the word for screen readers. */
export type HeroLabel = { label: string; target: string; href: string; icon: ReactNode };

/**
 * Particle wave behind the hero text. Server output is complete: poster plus links at their resting places.
 * After first paint the renderer is loaded on demand and fades in over the poster at the same moment of the animation.
 * Nothing here re-renders while it runs; wave.ts writes to the canvas and to the transform of each label.
 * The button stops the motion for good (WCAG 2.2.2); scrolling away and back does not restart it.
 */
export function HeroWave({ labels }: { labels: HeroLabel[] }) {
    const root = useRef<HTMLDivElement>(null);
    const stage = useRef<HTMLDivElement>(null);
    const list = useRef<HTMLUListElement>(null);
    const hold = useRef<(held: boolean) => void>(() => {});
    const [held, setHeld] = useState(false);

    useEffect(() => {
        const host = root.current, holder = stage.current, items = list.current, section = host?.closest('section');
        if (!host || !holder || !items || !section) return;
        const still = matchMedia('(prefers-reduced-motion: reduce)');
        const light = matchMedia('(max-width: 48rem), (pointer: coarse), (hover: none)');
        let wave: WaveHandle | null = null, canvas: HTMLCanvasElement | null = null;
        let disposed = false, visible = true, held = false, run = 0;

        const sync = () => { if (visible && !held && !document.hidden) wave?.resume(); else wave?.pause(); };
        hold.current = next => { held = next; sync(); };
        const stop = () => {
            run++;
            wave?.destroy();
            canvas?.remove();
            wave = canvas = null;
            host.dataset.wave = 'poster';
            delete host.dataset.live;
        };
        const start = async () => {
            const id = ++run;
            // The poster stays if the chunk cannot be loaded.
            const renderer = await import('./wave').catch(() => null);
            if (!renderer || disposed || id !== run) return;
            // A fresh canvas per run: a released WebGL context can never be used again on the same element.
            const element = document.createElement('canvas');
            element.className = 'wave-canvas';
            holder.append(element);
            wave = renderer.createWave({
                canvas: element,
                tier: light.matches ? 'light' : 'full',
                still: still.matches,
                floats: Array.from(items.children) as HTMLElement[],
                onState: state => {
                    host.dataset.wave = state === 'lost' ? 'poster' : state;
                    if (state === 'lost') element.removeAttribute('data-on'); else element.dataset.on = '';
                },
            });
            if (!wave) { element.remove(); return; }
            canvas = element;
            if (!still.matches) host.dataset.live = '';
            sync();
        };
        const restart = () => { stop(); void start(); };

        // Text first: wait for an idle moment after the first paint.
        const idle = 'requestIdleCallback' in window;
        const wait = idle ? requestIdleCallback(() => void start(), { timeout: 1200 }) : window.setTimeout(() => void start(), 200);
        const observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }) : undefined;
        observer?.observe(host);

        const listeners = new AbortController(), { signal } = listeners;
        const move = (event: PointerEvent) => { if (event.pointerType !== 'touch') wave?.setPointer(event.clientX, event.clientY); };
        const ring = (event: Event) => {
            const box = (event.target as Element).closest('a')?.getBoundingClientRect();
            if (box) wave?.pulse(box.left + box.width / 2, box.top + box.height / 2);
        };
        section.addEventListener('pointermove', move, { passive: true, signal });
        section.addEventListener('pointerleave', () => wave?.clearPointer(), { signal });
        items.addEventListener('focusin', ring, { signal });
        document.addEventListener('visibilitychange', sync, { signal });
        still.addEventListener('change', restart, { signal });
        light.addEventListener('change', restart, { signal });

        return () => {
            disposed = true;
            if (idle) cancelIdleCallback(wait); else clearTimeout(wait);
            observer?.disconnect();
            listeners.abort();
            stop();
        };
    }, []);

    return <div ref={root} className="wave-root" data-wave="poster">
        <div ref={stage} className="wave-stage" aria-hidden="true">
            <picture>
                <source media="(max-width: 48rem)" srcSet="/images/hero/wave-mobile.webp" width={780} height={1200}/>
                <img className="wave-poster" src="/images/hero/wave-desktop.webp" alt="" width={1600} height={1000} decoding="async" fetchPriority="high"/>
            </picture>
        </div>
        <ul ref={list} role="list" className="wave-labels">
            {labels.map(({ label, target, href, icon }) => <li key={label}><Link className="wave-label" href={href}><span className="wave-icon">{icon}</span>{label}<span className="sr-only">: {target}</span></Link></li>)}
        </ul>
        <button type="button" className="wave-toggle" aria-label={held ? '배경 움직임 재생' : '배경 움직임 멈춤'} onClick={() => { setHeld(!held); hold.current(!held); }}><Icon name={held ? 'play' : 'pause'}/></button>
    </div>;
}
