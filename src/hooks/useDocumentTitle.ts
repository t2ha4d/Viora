import { useEffect } from 'react'

const SITE = 'Viora'

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE}` : `${SITE} | Luxury Perfumes`
  }, [title])
}
