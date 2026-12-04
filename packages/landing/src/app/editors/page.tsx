import type { Metadata } from 'next';
import Link from 'next/link';
import type { FC } from 'react';
import type { IconType } from 'react-icons';
import { PiFileCsv, PiTable, PiMicrosoftExcelLogo } from 'react-icons/pi';

export const metadata: Metadata = {
  title: 'Editors',
  description:
    'CSV and spreadsheet editors that run entirely in the browser — a lightweight grid editor and a full multi-sheet workbook.',
  alternates: { canonical: '/editors/' },
};

interface EditorCard {
  href: string;
  title: string;
  tagline: string;
  description: string;
  points: string[];
  icon: IconType;
  cta: string;
}

const EDITORS: EditorCard[] = [
  {
    href: '/editors/lite/',
    title: 'Lite editor',
    tagline: 'Open, edit, export',
    description:
      'A single-grid CSV/TSV editor with live cell editing, undo/redo and CSV/TSV/XLSX export. Everything stays in this tab — no account, no upload.',
    points: [
      'Open .csv/.tsv files or paste data directly',
      'Cell editing with formulas, number formats and find/replace',
      'Export to CSV, TSV or Excel-compatible XML',
    ],
    icon: PiFileCsv,
    cta: 'Open lite editor',
  },
  {
    href: '/editors/full/',
    title: 'Full editor',
    tagline: 'A spreadsheet workspace',
    description:
      'A multi-sheet workbook with a toolbar, comments, filters, frozen panes, a formula engine and localStorage persistence — all in the browser.',
    points: [
      'Multiple sheets with tabs, frozen rows/columns and comments',
      'Formulas, autofill, sorting, filtering and a shortcuts modal',
      'Workbooks persist locally; export any sheet to CSV/TSV/XLSX',
    ],
    icon: PiTable,
    cta: 'Open full editor',
  },
];

const EditorsIndex: FC = () => (
  <main>
    <section className='py-20'>
      <div className='mx-auto w-full max-w-6xl px-5'>
        <div className='mx-auto mb-12 max-w-2xl text-center'>
          <div className='bg-primary/10 text-primary mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl'>
            <PiMicrosoftExcelLogo className='h-6 w-6' />
          </div>
          <h1 className='m-0 text-4xl leading-tight tracking-normal text-balance'>
            Table editors
          </h1>
          <p className='text-base-content/60 mt-3 text-lg'>
            Two spreadsheet editors that run entirely in your browser — pick
            the one that fits the job.
          </p>
        </div>

        <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
          {EDITORS.map((editor) => (
            <div
              key={editor.href}
              className='card border-base-300 bg-base-100 flex flex-col border p-6'>
              <div className='flex items-center gap-3'>
                <div className='bg-primary/10 text-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-lg'>
                  <editor.icon className='h-6 w-6' />
                </div>
                <div>
                  <h2 className='text-base-content m-0 text-lg leading-tight'>
                    {editor.title}
                  </h2>
                  <p className='text-primary text-sm font-semibold'>
                    {editor.tagline}
                  </p>
                </div>
              </div>
              <p className='text-base-content/70 mt-4 text-sm leading-relaxed'>
                {editor.description}
              </p>
              <ul className='mt-4 space-y-2'>
                {editor.points.map((point) => (
                  <li
                    key={point}
                    className='text-base-content/70 flex items-start gap-2 text-sm'>
                    <span className='text-primary mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full' />
                    {point}
                  </li>
                ))}
              </ul>
              <div className='mt-6'>
                <Link
                  href={editor.href}
                  className='btn btn-primary btn-sm'>
                  {editor.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  </main>
);

export default EditorsIndex;
