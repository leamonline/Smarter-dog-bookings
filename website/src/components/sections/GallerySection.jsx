import React from 'react';
import DogPhoto from '../DogPhoto';

const PHOTOS = [
    { name: 'client-dog-1', alt: 'A fluffy cream puppy sitting on the grooming table' },
    { name: 'client-dog-10', alt: 'A bulldog grinning after a bath' },
    { name: 'client-dog-2', alt: 'A black cocker spaniel, freshly trimmed' },
    { name: 'client-dog-4', alt: 'A golden retriever waiting in the bath' },
    { name: 'client-dog-5', alt: 'A French bulldog puppy peeking over the edge of a bubbly bath' },
];

const GallerySection = () => (
    <section className="px-5 sm:px-8 py-9 md:py-14">
        <div className="max-w-5xl mx-auto">
            <h2 className="title text-[28px] md:text-[34px]">Strike a pose, wet nose.</h2>
            <ul className="snap-row mt-6 md:mt-8 lg:grid lg:grid-cols-5 lg:mx-0 lg:px-0" tabIndex={0} aria-label="Photos of dogs we’ve groomed">
                {PHOTOS.map((photo) => (
                    <li key={photo.name} className="w-[62vw] max-w-[260px] lg:w-auto">
                        <DogPhoto {...photo} sizes="(min-width: 1024px) 195px, 260px" className="w-full aspect-[4/5] object-cover rounded-card" />
                    </li>
                ))}
            </ul>
        </div>
    </section>
);

export default GallerySection;
