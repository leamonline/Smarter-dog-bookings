import React from 'react';
import { GOOGLE_RATING } from '../constants/salonFacts';

// Curated reviews that tell a story
// Featured: trust, longevity, complex needs
// Supporting: joy, medical/vulnerable, switchers, loyalty

const featuredReview = {
    name: "Sandra W.",
    tagline: "30+ years with us",
    text: "Been going to Smarter Dogs for over 30 years, they are brilliant. Sam & Liam are the best – so caring and they genuinely love the dogs they groom. Cassie is 17 now, blind and deaf, but she still loves to go and see them and always comes out looking beautiful."
};

const supportingReviews = [
    {
        name: "Wallis",
        tagline: "Excited every time",
        text: "Incredible groomers. Our puppy gets excited when we're near the shop, which is always a good sign! They looked after our old dog and their advice and care really improved his skin and coat. Their cuts are excellent and reasonably priced – definitely recommended."
    },
    {
        name: "Lindsay C.",
        tagline: "Back after a big operation",
        text: "Thank you so much for grooming Barney today. After his big operation this year I didn't think he would cope – but he did. He smells divine and you've done a great job with him. I wouldn't go anywhere else now."
    },
    {
        name: "K.G.",
        tagline: "Took a chance changing groomers",
        text: "Took a chance changing groomers and took my little Yorkie here for the first time. What a fantastic place! Definitely caring doggy lovers!!"
    },
    {
        name: "Kate M.",
        tagline: "Wouldn't go anywhere else",
        text: "I wouldn't go anywhere else, other than Smarter Dogs. The staff are fantastic. I can hand on heart say not only do they do an exceptional job with the dog grooming, they genuinely care."
    }
];

const GoogleReviews = () => (
    <div>
        <figure className="bg-white rounded-panel shadow-rest p-6 md:p-10">
            <blockquote className="title font-medium! text-[19px] md:text-[24px] leading-[1.45]! tracking-normal! text-pretty!">
                “{featuredReview.text}”
            </blockquote>
            <figcaption className="mt-5 text-small">
                <span className="font-semibold">{featuredReview.name}</span>
                <span className="block text-quiet">{featuredReview.tagline}</span>
            </figcaption>
        </figure>

        <ul className="snap-row mt-3 md:grid md:grid-cols-2 md:gap-3 md:mx-0 md:px-0" tabIndex={0} aria-label="More reviews">
            {supportingReviews.map((review) => (
                <li key={review.name} className="w-[82vw] max-w-[360px] md:w-auto md:max-w-none bg-white rounded-card p-6">
                    <figure className="h-full flex flex-col">
                        <blockquote className="text-small md:text-body grow">“{review.text}”</blockquote>
                        <figcaption className="mt-4 text-small">
                            <span className="font-semibold">{review.name}</span>
                            <span className="block text-quiet">{review.tagline}</span>
                        </figcaption>
                    </figure>
                </li>
            ))}
        </ul>

        <p className="mt-6 text-body">
            <span aria-hidden="true">★ </span>{GOOGLE_RATING} on Google.{' '}
            <a href="https://g.page/r/CQJp3bxjrSfmEAE/review" target="_blank" rel="noopener noreferrer" className="link">
                See all reviews on Google
            </a>
        </p>
    </div>
);

export default GoogleReviews;
