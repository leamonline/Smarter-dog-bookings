import React from 'react';
import { Link } from 'react-router-dom';

const HoundslySection = () => (
    <section className="px-5 sm:px-8 py-9 md:py-14">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <picture>
                <source srcSet="/assets/houndsly-shampoo.webp" type="image/webp" />
                <img
                    src="/assets/houndsly-shampoo.jpg"
                    alt="Houndsly natural shampoo beside a freshly washed dog"
                    width="1024"
                    height="1024"
                    loading="lazy"
                    className="w-full aspect-[5/4] md:aspect-square object-cover rounded-panel"
                />
            </picture>
            <div>
                <img src="/assets/houndsly-logo-rainbow.png" alt="Houndsly Pet Products" className="h-20 w-auto" width="600" height="446" loading="lazy" />
                <h2 className="title mt-5 text-[28px] md:text-[34px]">Made for sensitive skin</h2>
                <p className="mt-4 text-body text-quiet">
                    We couldn't find shampoos we were happy putting on our own dogs, so we made our own. Naturally derived, vegan, handmade in small batches, and properly gentle even on the fussiest skin.
                </p>
                <p className="mt-3 text-body text-quiet">
                    They’re the products we use in the salon every day.{' '}
                    <Link to="/sensitive-skin-dog-grooming-natural-shampoo" className="link">Grooming for sensitive skin</Link>
                </p>
                <a href="https://houndsly.co.uk" target="_blank" rel="noopener noreferrer" className="btn btn-quiet mt-6">
                    Shop Houndsly
                </a>
            </div>
        </div>
    </section>
);

export default HoundslySection;
