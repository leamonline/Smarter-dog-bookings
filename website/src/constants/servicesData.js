// Services page data - extracted for maintainability
// Update prices and descriptions here without touching UI code

// `prices` are guide prices in pounds by dog size. They mirror PRICING in the
// booking app (src/constants/salon.ts at the repository root); the two apps share
// values, not code (ADR 009), so change both together. servicesData.test.js pins them.
// One known difference: the owner set the large Puppy Groom at £38 on 26 December 2026,
// and PRICING still has it as not offered.
export const sizeBands = [
    { id: 'small', label: 'Small', examples: 'Shih Tzu, Westie, Pug' },
    { id: 'medium', label: 'Medium', examples: 'Cockapoo, Cocker Spaniel, Border Collie' },
    { id: 'large', label: 'Large', examples: 'Labrador, Golden Retriever, German Shepherd' },
];

export const services = [
    {
        title: "Full Groom",
        icon: 'full-groom',
        prices: { small: 42, medium: 46, large: 60 },
        price: "From £42",
        description: "The complete makeover. Includes a double bath and blow dry, full body styling to your preference, hygiene clip, paw pad trim, nail trim, and ear cleaning.",
        bestFor: "First visits or dogs needing a full reset",
        bgColor: 'white'
    },
    {
        title: "Bath & Brush",
        icon: 'maintenance-groom',
        prices: { small: 38, medium: 42, large: 55 },
        price: "From £38",
        description: "A bath, blow-dry and thorough brush-out to keep your dog fresh between full grooms.",
        bestFor: "Regulars between full grooms",
        bgColor: 'white'
    },
    {
        title: "Bath & De-shed",
        icon: 'deshedding',
        prices: { small: 38, medium: 42, large: 55 },
        price: "From £38",
        description: "A bath, blow-dry and de-shedding treatment for double coats and heavy shedders.",
        bestFor: "Double coats and heavy shedders",
        bgColor: 'white'
    }
];

export const timeline = [
    { step: 1, title: "Arrival", desc: "We welcome you and your dog, discussing their needs and your styling preferences." },
    { step: 2, title: "The Prep", desc: "A thorough brush out to remove tangles and prepare the coat for bathing." },
    { step: 3, title: "The Bath", desc: "Using our Houndsly natural shampoos, we double wash to ensure a deep clean." },
    { step: 4, title: "The Dry", desc: "Gentle drying with high-velocity dryers to remove dead hair and fluff the coat." },
    { step: 5, title: "The Style", desc: "Clipping and scissoring to create the perfect look for your dog." },
    { step: 6, title: "The Finish", desc: "Nail trimming, ear cleaning, and a final spritz of cologne before the reunion!" }
];

export const additionalServices = {
    puppyIntro: {
        title: "Puppy Groom",
        icon: 'puppy-intro',
        prices: { small: 38, medium: 38, large: 38 },
        price: "From £38",
        description: "A gentle first experience for puppies under 6 months. We focus on positive association with grooming sounds and sensations. Includes a gentle bath, slow dry, and lots of reassurance.",
        tagline: "No rushing. Plenty of cuddles."
    },
    walkIn: {
        title: "Walk-in Services",
        availability: "Mon, Tue, Wed before 1pm",
        description: "Quick, calm services — no full appointment needed.",
        items: [
            { name: "Nail Clipping", icon: 'nail-trim', price: "£10" },
            { name: "Ear Cleaning", icon: 'ear-cleaning', price: "£10" },
            { name: "Anal Gland Expression", icon: 'anal-gland', price: "£10" }
        ],
        tagline: "Quick, calm, and over before they realise."
    }
};

export const guidePriceNote = 'These are starting prices. The final price depends on your dog’s coat and what you’d like done.';
