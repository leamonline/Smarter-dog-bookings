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
    expect(text).toContain('read-only access to your first name');
    expect(text).toContain('AI assistants cannot book, reschedule, cancel, take payments, or edit your profile');
    expect(text).toContain('Staff records, private salon notes, passwords, SMS verification codes, and card details are never shared');
    expect(text).toContain("that provider's privacy policy");
    expect(text).toContain('/oauth/consent');
    expect(text).toContain('Technical server logs exclude customer names, phone numbers, email addresses, and dog details');
    expect(text).toContain('access stops immediately when you disconnect it or when its 24-hour consent expires');
    expect(text).toContain('marked revoked or expired and kept alongside your account record until your account is deleted or you ask us to remove it');
    expect(text).not.toContain('kept only for access control until revoked or expired');
    expect(text).not.toContain('confirmed-booking permissions');
    expect(text).not.toContain('short-lived booking confirmation tokens');
  });
});
