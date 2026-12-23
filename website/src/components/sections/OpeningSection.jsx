import React from 'react';
import Section from './Section';
import OpenDaysCalendar from '../OpenDaysCalendar';

const OpeningSection = ({ onBookClick }) => (
    <Section id="opening-days" title="When we’re open" className="scroll-mt-16">
        <OpenDaysCalendar onBookClick={onBookClick} />
    </Section>
);

export default OpeningSection;
