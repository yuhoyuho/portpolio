/** One list for the header, the mobile menu and the footer. */
export const navItems = [
    { href: '/', label: 'Home' },
    { href: '/projects/', label: 'Projects' },
    { href: '/experience/', label: 'Experience' },
    { href: '/tech/', label: 'Tech' },
    { href: '/about/', label: 'About' },
] as const;
export const contactItem = { href: '/contact/', label: 'Contact' } as const;
