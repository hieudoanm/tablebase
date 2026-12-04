import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { FC, ReactNode } from 'react';
import Footer from '@/components/molecules/Footer';
import Navbar from '@/components/molecules/Navbar';
import { BASE } from '@/lib/paths';
import './globals.css';

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('tablebase-theme');if(!t){t='tablebase-dark';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

const inter = Inter({ subsets: ['latin'] });

const GITHUB = 'https://github.com/hieudoanm/tablebase';
const LOGO = `${BASE}/logo.svg`;

const NAV_LINKS: { label: string; href: string }[] = [
  { label: 'Features', href: '/#features' },
  { label: 'Quickstart', href: '/#quickstart' },
  { label: 'Editors', href: '/editors/' },
  { label: 'Downloads', href: '/downloads/' },
];

const DESCRIPTION =
  'tablebase — a CSV and SQLite toolkit in a single Rust binary. Inspect, profile, query and convert delimited files and SQLite databases from the terminal.';

export const metadata: Metadata = {
  metadataBase: new URL('https://hieudoanm.github.io/tablebase/'),
  title: {
    default: 'tablebase — CSV & SQLite toolkit',
    template: '%s — tablebase',
  },
  description: DESCRIPTION,
  keywords: [
    'CSV',
    'SQLite',
    'TSV',
    'data toolkit',
    'Rust CLI',
    'data wrangling',
  ],
  authors: [{ name: 'Hieu Doan', url: 'https://hieudoanm.github.io' }],
  category: 'developer tools',
  openGraph: {
    siteName: 'tablebase',
    type: 'website',
    title: 'tablebase — CSV & SQLite toolkit',
    description: DESCRIPTION,
    url: 'https://hieudoanm.github.io/tablebase/',
  },
  twitter: { card: 'summary' },
  icons: {
    icon: [{ url: `${BASE}/favicon.svg`, type: 'image/svg+xml' }],
  },
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'tablebase',
      url: 'https://hieudoanm.github.io/tablebase/',
      description: DESCRIPTION,
    },
    {
      '@type': 'SoftwareApplication',
      name: 'tablebase',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'macOS, Linux, Windows',
      url: 'https://hieudoanm.github.io/tablebase/',
      description: DESCRIPTION,
    },
    {
      '@type': 'SoftwareSourceCode',
      name: 'tablebase',
      codeRepository: 'https://github.com/hieudoanm/tablebase',
      programmingLanguage: 'Rust',
      license: 'https://opensource.org/licenses/MIT',
    },
  ],
};

interface RootLayoutProps {
  children: ReactNode;
}

const RootLayout: FC<RootLayoutProps> = ({ children }) => (
  <html
    lang="en"
    data-theme="tablebase-dark"
    className={inter.className}
    suppressHydrationWarning>
    <body
      suppressHydrationWarning
      className="bg-base-100 text-base-content m-0 leading-relaxed">
      <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <Navbar
        name="tablebase"
        logoSrc={LOGO}
        links={NAV_LINKS}
        githubUrl={GITHUB}
      />
      {children}
      <Footer
        name="tablebase"
        tagline="CSV & SQLite toolkit · MIT licensed"
        githubUrl={GITHUB}
      />
    </body>
  </html>
);

export default RootLayout;
