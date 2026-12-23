import React from 'react';

const WIDTHS = [240, 360, 480, 640];

/**
 * A plain client-dog photo in the sizes scripts/optimize-images.js produces.
 * `sharp` lists the 800px original first, for photos shown larger than 640px
 * on a high-density screen (there is no AVIF at that size).
 */
const DogPhoto = ({ name, alt, sizes, sharp = false, className = '', ...props }) => {
    const set = (ext) => WIDTHS.map((w) => `/assets/${name}-${w}.${ext} ${w}w`).join(', ');
    return (
        <picture>
            {!sharp && <source srcSet={set('avif')} sizes={sizes} type="image/avif" />}
            <source srcSet={sharp ? `${set('webp')}, /assets/${name}.webp 800w` : set('webp')} sizes={sizes} type="image/webp" />
            <img src={`/assets/${name}.jpg`} alt={alt} width="800" height="800" loading="lazy" className={className} {...props} />
        </picture>
    );
};

export default DogPhoto;
