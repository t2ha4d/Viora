import oriental from '@/assets/home/bottle-oriental.webp'
import floral from '@/assets/home/bottle-floral.webp'
import woody from '@/assets/home/bottle-woody.webp'

/** Desktop with enough height, and no request for reduced motion. */
export const CINEMATIC_QUERY =
  '(min-width: 1024px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)'

/** The scent families the home page walks through, each shown with one of its perfumes. */
export const STAGES = [
  {
    id: 'floral',
    family: 'Floral',
    slug: 'chanel-gabrielle-edp',
    image: floral,
    imageAlt: 'A bottle of Chanel Gabrielle Essence',
    mood: 'Soft and radiant',
    text: 'Built around petals such as jasmine, rose and orange blossom. Luminous, graceful and easy to wear from morning on.',
  },
  {
    id: 'woody',
    family: 'Woody',
    slug: 'chanel-bleu-de-chanel-parfum',
    image: woody,
    imageAlt: 'A bottle of Bleu de Chanel',
    mood: 'Calm and assured',
    text: 'Cedar, sandalwood and vetiver give these their backbone. Dry, warm and quietly confident.',
  },
  {
    id: 'oriental',
    family: 'Oriental',
    slug: 'chanel-coco-mademoiselle-intense-edp',
    image: oriental,
    imageAlt: 'A bottle of Chanel Coco Mademoiselle Intense',
    mood: 'Deep and enveloping',
    text: 'Vanilla, amber, resins and spice. Rich scents that come into their own after dark.',
  },
] as const

export const familyLink = (family: string) => `/collection?family=${family.toLowerCase()}`
