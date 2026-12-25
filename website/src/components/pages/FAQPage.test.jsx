import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import FAQPage from './FAQPage';
import { faqSchemaFor } from '../../seo/publicSeo';

const renderPage = (props) => render(<MemoryRouter><FAQPage {...props} /></MemoryRouter>);

describe('FAQPage', () => {
  it('gives search engines exactly the questions and answers a visitor can read', () => {
    renderPage();
    const main = within(screen.getByRole('main'));
    const shown = main.getAllByRole('group').map((item) => ({
      name: item.querySelector('h3').textContent,
      text: item.querySelector('p').textContent,
    }));
    const given = faqSchemaFor('/faq').mainEntity.map((q) => ({ name: q.name, text: q.acceptedAnswer.text }));
    expect(shown).toEqual(given);
    expect(shown).toHaveLength(11);
  });

  it('starts closed and keeps one answer open while another is read', async () => {
    renderPage();
    const [first, second] = within(screen.getByRole('main')).getAllByRole('group');
    expect(first).not.toHaveAttribute('open');
    await userEvent.click(first.querySelector('summary'));
    await userEvent.click(second.querySelector('summary'));
    expect(first).toHaveAttribute('open');
    expect(second).toHaveAttribute('open');
  });

  it('explains accounts, messages and the deposit, and shows no phone number', () => {
    renderPage();
    const main = screen.getByRole('main');
    expect(main).toHaveTextContent('Why do I need an account before I can see times?');
    expect(main).toHaveTextContent('If you miss two appointments in 12 months, we\'ll ask for a £10 deposit when you book again');
    expect(main).toHaveTextContent('Cancelling on the day counts as a missed appointment.');
    expect(main).toHaveTextContent('We are open Monday, Tuesday, and Wednesday from 8:30am to 3:00pm.');
    expect(main.querySelector('a[href^="tel:"]')).toBeNull();
    expect(main.textContent).not.toMatch(/07873|\+44/);
  });

  it('leads with WhatsApp, then booking', async () => {
    const onBookClick = vi.fn();
    renderPage({ onBookClick });
    const main = within(screen.getByRole('main'));
    const whatsApp = main.getByRole('link', { name: 'WhatsApp us' });
    const book = main.getByRole('button', { name: 'Book online' });
    expect(whatsApp.compareDocumentPosition(book) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await userEvent.click(book);
    expect(onBookClick).toHaveBeenCalledWith('FAQ Page');
  });
});
