'use client';

import { FC } from 'react';
import { Sheet } from '@/components/editors/csv/organisms/Sheet';

const SheetPage: FC = () => (
  <main className='bg-base-100 flex flex-col'>
    <Sheet />
  </main>
);

export default SheetPage;
