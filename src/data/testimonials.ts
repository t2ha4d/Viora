export interface Testimonial {
  id: string
  name: string
  quote: string
}

/** Sample testimonials for the demo storefront. */
export const testimonials: Testimonial[] = [
  {
    id: 't1',
    name: 'James Wilson',
    quote:
      'The variety of fragrances is impressive! I found a unique scent that perfectly matches my personality. Highly recommend!',
  },
  {
    id: 't2',
    name: 'Emily Carter',
    quote:
      'I bought a gift set for my sister, and she loved it! The fragrances are unique and luxurious, worth every penny.',
  },
  {
    id: 't3',
    name: 'Sofia Marino',
    quote:
      'It lasts from the morning commute to dinner without fading. I get a compliment almost every time I wear it.',
  },
]
