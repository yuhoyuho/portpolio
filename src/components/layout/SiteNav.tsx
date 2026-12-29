'use client';

import Link from 'next/link';
import { useSelectedLayoutSegments } from 'next/navigation';
import { ViewTransition } from 'react';
import { Icon } from '@/components/ui/Icon';
import { contactItem, navItems } from './nav';

const MENU = 'site-menu';
/** Detail pages keep their parent marked: "page" for the page itself, "true" for the section it belongs to. */
function current(here: string, href: string) {
    return here === href ? 'page' as const : href !== '/' && here.startsWith(href) ? 'true' as const : undefined;
}

/** Links in the bar from 48rem. Below that one button opens the same links as a native popover, so it also works before JavaScript loads. */
export function SiteNav() {
    // The matched route, not the address bar: one 404 file answers every unknown address, and its markup must match on load.
    const pathname = ['', ...useSelectedLayoutSegments(), ''].join('/');
    const close = () => document.getElementById(MENU)?.hidePopover();
    return <>
        <nav className="site-nav" aria-label="주 메뉴">
            <ul className="nav-list" role="list">{navItems.map(({ href, label }) => {
                const here = current(pathname, href);
                return <li key={href}><Link className="nav-link" href={href} aria-current={here}>
                    {label}
                    {/* Shared name: the line glides to the next link while the page changes. */}
                    {here && <ViewTransition name="nav-line" share="nav-line" default="none"><span className="nav-line" aria-hidden="true"/></ViewTransition>}
                </Link></li>;
            })}</ul>
        </nav>
        <Link className="action action-secondary action-small header-contact" href={contactItem.href} aria-current={current(pathname, contactItem.href)}>{contactItem.label}<Icon name="arrow"/></Link>
        <button className="menu-button" type="button" popoverTarget={MENU} aria-label="메뉴"><span aria-hidden="true"/><span aria-hidden="true"/></button>
        <nav className="menu" id={MENU} popover="auto" aria-label="모바일 메뉴">
            <ul role="list">{[...navItems, contactItem].map(({ href, label }) => <li key={href}>
                <Link href={href} aria-current={current(pathname, href)} onClick={close}>{label}<Icon name="arrow"/></Link>
            </li>)}</ul>
        </nav>
    </>;
}
