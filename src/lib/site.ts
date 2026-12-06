export const SITE_NAME = 'Viora'
export const DEFAULT_DESCRIPTION =
  'Discover luxury perfumes from Dior, Chanel, Givenchy and more. Viora is a demo perfume storefront built with React and TypeScript.'

/** Public origin of the deployed site. Set VITE_SITE_URL in production (see .env.example). */
export const SITE_URL = (import.meta.env.VITE_SITE_URL ?? window.location.origin).replace(/\/$/, '')

export const absoluteUrl = (path: string) => new URL(path, `${SITE_URL}/`).toString()
