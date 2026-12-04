import type { Metadata } from 'next';
import type { FC, ReactNode } from 'react';
import type { IconType } from 'react-icons';
import {
  PiAppleLogo,
  PiCode,
  PiDownloadSimple,
  PiFileCsv,
  PiLinuxLogo,
  PiPuzzlePiece,
  PiTerminal,
  PiWindowsLogo,
} from 'react-icons/pi';
import { SiJetbrains } from 'react-icons/si';

export const metadata: Metadata = {
  title: 'Downloads',
  description:
    'Download the tablebase CLI for macOS, Windows, and Linux, plus CSV/SQLite editor extensions for VS Code, Zed and JetBrains.',
  alternates: { canonical: '/downloads/' },
};

const GITHUB = 'https://github.com/hieudoanm/tablebase';
const RELEASES = `${GITHUB}/releases/latest/download`;
const RELEASE_PAGE = `${GITHUB}/releases/latest`;
const INSTALL_SH = `curl -fsSL ${GITHUB}/raw/master/scripts/install.sh | sh`;

interface Asset {
  label: string;
  href: string;
}

interface Cell {
  name: string;
  icon: IconType;
  desc: string;
  assets: Asset[];
}

const CLI: Cell[] = [
  {
    name: 'macOS (Silicon)',
    icon: PiAppleLogo,
    desc: 'Apple Silicon Macs — M1 and later.',
    assets: [
      {
        label: 'Apple Silicon',
        href: `${RELEASES}/cli-tablebase-aarch64-apple-darwin`,
      },
    ],
  },
  {
    name: 'macOS (Intel)',
    icon: PiAppleLogo,
    desc: 'Intel-based Macs.',
    assets: [
      { label: 'Intel', href: `${RELEASES}/cli-tablebase-x86_64-apple-darwin` },
    ],
  },
  {
    name: 'Linux',
    icon: PiLinuxLogo,
    desc: 'x86_64 GNU/Linux distributions.',
    assets: [
      {
        label: 'x86_64',
        href: `${RELEASES}/cli-tablebase-x86_64-unknown-linux-gnu`,
      },
    ],
  },
  {
    name: 'Windows',
    icon: PiWindowsLogo,
    desc: 'Windows 10/11, x86_64.',
    assets: [
      {
        label: '.exe',
        href: `${RELEASES}/cli-tablebase-x86_64-pc-windows-msvc.exe`,
      },
    ],
  },
];

const EDITOR_EXT: Cell[] = [
  {
    name: 'VS Code',
    icon: PiCode,
    desc: 'Rainbow column highlighting, CSV inspect/stats and SQLite commands — a Rainbow CSV / Edit CSV replacement.',
    assets: [
      {
        label: 'VS Code (.vsix)',
        href: `${RELEASES}/extension-vscode-tablebase.vsix`,
      },
    ],
  },
  {
    name: 'Zed',
    icon: PiTerminal,
    desc: 'Zed editor extension — CSV inspect, head and stats slash commands.',
    assets: [
      {
        label: 'Zed (.tar.gz)',
        href: `${RELEASES}/extension-zed-tablebase.tar.gz`,
      },
    ],
  },
  {
    name: 'JetBrains',
    icon: SiJetbrains,
    desc: 'IntelliJ Platform plugin for JetBrains IDEs — CSV/SQLite actions via the tablebase CLI.',
    assets: [
      {
        // Versioned asset name — bump together with pluginVersion in
        // packages/extensions/editors/jetbrains/gradle.properties.
        label: 'JetBrains (.zip)',
        href: `${RELEASES}/extension-jetbrains-tablebase-0.0.1.zip`,
      },
    ],
  },
];

const WEB_EDITORS: Cell[] = [
  {
    name: 'Lite editor',
    icon: PiFileCsv,
    desc: 'Single-grid CSV/TSV editor — open, edit, export. Runs in the browser, no install.',
    assets: [{ label: 'Open lite editor', href: '/editors/lite/' }],
  },
  {
    name: 'Full editor',
    icon: PiFileCsv,
    desc: 'Multi-sheet workbook with formulas, filters, comments and XLSX export.',
    assets: [{ label: 'Open full editor', href: '/editors/full/' }],
  },
];

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: IconType;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className='mb-12 last:mb-0'>
      <h2 className='text-base-content mb-6 flex items-center gap-2 text-2xl leading-tight'>
        <Icon className='text-primary h-6 w-6' />
        {title}
      </h2>
      {children}
    </div>
  );
}

function CardGrid({ cells, cols }: { cells: Cell[]; cols: string }) {
  const visible = cells.filter((c) => c.assets.length > 0);
  if (visible.length === 0) return null;
  return (
    <div className={`grid grid-cols-1 gap-6 sm:grid-cols-2 ${cols}`}>
      {visible.map((c) => (
        <div
          key={c.name}
          className='card border-base-300 bg-base-100 border p-6'>
          <div className='bg-primary/10 text-primary mb-3.5 flex h-11 w-11 items-center justify-center rounded-lg'>
            <c.icon className='h-6 w-6' />
          </div>
          <h3 className='text-base-content m-0 text-lg leading-tight'>
            {c.name}
          </h3>
          <p className='text-base-content/60 mt-1 text-sm'>{c.desc}</p>
          <div className='mt-4 flex flex-col gap-2'>
            {c.assets.map((a) => (
              <a
                key={a.href}
                href={a.href}
                className='btn btn-primary btn-sm gap-2'>
                <PiDownloadSimple className='h-3.5 w-3.5' />
                {a.label}
              </a>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const Downloads: FC = () => (
  <main>
    <section className='py-20'>
      <div className='mx-auto w-full max-w-6xl px-5'>
        <div className='mx-auto mb-12 max-w-2xl text-center'>
          <h1 className='m-0 text-4xl leading-tight tracking-normal text-balance'>
            Download tablebase
          </h1>
          <p className='text-base-content/60 mt-3 text-lg'>
            CSV &amp; SQLite toolkit in one Rust binary — plus editor
            extensions and browser editors.
          </p>
          <p className='text-base-content/60 mt-3 text-lg'>
            Assets are in the{' '}
            <a href={RELEASE_PAGE} className='text-primary'>
              latest release
            </a>
            .
          </p>
        </div>

        <Section icon={PiTerminal} title='CLI'>
          <CardGrid cells={CLI} cols='lg:grid-cols-4' />
        </Section>

        <Section icon={PiPuzzlePiece} title='Editor Extensions'>
          <CardGrid cells={EDITOR_EXT} cols='lg:grid-cols-3' />
        </Section>

        <Section icon={PiFileCsv} title='Web Editors'>
          <CardGrid cells={WEB_EDITORS} cols='lg:grid-cols-2' />
        </Section>

        <div className='border-base-300 bg-base-200/50 rounded-2xl border p-6'>
          <h2 className='text-base-content m-0 mb-2 flex items-center gap-2 text-lg leading-tight'>
            <PiTerminal className='text-primary h-5 w-5' />
            Install from source
          </h2>
          <p className='text-base-content/60 mb-4 text-sm'>
            tablebase builds locally with your Rust toolchain — the script
            clones the repository and runs{' '}
            <code>cargo install --path crates/tablebase-cli</code>. Requires{' '}
            <a href='https://rustup.rs' className='text-primary'>
              rustup
            </a>
            .
          </p>
          <pre className='bg-base-300 overflow-x-auto rounded-lg p-4 font-mono text-sm'>
            <code>{INSTALL_SH}</code>
          </pre>
        </div>
      </div>
    </section>
  </main>
);

export default Downloads;
