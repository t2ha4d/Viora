/** The colour of each perfume (its liquid or bottle), used for the glow behind it. */
const colors: Record<string, string> = {
  'givenchy-linterdit-rouge-edp': '#c8102e',
  'chanel-gabrielle-edp': '#e0b64a',
  'chanel-coco-mademoiselle-intense-edp': '#c9702f',
  'ysl-libre-intense-edp': '#d9822b',
  'dior-jadore-edp': '#e3a81f',
  'dior-sauvage-elixir': '#2f4f9e',
  'dior-hypnotic-poison-edp': '#a3122a',
  'dior-joy-intense-edp': '#e58ca0',
  'dior-homme-intense-edp': '#7a5a3a',
  'hugo-boss-the-scent-elixir': '#9a4f1e',
  'burberry-her-elixir': '#b3284f',
  'burberry-gold-edp': '#d4a017',
  'gucci-guilty-elixir-pour-homme': '#4b3a8c',
  'chanel-bleu-de-chanel-parfum': '#1f3a6e',
  'jpg-la-belle-le-parfum': '#b0185c',
}

export const scentColor = (slug: string) => colors[slug] ?? '#d9b872'
