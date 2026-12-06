import { useEffect } from 'react'
import { absoluteUrl, DEFAULT_DESCRIPTION, SITE_NAME } from '@/lib/site'

export interface PageMeta {
  /** Page title; the site name is appended. Omit on the home page. */
  title?: string
  description?: string
  /** Path or URL of the social preview image. */
  image?: string
  /** Keep private/utility pages (cart, login, 404) out of search results. */
  noindex?: boolean
  type?: 'website' | 'product'
}

function upsert(selector: string, create: () => HTMLElement, set: (el: HTMLElement) => void) {
  let el = document.head.querySelector<HTMLElement>(selector)
  if (!el) {
    el = create()
    document.head.appendChild(el)
  }
  set(el)
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  upsert(
    `meta[${attr}="${key}"]`,
    () => {
      const m = document.createElement('meta')
      m.setAttribute(attr, key)
      return m
    },
    (el) => el.setAttribute('content', content),
  )
}

function setCanonical(href: string) {
  upsert(
    'link[rel="canonical"]',
    () => {
      const l = document.createElement('link')
      l.rel = 'canonical'
      return l
    },
    (el) => el.setAttribute('href', href),
  )
}

/** Keeps <title>, description, canonical, Open Graph and Twitter tags in sync with the current page. */
export function usePageMeta({
  title,
  description = DEFAULT_DESCRIPTION,
  image = '/og-image.jpg',
  noindex = false,
  type = 'website',
}: PageMeta = {}) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} | Luxury Perfumes`
    const url = absoluteUrl(window.location.pathname) // canonical ignores filters/query strings
    const imageUrl = absoluteUrl(image)

    document.title = fullTitle
    setMeta('name', 'description', description)
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow')
    setCanonical(url)
    setMeta('property', 'og:site_name', SITE_NAME)
    setMeta('property', 'og:type', type === 'product' ? 'product' : 'website')
    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:image', imageUrl)
    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', fullTitle)
    setMeta('name', 'twitter:description', description)
    setMeta('name', 'twitter:image', imageUrl)
  }, [title, description, image, noindex, type])
}
