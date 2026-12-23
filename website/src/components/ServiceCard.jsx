import React from 'react';
import { colors } from '../constants/colors';
import { sizeBands } from '../constants/servicesData';

// Guide prices for the three dog sizes, side by side.
export const SizePrices = ({ prices }) => (
    <dl className="grid grid-cols-3 gap-2 relative z-10">
        {sizeBands.map(({ id, label }) => (
            <div key={id} className="rounded-xl py-2 text-center" style={{ backgroundColor: colors.cyanLight }}>
                <dt className="text-[13px] leading-5" style={{ color: colors.inkMuted }}>{label}</dt>
                <dd className="heading-font font-bold text-xl tabular-nums" style={{ color: colors.plum }}>
                    {prices[id] ? `£${prices[id]}` : <><span aria-hidden="true">–</span><span className="sr-only">Not available</span></>}
                </dd>
            </div>
        ))}
    </dl>
);

// Which breeds count as which size, and what the prices mean.
export const SizeGuide = ({ note, color, className = '' }) => (
    <div className={`body-font ${className}`} style={{ color }}>
        <p>
            {sizeBands.map(({ id, label, examples }) => (
                <span key={id} className="block"><strong>{label}:</strong> {examples}</span>
            ))}
        </p>
        <p className="mt-3">{note}</p>
    </div>
);

// Service card component with color coding
const ServiceCard = ({ icon, title, desc, bestFor, prices, bgColor, accentColor }) => (
    <div
        className="p-8 rounded-3xl transition-all duration-300 hover:shadow-xl hover:-translate-y-2 hover:scale-105 relative overflow-hidden h-full flex flex-col"
        style={{ backgroundColor: bgColor }}
    >
        {/* Decorative circle */}
        <div
            className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-20"
            style={{ backgroundColor: accentColor }}
        />
        <div
            className="w-24 h-24 rounded-2xl flex items-center justify-center text-3xl mb-6 relative z-10"
            style={{ backgroundColor: 'white' }}
        >
            {icon}
        </div>
        <h3
            className="heading-font font-semibold text-xl mb-3 relative z-10"
            style={{ color: colors.plum }}
        >
            {title}
        </h3>
        <p
            className="body-font text-base leading-relaxed relative z-10 flex-grow"
            style={{ color: colors.inkMuted }}
        >
            {desc}
        </p>
        {prices && <div className="mt-4"><SizePrices prices={prices} /></div>}
        {bestFor && (
            <p
                className="body-font text-base mt-4 pt-4 border-t border-gray-100 relative z-10 italic"
                style={{ color: colors.inkMuted }}
            >
                Best for: {bestFor}
            </p>
        )}
    </div>
);

export default ServiceCard;
