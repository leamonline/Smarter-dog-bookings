import React, { useMemo, useState } from 'react';
import Section from './Section';

const GUIDE_GROUPS = [
    {
        id: 'curly',
        label: 'Curly / Doodle',
        rhythm: 'Every six weeks',
        breeds: ['Cockapoo', 'Cavapoo', 'Poodle mixes'],
        checklist: [
            'Line-brush coat four times weekly',
            'Comb legs, armpits, and behind ears daily',
            'Dry beard after meals to avoid knotting',
        ],
        tools: 'Slicker brush and metal comb',
    },
    {
        id: 'double',
        label: 'Double Coat',
        rhythm: 'Every eight weeks',
        breeds: ['Golden Retriever', 'Spaniel', 'Collie'],
        checklist: [
            'De-shed brush twice weekly',
            'Check feathering for compacted undercoat',
            'Rinse muddy areas and fully dry after walks',
        ],
        tools: 'Undercoat rake and finishing brush',
    },
    {
        id: 'wire',
        label: 'Wire / Terrier',
        rhythm: 'Every six to eight weeks',
        breeds: ['Schnauzer', 'Border Terrier', 'Westie'],
        checklist: [
            'Brush jacket and furnishings three times weekly',
            'Wipe eye corners and beard daily',
            'Keep paw pads clipped between visits',
        ],
        tools: 'Pin brush and fine comb',
    },
];

const AftercareGuidesSection = ({ onBookClick }) => {
    const [activeGuideId, setActiveGuideId] = useState(GUIDE_GROUPS[0].id);
    const activeGuide = useMemo(
        () => GUIDE_GROUPS.find((guide) => guide.id === activeGuideId) || GUIDE_GROUPS[0],
        [activeGuideId]
    );

    const index = GUIDE_GROUPS.indexOf(activeGuide);

    return (
        <Section
            title="Keep that fresh groom looking great at home"
            intro="Pick your dog’s coat for a simple routine, the right tools and how often to come back."
        >
            <div className="bg-white rounded-panel shadow-rest p-5 sm:p-7">
                <div role="group" aria-label="Coat type" className="relative grid grid-cols-3 rounded-tile bg-paper-deep p-1">
                    {/* The white thumb slides to the chosen coat. */}
                    <span
                        aria-hidden="true"
                        className="absolute top-1 bottom-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-[10px] bg-white shadow-rest ring-1 ring-control transition-transform duration-300 ease-spring"
                        style={{ transform: `translateX(${index * 100}%)` }}
                    />
                    {GUIDE_GROUPS.map((guide) => (
                        <button
                            key={guide.id}
                            type="button"
                            onClick={() => setActiveGuideId(guide.id)}
                            aria-pressed={guide.id === activeGuide.id}
                            className={`relative min-h-11 px-1 rounded-[10px] text-small leading-tight ${guide.id === activeGuide.id ? 'font-semibold' : 'text-quiet font-medium'}`}
                        >
                            {guide.label}
                        </button>
                    ))}
                </div>

                <div className="mt-7 grid gap-7 md:grid-cols-[1.4fr_1fr] md:gap-12">
                    <div>
                        <h3 className="title text-[17px]">Between visits</h3>
                        <ul className="mt-3 space-y-2 text-body">
                            {activeGuide.checklist.map((item) => (
                                <li key={item} className="flex gap-3">
                                    <svg viewBox="0 0 16 16" className="w-4 h-4 mt-1.5 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5" /></svg>
                                    {item}
                                </li>
                            ))}
                        </ul>
                        <p className="mt-4 text-small text-quiet">Good for {activeGuide.breeds.join(', ')}. You’ll want a {activeGuide.tools.toLowerCase()}.</p>
                    </div>
                    <div>
                        <h3 className="title text-[17px]">Come back</h3>
                        <p className="title mt-3 text-[28px]">{activeGuide.rhythm}</p>
                        <p className="mt-2 text-body text-quiet">Ask us to keep a rolling slot so your dog stays comfortable and free of mats.</p>
                        <button type="button" onClick={() => onBookClick?.('Aftercare Guide Section')} className="btn btn-quiet mt-5">
                            Set regular visits
                        </button>
                    </div>
                </div>
            </div>
        </Section>
    );
};

export default AftercareGuidesSection;
