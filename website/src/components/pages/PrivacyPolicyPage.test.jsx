import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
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
});
