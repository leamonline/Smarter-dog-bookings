import React from 'react';

/** The visit, step by step. Numbered because the order is the point. */
const ProcessTimeline = ({ steps }) => (
    <ol className="bg-white rounded-panel shadow-rest px-5 sm:px-7 py-2 md:grid md:grid-cols-2 md:gap-x-12">
        {steps.map((step) => (
            <li key={step.step} className="flex gap-4 py-5">
                <span aria-hidden="true" className="w-8 h-8 shrink-0 rounded-full bg-sun grid place-items-center text-small font-semibold tabular-nums">{step.step}</span>
                <div>
                    <h3 className="title text-[19px] leading-8!">{step.title}</h3>
                    <p className="mt-1 text-body text-quiet">{step.desc}</p>
                </div>
            </li>
        ))}
    </ol>
);

export default ProcessTimeline;
