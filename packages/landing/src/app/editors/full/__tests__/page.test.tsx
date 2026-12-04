import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

vi.mock('@/components/editors/csv/organisms/Sheet', () => ({
  __esModule: true,
  Sheet: () => <div data-testid='csv-editor'>Editor</div>,
}));

import SheetPage from '@/app/editors/full/page';

describe('SheetPage', () => {
  it('renders Editor', () => {
    render(<SheetPage />);
    expect(screen.getByTestId('csv-editor')).toBeInTheDocument();
  });
});
