import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

vi.mock('@/components/editors/csv/organisms/LiteSheet', () => ({
  __esModule: true,
  LiteSheet: () => <div data-testid='lite-csv'>LiteSheet</div>,
}));

import LiteSheetPage from '@/app/editors/lite/page';

describe('LiteSheetPage', () => {
  it('renders LiteSheet', () => {
    render(<LiteSheetPage />);
    expect(screen.getByTestId('lite-csv')).toBeInTheDocument();
  });
});
