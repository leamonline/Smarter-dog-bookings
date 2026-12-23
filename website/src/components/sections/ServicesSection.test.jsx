import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import ServicesSection from './ServicesSection';
import { colors } from '../../constants/colors';

describe('ServicesSection', () => {
  it('renders section heading', () => {
    render(<ServicesSection />);
    expect(screen.getByText('How we care for your dog')).toBeInTheDocument();
  });

  it('renders core service cards', () => {
    render(<ServicesSection />);

    expect(screen.getByText('Full Groom')).toBeInTheDocument();
    expect(screen.getByText('Bath & Brush')).toBeInTheDocument();
    expect(screen.getByText('Bath & De-shed')).toBeInTheDocument();
    expect(screen.getByText('Puppy Groom')).toBeInTheDocument();
  });

  it.each([
    ['Full Groom', ['From £42', 'From £46', 'From £60']],
    ['Bath & Brush', ['From £38', 'From £42', 'From £55']],
    ['Bath & De-shed', ['From £38', 'From £42', 'From £55']],
    ['Puppy Groom', ['From £38', 'From £38', 'Not available']],
  ])('shows the starting price of a %s for small, medium and large dogs', (name, prices) => {
    render(<ServicesSection />);
    const card = screen.getByRole('heading', { name }).parentElement;
    expect(within(card).getAllByRole('term').map((el) => el.textContent)).toEqual(['Small', 'Medium', 'Large']);
    expect(within(card).getAllByRole('definition').map((el) => el.textContent)).toEqual(prices);
    expect(screen.getByText(/These are starting prices/)).toBeInTheDocument();
  });

  it('renders additional services', () => {
    render(<ServicesSection />);

    expect(screen.getByText('Ear Cleaning')).toBeInTheDocument();
    expect(screen.getByText('Anal Gland Expression')).toBeInTheDocument();
    expect(screen.getByText('Nail Clipping')).toBeInTheDocument();
  });

  it('uses the brand-blue band on the main section', () => {
    const { container } = render(<ServicesSection />);
    const section = container.querySelector('section');
    expect(section).toHaveStyle({ backgroundColor: colors.blueBand });
  });
});
