import { render, screen } from '@testing-library/react';
import { App } from './App';

describe('App', () => {
  it('shows the title from the English translation file', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Finance dashboard' }),
    ).toBeInTheDocument();
  });
});
