import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TermsPage from './TermsPage';

describe('TermsPage cancellations', () => {
  it("publishes the owner's no-show wording word for word (ADR 015)", () => {
    render(
      <MemoryRouter>
        <TermsPage />
      </MemoryRouter>,
    );
    const main = within(screen.getByRole('main'));
    expect(main.getByRole('heading', { name: 'Cancellations & No-Shows' })).toBeInTheDocument();
    for (const line of [
      "We know life doesn't always go to plan! If you need to cancel your dog's appointment, we'd really appreciate as much notice as possible.",
      'You can cancel online any time before the day of your appointment.',
      'Cancellations on the day and missed appointments both count as no-shows.',
      'Two no-shows in 12 months means a £10 deposit to secure future bookings. This will be taken off the cost of the groom.',
      "If you've paid a deposit and cancel at least 24 hours before your appointment, you can choose a full refund or credit on your account. With less notice, we'll normally keep the deposit. This doesn't affect your legal rights.",
      'Giving us a little notice means we can offer your appointment to another dog who might be waiting for a pamper.',
      'Thank you for your understanding and for supporting our little salon.',
    ]) {
      expect(main.getByText(line)).toBeInTheDocument();
    }
    expect(main.queryByText(/non-refundable/)).toBeNull();
    expect(main.queryByText(/24 hours' notice/)).toBeNull();
    expect(main.queryByText(/case-by-case basis and must be paid/)).toBeNull();
  });
});

describe('TermsPage contents', () => {
  it('links to every section, in order', () => {
    render(
      <MemoryRouter>
        <TermsPage />
      </MemoryRouter>,
    );
    const main = screen.getByRole('main');
    const headings = within(main).getAllByRole('heading', { level: 2 });
    expect(headings).toHaveLength(13);
    for (const nav of main.querySelectorAll('nav')) {
      const links = [...nav.querySelectorAll('a')];
      expect(links.map((link) => link.textContent)).toEqual(headings.map((heading) => heading.textContent));
      links.forEach((link, i) => {
        expect(main.querySelector(link.getAttribute('href'))).toContainElement(headings[i]);
      });
    }
  });
});

describe('TermsPage vaccinations', () => {
  it('requires second vaccinations for puppies and recommends them for other dogs', () => {
    render(
      <MemoryRouter>
        <TermsPage />
      </MemoryRouter>,
    );
    const main = within(screen.getByRole('main'));
    expect(main.getByText('Puppies must have had their second vaccinations before their appointment.')).toBeInTheDocument();
    expect(main.getByText("For all other dogs, we strongly recommend that vaccinations are up to date, but this remains the owner's responsibility.")).toBeInTheDocument();
  });
});

describe('TermsPage grooming services', () => {
  it('says anal gland expression costs extra', () => {
    render(
      <MemoryRouter>
        <TermsPage />
      </MemoryRouter>,
    );
    const main = within(screen.getByRole('main'));
    expect(main.getByText('Nail trims and ear cleaning are included within a full groom or available as walk-in services.')).toBeInTheDocument();
    expect(main.getByText('Anal gland expression is not included in a full groom. It is an extra £10, or available as a walk-in service.')).toBeInTheDocument();
  });
});

describe('TermsPage late collection and photos', () => {
  it('mentions no late collection fee and shares photos only with permission', () => {
    render(
      <MemoryRouter>
        <TermsPage />
      </MemoryRouter>,
    );
    const main = within(screen.getByRole('main'));
    expect(main.getByText('Dogs must be collected promptly when notified.')).toBeInTheDocument();
    expect(main.queryByText(/late collection/i)).toBeNull();
    expect(main.getByText("We'll only share photos of your dog on our social media or in our grooming portfolio if you've given us permission first.")).toBeInTheDocument();
    expect(main.queryByText(/We may take photos/)).toBeNull();
  });
});

describe('TermsPage optional AI assistant access', () => {
  it('explains optionality, read-only boundaries, non-holding availability views, and safe disconnection', () => {
    render(
      <MemoryRouter>
        <TermsPage />
      </MemoryRouter>,
    );
    const main = within(screen.getByRole('main'));
    expect(main.getByRole('heading', { name: 'Optional AI Assistant Access' })).toBeInTheDocument();
    expect(main.queryByRole('heading', { name: 'Optional AI Assistant Bookings' })).toBeNull();

    const text = screen.getByRole('main').textContent;
    expect(text).toContain('completely optional');
    expect(text).toContain('smarterdog.co.uk/book');
    expect(text).toContain('Customer AI assistant access is read-only');
    expect(text).toContain('cannot book, reschedule, or cancel appointments, take payments, or edit your account details');
    expect(text).toContain('does not hold a slot');
    expect(text).toContain('disconnect an AI assistant at any time without affecting your existing appointments');
  });
});
