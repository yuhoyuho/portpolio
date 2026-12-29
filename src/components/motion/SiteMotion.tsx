'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const EASE = 'cubic-bezier(.22,1,.36,1)';

/**
 * Optional motion only: server-rendered content never depends on this effect.
 * - [data-reveal] rises and fades in once, when first scrolled into view. Only blocks that start below the fold are hidden,
 *   so nothing on screen flickers and pages without JavaScript or with reduced motion are simply static.
 * - [data-draw] charts and rails draw themselves in once (motion.css).
 * - [data-magnetic] buttons lean a few pixels towards a mouse pointer.
 */
export function SiteMotion() {
    const pathname = usePathname();
    useEffect(() => {
        const root = document.documentElement;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
        const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
        const all = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector));
        const abort = new AbortController();
        const { signal } = abort;
        const timers = new Set<number>();

        // Without the observer nothing is hidden, nothing moves and the header stays solid.
        if (typeof IntersectionObserver !== 'function') { root.toggleAttribute('data-scrolled', true); return; }
        const top = new IntersectionObserver(entries => root.toggleAttribute('data-scrolled', !entries.at(-1)!.isIntersecting));
        all('.scroll-sentinel').forEach(node => top.observe(node));

        const show = (node: Element) => node.removeAttribute('data-wait');
        const showAll = () => all('[data-wait]').forEach(show);
        const reveal = new IntersectionObserver(entries => {
            let order = 0;
            for (const { target, isIntersecting } of entries) {
                if (!isIntersecting) continue;
                reveal.unobserve(target);
                if (!target.hasAttribute('data-wait')) continue;
                show(target);
                if (target.hasAttribute('data-draw')) {
                    target.classList.add('motion-draw');
                    timers.add(window.setTimeout(() => target.classList.remove('motion-draw'), 2600));
                }
                target.animate([{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 760, delay: order++ * 80, easing: EASE, fill: 'backwards' });
            }
        }, { rootMargin: '0px 0px -8% 0px' });
        if (!reduce.matches) for (const node of all('[data-reveal]')) {
            if (node.getBoundingClientRect().top < window.innerHeight) continue;
            node.setAttribute('data-wait', '');
            reveal.observe(node);
        }
        // Keyboard focus, printing and a change of the motion setting must never meet hidden content.
        document.addEventListener('focusin', event => {
            const waiting = event.target instanceof Element ? event.target.closest('[data-wait]') : null;
            if (waiting) show(waiting);
        }, { signal });
        window.addEventListener('beforeprint', showAll, { signal });
        reduce.addEventListener('change', () => { if (reduce.matches) showAll(); }, { signal });

        for (const node of all('[data-magnetic]')) {
            let box: DOMRect | undefined;
            node.addEventListener('pointerenter', () => { box = fine.matches && !reduce.matches ? node.getBoundingClientRect() : undefined; }, { signal });
            node.addEventListener('pointermove', event => {
                if (!box) return;
                const x = (event.clientX - box.left) / box.width - .5;
                const y = (event.clientY - box.top) / box.height - .5;
                node.style.translate = `${(x * 14).toFixed(1)}px ${(y * 10).toFixed(1)}px`;
            }, { signal });
            node.addEventListener('pointerleave', () => { box = undefined; node.style.translate = ''; }, { signal });
        }
        return () => {
            abort.abort();
            top.disconnect();
            reveal.disconnect();
            timers.forEach(timer => window.clearTimeout(timer));
            showAll();
        };
    }, [pathname]);
    return null;
}
