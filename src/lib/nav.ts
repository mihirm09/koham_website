// Navigation from requirements Section 7. Legal and help pages live in the footer.
export interface NavLink { label: string; href: string }
export interface NavGroup { label: string; links: NavLink[] }

export const navGroups: (NavGroup | NavLink)[] = [
  {
    label: 'About',
    links: [
      { label: 'About Koham', href: '/about/' },
      { label: 'Meet the Counsellor', href: '/meet-the-counsellor/' },
      { label: 'Therapeutic Approach', href: '/therapeutic-approach/' },
    ],
  },
  {
    label: 'Services',
    links: [
      { label: 'Services', href: '/services/' },
      { label: 'Fees and Pricing', href: '/fees/' },
      { label: 'Frequently Asked Questions', href: '/faq/' },
    ],
  },
  { label: 'Blog and Resources', href: '/blog/' },
];

export const CONTACT_HREF = '/begin-a-conversation/';
export const HELP_HREF = '/help-now/';
export const FEEDBACK_HREF = '/client-feedback/';
