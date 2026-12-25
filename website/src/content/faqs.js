// The FAQ page and the FAQPage data given to search engines are both built from
// this list, so what Google reads is always what a visitor can see.
// Opening hours and address come from the salon's live facts.

/** @param {{ hours: string, address: string }} facts */
export function faqGroups({ hours, address }) {
  return [
    {
      title: 'Booking',
      faqs: [
        {
          id: 'book',
          question: 'How do I book?',
          answer:
            "Tap Book online and sign in with your mobile number. If you're new, you'll set up an account with a few details about you and your dog. We check new sign-ups on salon days (Monday to Wednesday) and message you as soon as you're ready to book. Prefer to ask first? Message us on WhatsApp.",
        },
        {
          id: 'account',
          question: 'Why do I need an account before I can see times?',
          answer:
            "So we know who's coming in. A few details about your dog's size, coat and temperament help us offer a time that suits them, and mean we're ready when you arrive. You only do it once.",
        },
        {
          id: 'contact',
          question: "What's the best way to get in touch?",
          answer:
            "Message us on WhatsApp or email. When we're grooming, our hands and our attention are on the dogs, so messages let us give you a proper answer without leaving anyone on the table.",
        },
        {
          id: 'cancel',
          question: 'What if I need to cancel?',
          answer:
            "You can cancel online any time before the day of your appointment. As much notice as possible really helps, because another dog may be waiting. Cancelling on the day counts as a missed appointment. If you miss two appointments in 12 months, we'll ask for a £10 deposit when you book again, and it comes off the cost of the groom.",
          link: { to: '/terms', label: 'Read our terms' },
        },
      ],
    },
    {
      title: 'Your dog',
      faqs: [
        {
          id: 'nervous',
          question: 'My dog is nervous or reactive. Can you still groom them?',
          answer:
            "Absolutely. We've worked with anxious, reactive and fearful dogs for over 40 years. We take our time, read their body language and never force anything. Many nervous dogs who come to us eventually relax and even enjoy their visits.",
          link: { to: '/nervous-anxious-dog-grooming', label: 'How we groom nervous dogs' },
        },
        {
          id: 'older',
          question: 'Do you groom older dogs or dogs with disabilities?',
          answer:
            "Yes, and we love them. We've groomed blind dogs, deaf dogs, three-legged dogs, and dogs well into their late teens. We have a low table for dogs who struggle to stand, and we take regular breaks if needed.",
        },
        {
          id: 'health',
          question: 'What if my dog has had an operation or has health issues?',
          answer:
            'Just let us know beforehand. We regularly groom dogs with arthritis, skin conditions, diabetes, heart conditions and post-surgery restrictions. We adapt our handling, products and equipment to keep them comfortable.',
        },
      ],
    },
    {
      title: 'Your visit',
      faqs: [
        {
          id: 'cost',
          question: 'How much does a typical visit cost?',
          answer:
            "It depends on breed, size, coat condition and what you'd like done. Full Grooms start from £42. We're happy to give you an estimate when you get in touch, so there are no surprises.",
          link: { to: '/services', label: 'See all our prices' },
        },
        {
          id: 'hours',
          question: 'When are you open, and where are you?',
          answer: `${hours} You'll find us at ${address}.`,
        },
        {
          id: 'prepare',
          question: 'How should I prepare my dog before their appointment?',
          answer:
            "Just bring them as they are! If they've had a muddy walk, that's fine: we'll wash them anyway. Try to let them have a toilet break before arriving. If it's their first visit, it helps if they've had positive experiences being handled and brushed at home.",
        },
        {
          id: 'stay',
          question: 'Can I stay for their first appointment?',
          answer:
            "We're happy to have a chat when you drop off, and you're welcome to wait in the reception area. That said, most dogs settle better once their owner has left. It's often harder on you than on them! We'll always get in touch if there's any issue.",
        },
      ],
    },
  ];
}
