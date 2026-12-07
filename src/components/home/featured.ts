/** The perfume the home page tells the story of. Its bottle is src/assets/home/hero-bottle.webp. */
export const FEATURED = {
  slug: 'chanel-gabrielle-edp',
  imageAlt: 'A bottle of Chanel Gabrielle Essence Eau de Parfum',
}

/** Desktop with enough height, and no request for reduced motion. */
export const CINEMATIC_QUERY =
  '(min-width: 1024px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)'

export const STAGES = [
  {
    id: 'opening',
    notes: 'top',
    when: 'The first minutes',
    title: 'Opening',
    text: 'Bright and quick: the first impression, before the scent settles on the skin.',
  },
  {
    id: 'heart',
    notes: 'heart',
    when: 'Through the day',
    title: 'Heart',
    text: 'The character of the perfume. Soft, full, and close to whoever comes near.',
  },
  {
    id: 'trail',
    notes: 'base',
    when: 'Into the night',
    title: 'Trail',
    text: 'What stays behind: the warm base that lingers long after you have left.',
  },
] as const
