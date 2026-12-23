import React from 'react';
import { Link } from 'react-router-dom';
import Section from './Section';
import GuidePrices, { WalkIns } from '../GuidePrices';

const ServicesSection = () => (
    <Section title="How we care for your dog" intro="Guide prices by size, so there are no surprises at the desk.">
        <GuidePrices />
        <p className="mt-4 text-body"><Link to="/services" className="link">What’s included in each groom</Link></p>
        <div className="mt-12"><WalkIns /></div>
    </Section>
);

export default ServicesSection;
