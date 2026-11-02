'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** Optional motion/navigation only: server-rendered content never depends on this effect. */
export function HomeEnhancement() {
    const pathname = usePathname();
    useEffect(() => {
        const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section[id]'));
        const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-link'));
        const menu = document.querySelector<HTMLDetailsElement>('.mobile-nav');
        const summary = menu?.querySelector('summary');
        const desktop = window.matchMedia('(min-width: 48rem)');
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
        const seen = new Set<Element>();
        const running = new Set<HTMLElement>();
        // A motion node may animate several descendants (staggered children, decorative parts);
        // its class is removed once every CSS animation it started has ended or been cancelled.
        const pending = new Map<HTMLElement, number>();
        const timers = new Map<HTMLElement, number>();
        const motionClasses = ['motion-enter', 'motion-reveal', 'motion-rise', 'motion-group'];
        const targets = Array.from(document.querySelectorAll<HTMLElement>('.section-heading, [data-motion]'));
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
            pending.delete(node);
            window.clearTimeout(timers.get(node));
            timers.delete(node);
        };
        const stop = () => { [...running].forEach(finish); };
        const motionFor = (node: HTMLElement) => node.classList.contains('section-heading') ? 'motion-reveal' : node.dataset.motion === 'stagger' ? 'motion-group' : 'motion-rise';
        const play = (node: HTMLElement, name: string) => {
            if (reduce.matches || document.hidden || running.size >= 4 || node.contains(document.activeElement)) return;
            running.add(node);
            node.classList.add(name);
            const count = node.getAnimations({ subtree: true }).filter(a => a instanceof CSSAnimation).length;
            if (!count) { finish(node); return; }
            pending.set(node, count);
            // Safety net: never leave a motion class behind if an end event is lost.
            timers.set(node, window.setTimeout(() => finish(node), 2400));
        };
        const ended = (event: AnimationEvent) => {
            if (!(event.target instanceof Element)) return;
            for (const node of [...running]) {
                if (!node.contains(event.target)) continue;
                const left = (pending.get(node) ?? 1) - 1;
                if (left <= 0) finish(node);
                else pending.set(node, left);
            }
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
                target.tabIndex = -1;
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
            // Returning to a tab should never replay content already passed by the reader.
            targets.forEach(node => {
                if (node.getBoundingClientRect().top < innerHeight) { seen.add(node); reveal?.unobserve(node); }
            });
        };
        const reduced = () => { if (reduce.matches) stop(); };
        const header = document.querySelector<HTMLElement>('.site-header');
        const scrolled = () => header?.toggleAttribute('data-scrolled', window.scrollY > 8);
        // Pointer position (-1…1) for the project card spotlight and parallax; mouse only, never with reduced motion.
        const cards = Array.from(document.querySelectorAll<HTMLElement>('.project-card'));
        const point = (event: PointerEvent) => {
            const card = event.currentTarget as HTMLElement;
            if (event.pointerType !== 'mouse' || reduce.matches) return;
            const r = card.getBoundingClientRect();
            card.style.setProperty('--px', ((event.clientX - r.left) / r.width * 2 - 1).toFixed(3));
            card.style.setProperty('--py', ((event.clientY - r.top) / r.height * 2 - 1).toFixed(3));
        };
        const leave = (event: PointerEvent) => {
            const card = event.currentTarget as HTMLElement;
            card.style.removeProperty('--px');
            card.style.removeProperty('--py');
        };
        hash();
        scrolled();
        window.addEventListener('scroll', scrolled, { passive: true });
        cards.forEach(card => { card.addEventListener('pointermove', point); card.addEventListener('pointerleave', leave); });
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
                document.querySelectorAll<HTMLElement>('.hero-content').forEach(node => play(node, 'motion-enter'));
                targets.forEach(node => { if (node.getBoundingClientRect().top < innerHeight) seen.add(node); });
                reveal = new IntersectionObserver(entries => {
                    entries.forEach(entry => {
                        if (!entry.isIntersecting || entry.intersectionRatio < .15 || seen.has(entry.target)) return;
                        seen.add(entry.target);
                        reveal?.unobserve(entry.target);
                        play(entry.target as HTMLElement, motionFor(entry.target as HTMLElement));
                    });
                }, { threshold: .15 });
                targets.forEach(node => { if (!seen.has(node)) reveal?.observe(node); });
                navigation = new IntersectionObserver(() => {
                    const visible = sections.filter(node => { const r = node.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
                    const current = visible.find(node => node.getBoundingClientRect().bottom > innerHeight * .25) ?? visible[0];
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
            cards.forEach(card => { card.removeEventListener('pointermove', point); card.removeEventListener('pointerleave', leave); card.style.removeProperty('--px'); card.style.removeProperty('--py'); });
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
