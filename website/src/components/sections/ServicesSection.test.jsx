import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ServicesSection from './ServicesSection';

const renderSection = () => render(<MemoryRouter><ServicesSection /></MemoryRouter>);
const pricesFor = (name) => {
  const row = screen.getByRole('heading', { name }).closest('li');
  return within(row).getAllByRole('definition').map((el) => el.textContent);
};

describe('ServicesSection', () => {
  it('shows every bookable service with a price for each dog size', () => {
    renderSection();

    expect(screen.getByRole('heading', { name: 'How we care for your dog' })).toBeInTheDocument();
    expect(pricesFor('Full Groom')).toEqual(['£42', '£46', '£60']);
    expect(pricesFor('Bath & Brush')).toEqual(['£38', '£42', '£55']);
    expect(pricesFor('Bath & De-shed')).toEqual(['£38', '£42', '£55']);
    expect(pricesFor('Puppy Groom')).toEqual(['£38', '£38', '–Not available']);
  });

  it('says the prices are guides', () => {
    renderSection();
    expect(screen.getByText(/The final price depends on your dog’s coat/)).toBeInTheDocument();
  });

  it('lists the walk-ins, which nobody has to book', () => {
    renderSection();

    expect(screen.getByRole('heading', { name: 'Walk-ins, no booking needed' })).toBeInTheDocument();
    for (const name of ['Ear Cleaning', 'Anal Gland Expression', 'Nail Clipping']) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    }
  });
});
