import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import HeroSection from './HeroSection';
import { useHolidayNotices } from '../../hooks/useHolidayNotices';

vi.mock('../../hooks/useHolidayNotices', () => ({
  useHolidayNotices: vi.fn(() => []),
}));

describe('HeroSection', () => {
  it('renders hero headline', () => {
    render(<HeroSection onBookClick={() => {}} />);

    expect(screen.getByRole('heading', { level: 1, name: /Come scruffy\.\s*Leave gorgeous\./i })).toBeInTheDocument();
  });

  it('has one lead button, the booking button', () => {
    const { container } = render(<HeroSection onBookClick={() => {}} />);

    const lead = container.querySelectorAll('.btn-lead');
    expect(lead).toHaveLength(1);
    expect(lead[0]).toBe(screen.getByRole('button', { name: /Book your dog online/i }));
  });

  it('calls onBookClick from hero button', () => {
    const onBookClick = vi.fn();
    render(<HeroSection onBookClick={onBookClick} />);

    fireEvent.click(screen.getByRole('button', { name: /Book your dog online/i }));
    expect(onBookClick).toHaveBeenCalledWith('Hero Section');
  });

  it('shows no holiday card when nothing is scheduled', () => {
    render(<HeroSection onBookClick={() => {}} />);

    expect(screen.queryByRole('button', { name: /Book for our return/i })).not.toBeInTheDocument();
  });

  it.each(['upcoming', 'away'])('replaces the booking group while a %s holiday card is visible, then restores it', (phase) => {
    const onBookClick = vi.fn();
    vi.mocked(useHolidayNotices).mockReturnValue([{ id: 'holiday', phase, closed_from: '2026-09-10', reopens_on: '2026-09-21' }]);
    const { rerender } = render(<HeroSection onBookClick={onBookClick} />);

    expect(screen.queryByRole('button', { name: /Book your dog online/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Book for our return' }));
    expect(onBookClick).toHaveBeenCalledWith('Holiday Notice');

    vi.mocked(useHolidayNotices).mockReturnValue([]);
    rerender(<HeroSection onBookClick={onBookClick} />);
    expect(screen.queryByRole('button', { name: 'Book for our return' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Book your dog online/i })).toBeInTheDocument();
  });

  it('shows one real dog, described, and loads it first', () => {
    render(<HeroSection onBookClick={() => {}} />);
    const photo = screen.getByRole('img', { name: /freshly groomed white poodle cross/i });
    expect(screen.getAllByRole('img')).toEqual([photo]);
    expect(photo).toHaveAttribute('loading', 'eager');
  });

  it('states the rating and founding year from the shared facts', () => {
    render(<HeroSection onBookClick={() => {}} />);
    expect(screen.getByText(/4\.9 on Google, and here since 1982/)).toBeInTheDocument();
  });

  it('draws the swash under "gorgeous." only', () => {
    const { container } = render(<HeroSection onBookClick={() => {}} />);
    const swash = container.querySelector('h1 svg.swash-draw');
    expect(swash.parentElement.textContent).toBe('gorgeous.');
  });
});
