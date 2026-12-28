import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PrivacyPolicyPage from './PrivacyPolicyPage';

describe('PrivacyPolicyPage', () => {
  it('gives email and WhatsApp contact without writing the phone number out', () => {
    render(<MemoryRouter><PrivacyPolicyPage /></MemoryRouter>);
    const main = screen.getByRole('main');

    expect(screen.getByRole('link', { name: 'send us a message' })).toHaveAttribute('href', 'https://wa.me/447873329440');
    expect(main.textContent).toContain('bookings@smarterdog.co.uk');
    expect(document.body.textContent).not.toMatch(/7873\s?329440/);
  });

  it('shows December 2026 update date and UK GDPR disclosures for optional AI assistant linking', () => {
    render(<MemoryRouter><PrivacyPolicyPage /></MemoryRouter>);
    const main = within(screen.getByRole('main'));

    expect(main.getByText(/December 2026/)).toBeInTheDocument();
    expect(main.getByRole('heading', { name: 'Optional AI Assistant Account Linking' })).toBeInTheDocument();

    const text = screen.getByRole('main').textContent;
    expect(text).toContain('completely optional');
    expect(text).toContain('smarterdog.co.uk/book');
    expect(text).toContain('Staff records, private salon notes, passwords, SMS verification codes, and card details are never shared');
    expect(text).toContain("that provider's privacy policy");
    expect(text).toContain('/oauth/consent');
    expect(text).toContain('Technical server logs exclude customer names, phone numbers, email addresses, and dog details');
    expect(text).toContain('short-lived booking confirmation tokens');
  });
});
