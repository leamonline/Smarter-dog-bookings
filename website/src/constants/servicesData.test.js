import { describe, expect, it } from 'vitest';
import { services, additionalServices } from './servicesData';

describe('approved customer service facts (#1073)', () => {
    it('publishes the portal names and approved prices without extra trimming claims', () => {
        expect(services.map(({ title, price }) => [title, price])).toEqual([
            ['Full Groom', 'From £42'], ['Bath & Brush', 'From £38'], ['Bath & De-shed', 'From £38'],
        ]);
        for (const service of services.slice(1)) {
            expect(service.description).not.toMatch(/nail|hygiene|face|feet|trim/i);
            expect(service.description).toMatch(/bath, blow-dry/i);
        }
        expect(additionalServices.puppyIntro).toMatchObject({ title: 'Puppy Groom', price: 'From £38' });
    });

    // The same figures as PRICING in the booking app (src/constants/salon.ts), except the
    // large Puppy Groom, which PRICING still has as not offered.
    it('publishes the guide price for each dog size, and "From" is the lowest of them', () => {
        const { puppyIntro } = additionalServices;
        expect(Object.fromEntries([...services, puppyIntro].map(({ title, prices }) => [title, prices]))).toEqual({
            'Full Groom': { small: 42, medium: 46, large: 60 },
            'Bath & Brush': { small: 38, medium: 42, large: 55 },
            'Bath & De-shed': { small: 38, medium: 42, large: 55 },
            'Puppy Groom': { small: 38, medium: 38, large: 38 },
        });
        for (const { price, prices } of services) {
            expect(price).toBe(`From £${Math.min(...Object.values(prices))}`);
        }
    });
});
