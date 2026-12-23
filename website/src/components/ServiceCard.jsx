import React from 'react';
import { colors } from '../constants/colors';
import { sizeBands } from '../constants/servicesData';

// Starting prices, one row per dog size. "From" sits beside every figure so a
// price is never read as fixed. `highlight` picks out one size's row.
export const SizePrices = ({ prices, highlight }) => (
    <dl className="space-y-1.5 relative z-10">
        {sizeBands.map(({ id, label }) => (
            <div key={id} className={`flex flex-wrap items-baseline justify-between gap-x-3 rounded-xl px-3 py-2 ${id === highlight ? 'price-lit' : ''}`} style={{ backgroundColor: id === highlight ? colors.yellow : colors.cyanLight }}>
                <dt className="text-base" style={{ color: id === highlight ? colors.plum : colors.inkMuted }}>{label}</dt>
                <dd className={prices[id] ? 'heading-font font-bold text-lg tabular-nums' : 'text-base'} style={{ color: prices[id] || id === highlight ? colors.plum : colors.inkMuted }}>
                    {prices[id] ? `From £${prices[id]}` : 'Not available'}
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
