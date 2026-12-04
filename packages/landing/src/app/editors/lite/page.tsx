'use client';

import { FC } from 'react';
import { LiteSheet } from '@/components/editors/csv/organisms/LiteSheet';

const LiteSheetPage: FC = () => (
  <div className='flex h-[calc(100dvh-4rem)] flex-col overflow-hidden'>
    <LiteSheet />
  </div>
);

export default LiteSheetPage;
