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
        // Nodes currently on screen. Leaving the viewport entirely removes a node, so the next entry replays its motion.
        const inView = new Set<Element>();
        const running = new Set<HTMLElement>();
        // A motion node may animate several descendants (staggered children, decorative parts);
        // its class is removed once every CSS animation it started has ended or been cancelled.
        const pending = new Map<HTMLElement, number>();
        const timers = new Map<HTMLElement, number>();
        const motionClasses = ['motion-enter', 'motion-reveal', 'motion-rise', 'motion-group'];
        const targets = Array.from(document.querySelectorAll<HTMLElement>('.hero-content, .section-heading, [data-motion]'));
        let reveal: IntersectionObserver | undefined;
        let navigation: IntersectionObserver | undefined;
        let lastFocus: Element | null = document.activeElement;
        const mark = (id: string) => links.forEach(link => {
            if (link.hash === `#${id}`) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
        // Hero name roll (REFERENCE_ANALYSIS §9-B): an aria-hidden overlay of per-glyph strips is laid over the
        // real text, which stays in the DOM (transparent fill) and is restored when the hero motion finishes.
        const STEPS = 6;
        const decoys = (ch: string) => {
            const code = ch.codePointAt(0) ?? 0;
            // Common syllables read as "typing" rather than noise; Latin/digits fall back to an alphanumeric pool.
            const pool = code >= 0xac00 && code <= 0xd7a3 ? '가나다라마바사아자차카타파하기누도리모보수우지초' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
            return Array.from({ length: STEPS }, (_, i) => pool[(code + i * 7) % pool.length]);
        };
        const roll = (root: HTMLElement) => root.querySelectorAll<HTMLElement>('[data-roll]').forEach(el => {
            const text = el.firstChild;
            if (!(text instanceof Text) || el.querySelector('.roll-layer')) return;
            const box = el.getBoundingClientRect();
            const layer = document.createElement('span');
            layer.className = 'roll-layer';
            layer.setAttribute('aria-hidden', 'true');
            const range = document.createRange();
            let offset = 0, n = 0;
            for (const ch of Array.from(text.data)) {
                const start = offset;
                offset += ch.length;
                if (!ch.trim()) continue;
                range.setStart(text, start);
                range.setEnd(text, offset);
                const r = range.getBoundingClientRect();
                const col = document.createElement('span');
                col.className = 'roll-col';
                Object.assign(col.style, { left: `${r.left - box.left}px`, top: `${r.top - box.top}px`, width: `${r.width}px`, height: `${r.height}px` });
                const strip = document.createElement('span');
                strip.className = 'roll-strip';
                strip.textContent = [...decoys(ch), ch].join('\n');
                strip.style.setProperty('--roll-h', `${r.height}px`);
                strip.style.setProperty('--roll-steps', String(STEPS));
                strip.style.setProperty('--roll-delay', `${140 + n++ * 90}ms`);
                col.append(strip);
                layer.append(col);
            }
            el.append(layer);
            el.classList.add('roll-active');
        });
        const unroll = (root: HTMLElement) => {
            root.querySelectorAll('.roll-layer').forEach(layer => layer.remove());
            root.querySelectorAll('.roll-active').forEach(el => el.classList.remove('roll-active'));
        };
        const finish = (node: HTMLElement) => {
            unroll(node);
            node.classList.remove(...motionClasses);
            running.delete(node);
            pending.delete(node);
            window.clearTimeout(timers.get(node));
            timers.delete(node);
        };
        const stop = () => { [...running].forEach(finish); };
        const motionFor = (node: HTMLElement) => node.classList.contains('hero-content') ? 'motion-enter' : node.classList.contains('section-heading') ? 'motion-reveal' : node.dataset.motion === 'stagger' ? 'motion-group' : 'motion-rise';
        const play = (node: HTMLElement, name: string) => {
            if (reduce.matches || document.hidden || running.size >= 4 || node.contains(document.activeElement)) return;
            running.add(node);
            if (name === 'motion-enter') roll(node);
            node.classList.add(name);
            const animations = node.getAnimations({ subtree: true }).filter(a => a instanceof CSSAnimation);
            if (!animations.length) { finish(node); return; }
            pending.set(node, animations.length);
            // Safety net: never leave a motion class behind if an end event is lost.
            const end = Math.max(...animations.map(a => Number(a.effect?.getComputedTiming().endTime) || 0));
            timers.set(node, window.setTimeout(() => finish(node), Math.max(2400, end + 400)));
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
            // Returning to a tab should never replay what the reader is already looking at.
            targets.forEach(node => {
                const r = node.getBoundingClientRect();
                if (r.bottom > 0 && r.top < innerHeight) inView.add(node);
            });
        };
        // Ink wash (§9-H reinterpreted): drifts in when it reaches the middle band of the viewport, away when it leaves.
        const inks = Array.from(document.querySelectorAll<HTMLElement>('.ink'));
        let ink: IntersectionObserver | undefined;
        // Intro cover (§9-I reinterpreted): pinned while the first 75% of a viewport is scrolled, scrubbed by --cover-p.
        const cover = document.querySelector<HTMLElement>('.intro');
        const header = document.querySelector<HTMLElement>('.site-header');
        let frame = 0;
        const paint = () => {
            frame = 0;
            if (!cover?.hasAttribute('data-cover')) return;
            const p = Math.min(1, Math.max(0, window.scrollY / (innerHeight * .75)));
            const gone = p >= 1;
            // Coming back to the top replays the cover's entrance, like every other block.
            if (cover.hasAttribute('data-gone') && !gone) {
                cover.classList.remove('intro-play');
                void cover.offsetWidth;
                cover.classList.add('intro-play');
            }
            cover.style.setProperty('--cover-p', p.toFixed(4));
            cover.toggleAttribute('data-gone', gone);
            header?.toggleAttribute('data-over-cover', !gone);
        };
        const calm = () => {
            inks.forEach(node => node.removeAttribute('data-phase'));
            if (frame) cancelAnimationFrame(frame);
            frame = 0;
            cover?.removeAttribute('data-cover');
            cover?.removeAttribute('data-gone');
            cover?.classList.remove('intro-play');
            cover?.style.removeProperty('--cover-p');
            header?.removeAttribute('data-over-cover');
        };
        const reduced = () => { if (reduce.matches) { stop(); calm(); } };
        const scrolled = () => {
            header?.toggleAttribute('data-scrolled', window.scrollY > 8);
            if (cover?.hasAttribute('data-cover') && !frame) frame = requestAnimationFrame(paint);
        };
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
        window.addEventListener('resize', scrolled);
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
                        play(node, motionFor(node));
                    });
                }, { threshold: [0, .15] });
                targets.forEach(node => reveal?.observe(node));
                navigation = new IntersectionObserver(() => {
                    const visible = sections.filter(node => { const r = node.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
                    const current = visible.find(node => node.getBoundingClientRect().bottom > innerHeight * .25) ?? visible[0];
                    if (current) mark(current.id);
                }, { threshold: [0, .15, .5, 1] });
                sections.forEach(node => navigation?.observe(node));
                ink = new IntersectionObserver(entries => entries.forEach(entry => {
                    const node = entry.target as HTMLElement;
                    if (reduce.matches || document.hidden) return;
                    if (entry.isIntersecting) node.dataset.phase = 'entering';
                    else if (node.dataset.phase === 'entering') node.dataset.phase = 'leaving';
                }), { rootMargin: '-25% 0px -25% 0px' });
                inks.forEach(node => ink?.observe(node));
                // The cover pins, scrubs and plays its finite entrance only once the enhancement is known to work.
                if (!reduce.matches && cover) {
                    cover.setAttribute('data-cover', '');
                    cover.classList.add('intro-play');
                    paint();
                }
            }
        } catch {
            reveal?.disconnect(); navigation?.disconnect(); ink?.disconnect(); stop(); calm();
        }
        return () => {
            reveal?.disconnect(); navigation?.disconnect(); ink?.disconnect(); stop(); calm();
            links.forEach(link => link.removeAttribute('aria-current'));
            window.removeEventListener('scroll', scrolled);
            window.removeEventListener('resize', scrolled);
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
