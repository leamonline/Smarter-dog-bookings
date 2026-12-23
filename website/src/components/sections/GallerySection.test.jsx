import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import GallerySection from './GallerySection';

describe('GallerySection', () => {
  it('shows real, described dog photos in a list the keyboard can scroll', () => {
    render(<GallerySection />);

    expect(screen.getByRole('heading', { name: 'Strike a pose, wet nose.' })).toBeInTheDocument();
    const photos = screen.getAllByRole('img');
    expect(photos).toHaveLength(5);
    for (const photo of photos) expect(photo).toHaveAccessibleName();
    expect(screen.getByRole('list', { name: /dogs we’ve groomed/ })).toHaveAttribute('tabindex', '0');
  });
});
