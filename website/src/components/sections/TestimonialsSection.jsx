import React from 'react';
import Section from './Section';
import GoogleReviews from '../GoogleReviews';

const TestimonialsSection = () => (
    <Section
        id="reviews"
        title="Dogs who wouldn't go anywhere else"
        intro="Real words from long-time regulars, nervous pups and first-time visitors."
    >
        <GoogleReviews />
    </Section>
);

export default TestimonialsSection;
