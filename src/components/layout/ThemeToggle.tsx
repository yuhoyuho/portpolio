'use client';

import { useSyncExternalStore } from 'react';

/** Light/dark switch. First visits follow the OS; a choice is stored per browser and applied before paint by the
 * inline script in app/layout.tsx. The server renders the same markup for every theme, so hydration never differs. */
const query = '(prefers-color-scheme: dark)';
const event = 'themechange';
function current(): 'light' | 'dark' {
    const chosen = document.documentElement.dataset.theme;
    if (chosen === 'light' || chosen === 'dark') return chosen;
    return window.matchMedia(query).matches ? 'dark' : 'light';
}
function subscribe(notify: () => void) {
    const media = window.matchMedia(query);
    media.addEventListener('change', notify);
    window.addEventListener(event, notify);
    return () => { media.removeEventListener('change', notify); window.removeEventListener(event, notify); };
}

export function ThemeToggle() {
    const theme = useSyncExternalStore(subscribe, current, () => null);
    const toggle = () => {
        const next = current() === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;
        // Storage can be unavailable (private mode, blocked site data): the switch still applies to this visit.
        try { localStorage.setItem('theme', next); } catch { /* keep the in-page choice only */ }
        window.dispatchEvent(new Event(event));
    };
    return <button type="button" className="theme-toggle" aria-label="다크 모드" aria-pressed={theme === null ? undefined : theme === 'dark'} onClick={toggle}>
        <svg className="theme-icon theme-icon-moon" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M15.5 12.6A6.5 6.5 0 0 1 7.4 4.5a6.5 6.5 0 1 0 8.1 8.1Z"/></svg>
        <svg className="theme-icon theme-icon-sun" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="3.5"/><path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6 16 16M4 16l1.4-1.4M14.6 5.4 16 4"/></svg>
    </button>;
}
