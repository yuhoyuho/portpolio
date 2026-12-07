'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Optional motion/navigation only: server-rendered content never depends on this effect.
 * Motion (DESIGN_SPEC §12): the hero and section headings rise 8px each time they re-enter the viewport
 * (15% visible plays, fully out resets). Text opacity never changes. Reduced motion, a missing or throwing
 * IntersectionObserver, or no JavaScript leave everything static.
 */
export function HomeEnhancement() {
    const pathname = usePathname();
    useEffect(() => {
        const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section[id]'));
        const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-link'));
        const menu = document.querySelector<HTMLDetailsElement>('.mobile-nav');
        const summary = menu?.querySelector('summary');
        const header = document.querySelector<HTMLElement>('.site-header');
        const desktop = window.matchMedia('(min-width: 48rem)');
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
        // Flow previews and progress tracks "draw" in (lines, dots, bars only) the same way headings rise.
        const drawSelector = '.flow-preview, .progress-track';
        const targets = Array.from(document.querySelectorAll<HTMLElement>(`.hero-content, .section-heading, ${drawSelector}`));
        // Nodes currently on screen. Leaving the viewport entirely removes a node, so the next entry replays its motion.
        const inView = new Set<Element>();
        const running = new Set<HTMLElement>();
        const timers = new Map<HTMLElement, number>();
        const motionClasses = ['motion-enter', 'motion-reveal', 'motion-draw'];
        let reveal: IntersectionObserver | undefined;
        let navigation: IntersectionObserver | undefined;
        let lastFocus: Element | null = document.activeElement;
        const mark = (id: string) => links.forEach(link => {
            if (link.hash === `#${id}`) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
        const finish = (node: HTMLElement) => {
            node.classList.remove(...motionClasses);
            running.delete(node);
            window.clearTimeout(timers.get(node));
            timers.delete(node);
        };
        const stop = () => { [...running].forEach(finish); };
        const play = (node: HTMLElement) => {
            if (reduce.matches || document.hidden || running.size >= 4 || node.contains(document.activeElement)) return;
            running.add(node);
            const draw = node.matches(drawSelector);
            node.classList.add(node.classList.contains('hero-content') ? 'motion-enter' : draw ? 'motion-draw' : 'motion-reveal');
            // Draw animations run on children and pseudo-elements, so collect the whole subtree.
            const animations = node.getAnimations({ subtree: draw }).filter(a => a instanceof CSSAnimation);
            if (!animations.length) { finish(node); return; }
            // Safety net: never leave a motion class behind if an end event is lost.
            timers.set(node, window.setTimeout(() => finish(node), draw ? 2400 : 1200));
            if (draw) Promise.all(animations.map(a => a.finished)).then(() => { if (running.has(node)) finish(node); }, () => {});
        };
        const ended = (event: AnimationEvent) => {
            // Draw targets finish when every staggered part has ended (above), not on the first part's event.
            if (event.target instanceof HTMLElement && running.has(event.target) && !event.target.matches(drawSelector)) finish(event.target);
        };
        const focus = (event: FocusEvent) => {
            lastFocus = event.target instanceof Element ? event.target : null;
            [...running].forEach(node => { if (node.contains(lastFocus)) finish(node); });
        };
        const hash = () => {
            const id = location.hash.slice(1);
            if (sections.some(section => section.id === id)) mark(id);
            else if (!id || id === 'top') mark('hero');
        };
        const click = (event: MouseEvent) => {
            if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a') : null;
            if (!link || link.origin !== location.origin || link.pathname !== location.pathname || !link.hash) return;
            const target = document.getElementById(link.hash.slice(1));
            if (!target) return;
            if (menu?.contains(link)) {
                menu.open = false;
                // Keep the native anchor scroll, but move focus out of the closed menu.
                target.focus({ preventScroll: true });
            }
            if (sections.includes(target)) mark(target.id);
        };
        const escape = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && menu?.open && menu.contains(event.target as Node)) {
                menu.open = false;
                summary?.focus();
            }
        };
        const breakpoint = () => {
            if (desktop.matches) {
                if (lastFocus && menu?.contains(lastFocus)) {
                    const matching = links.find(link => link.closest('.desktop-nav') && link.hash === (lastFocus as HTMLAnchorElement).hash);
                    (matching ?? document.querySelector<HTMLElement>('.home-link'))?.focus();
                }
                if (menu) menu.open = false;
            } else if (lastFocus?.closest('.desktop-nav')) summary?.focus();
        };
        const visibility = () => {
            stop();
            // Returning to a tab should never replay what the reader is already looking at.
            targets.forEach(node => {
                const r = node.getBoundingClientRect();
                if (r.bottom > 0 && r.top < innerHeight) inView.add(node);
            });
        };
        const reduced = () => { if (reduce.matches) stop(); };
        const scrolled = () => header?.toggleAttribute('data-scrolled', window.scrollY > 8);
        hash();
        scrolled();
        window.addEventListener('scroll', scrolled, { passive: true });
        document.addEventListener('animationend', ended);
        document.addEventListener('animationcancel', ended);
        document.addEventListener('focusin', focus);
        document.addEventListener('click', click);
        document.addEventListener('keydown', escape);
        document.addEventListener('visibilitychange', visibility);
        window.addEventListener('hashchange', hash);
        desktop.addEventListener('change', breakpoint);
        reduce.addEventListener('change', reduced);
        try {
            if (typeof IntersectionObserver === 'function') {
                // Enter at 15% visible, reset only once fully out (0%): edge jitter never replays a block.
                reveal = new IntersectionObserver(entries => {
                    entries.forEach(entry => {
                        const node = entry.target as HTMLElement;
                        if (!entry.isIntersecting) {
                            inView.delete(node);
                            if (running.has(node)) finish(node);
                            return;
                        }
                        if (entry.intersectionRatio < .15 || inView.has(node)) return;
                        inView.add(node);
                        play(node);
                    });
                }, { threshold: [0, .15] });
                targets.forEach(node => reveal?.observe(node));
                navigation = new IntersectionObserver(() => {
                    const visible = sections.filter(node => { const r = node.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
                    // At the bottom of the page the last section can never reach the top; it is the current one there.
                    const atEnd = innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
                    const current = atEnd ? visible.at(-1) : visible.find(node => node.getBoundingClientRect().bottom > innerHeight * .25) ?? visible[0];
                    if (current) mark(current.id);
                }, { threshold: [0, .15, .5, 1] });
                sections.forEach(node => navigation?.observe(node));
            }
        } catch {
            reveal?.disconnect(); navigation?.disconnect(); stop();
        }
        return () => {
            reveal?.disconnect(); navigation?.disconnect(); stop();
            links.forEach(link => link.removeAttribute('aria-current'));
            window.removeEventListener('scroll', scrolled);
            header?.removeAttribute('data-scrolled');
            document.removeEventListener('animationend', ended);
            document.removeEventListener('animationcancel', ended);
            document.removeEventListener('focusin', focus);
            document.removeEventListener('click', click);
            document.removeEventListener('keydown', escape);
            document.removeEventListener('visibilitychange', visibility);
            window.removeEventListener('hashchange', hash);
            desktop.removeEventListener('change', breakpoint);
            reduce.removeEventListener('change', reduced);
        };
    }, [pathname]);
    return null;
}
