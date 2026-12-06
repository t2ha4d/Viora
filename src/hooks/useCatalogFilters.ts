import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { parseFilters, toSearchParams, type CatalogFilters } from '@/lib/catalog'

/** Catalogue filters stored in the URL, so results can be shared and survive reloads. */
export function useCatalogFilters() {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(params), [params])

  const update = useCallback(
    (patch: Partial<CatalogFilters>) => {
      setParams(toSearchParams({ ...parseFilters(params), ...patch }), { replace: true })
    },
    [params, setParams],
  )

  const reset = useCallback(() => setParams({}, { replace: true }), [setParams])

  return { filters, update, reset }
}
