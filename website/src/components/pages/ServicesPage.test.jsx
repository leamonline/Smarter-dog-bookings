import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ServicesPage from './ServicesPage';

const renderPage = () =>
  render(
    <MemoryRouter>
      <ServicesPage />
    </MemoryRouter>
  );

describe('ServicesPage', () => {
  it('renders heading and intro copy', () => {
    renderPage();

    expect(screen.getByText(/How we look after your dog/i)).toBeInTheDocument();
    expect(screen.getByText(/Calm, careful grooming/i)).toBeInTheDocument();
  });

  it('renders pricing tier cards', () => {
    renderPage();

    expect(screen.getByText('Full Groom')).toBeInTheDocument();
    expect(screen.getByText('Bath & Brush')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Bath & De-shed' })).toBeInTheDocument();
  });

  it('renders process timeline section', () => {
    renderPage();

    expect(screen.getByText(/What to expect on the day/i)).toBeInTheDocument();
    expect(screen.getByText(/We take things at your dog's pace/i)).toBeInTheDocument();
  });

  it('puts each service\'s own sticker on its box', () => {
    renderPage();

    const stickerFor = (name) => screen.getByRole('heading', { name }).parentElement.querySelector('.sticker img');
    expect(stickerFor('Full Groom')).toHaveAttribute('src', '/assets/icons/full-groom.jpg');
    expect(stickerFor('Bath & Brush')).toHaveAttribute('src', '/assets/icons/maintenance-groom.jpg');
    expect(stickerFor('Bath & De-shed')).toHaveAttribute('src', '/assets/icons/deshedding.jpg');
    expect(stickerFor('Puppy Groom')).toHaveAttribute('src', '/assets/icons/puppy-intro.jpg');

    const walkIns = screen.getByText('Nail Clipping').closest('ul');
    expect([...walkIns.querySelectorAll('.sticker img')].map((img) => img.getAttribute('src'))).toEqual([
      '/assets/icons/nail-trim.jpg', '/assets/icons/ear-cleaning.jpg', '/assets/icons/anal-gland.jpg',
    ]);
  });

  it('lights up the chosen size on every service and keeps every price on show', () => {
    const { container } = renderPage();
    const lit = () => [...container.querySelectorAll('.price-lit')].map((row) => row.textContent);
    expect(lit()).toEqual([]);

    const sizes = screen.getByRole('group', { name: 'How big is your dog?' });
    fireEvent.click(within(sizes).getByRole('radio', { name: /^Large/ }));
    expect(lit()).toEqual(['LargeFrom £60', 'LargeFrom £55', 'LargeFrom £55', 'LargeNot available']);
    expect(screen.getAllByRole('definition')).toHaveLength(12);

    fireEvent.click(within(sizes).getByRole('radio', { name: /^Small/ }));
    expect(lit()).toEqual(['SmallFrom £42', 'SmallFrom £38', 'SmallFrom £38', 'SmallFrom £38']);
  });
});
