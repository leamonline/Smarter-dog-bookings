import React from 'react';

/** Page section on the calm layout: one width, one rhythm, a left-aligned heading. */
const Section = ({ title, intro, children, className = '', ...props }) => (
    <section className={`px-5 sm:px-8 py-9 md:py-14 ${className}`} {...props}>
        <div className="max-w-5xl mx-auto">
            <h2 className="title text-[28px] md:text-[34px]">{title}</h2>
            {intro && <p className="mt-3 text-body text-quiet max-w-[60ch]">{intro}</p>}
            <div className="mt-6 md:mt-8">{children}</div>
        </div>
    </section>
);

export default Section;
