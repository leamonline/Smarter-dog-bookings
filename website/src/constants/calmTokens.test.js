import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/index.css', 'utf8');
const token = (name) => css.match(new RegExp(`--color-${name}: (#[0-9A-F]{6});`, 'i'))[1];

function luminance(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
};

const WHITE = '#FFFFFF';

describe('calm look colours', () => {
    it.each([
        ['ink', 'paper'], ['ink', 'sun'], ['ink', 'sun-tint'], ['ink', 'sky-tint'], ['ink', 'paper-deep'],
        ['quiet', 'paper'], ['quiet', 'paper-deep'], ['brand', 'paper'], ['brand', 'sky-tint'],
    ])('%s text on %s passes AA', (text, ground) => {
        expect(contrast(token(text), token(ground))).toBeGreaterThanOrEqual(4.5);
    });

    it('muted text, links and a selected day pass AA on white', () => {
        expect(contrast(token('quiet'), WHITE)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(token('brand'), WHITE)).toBeGreaterThanOrEqual(4.5);
    });

    it('control outlines reach 3:1 on white and paper', () => {
        expect(contrast(token('control'), WHITE)).toBeGreaterThanOrEqual(3);
        expect(contrast(token('control'), token('paper'))).toBeGreaterThanOrEqual(3);
    });
});
