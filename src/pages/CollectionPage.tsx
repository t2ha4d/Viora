import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ChevronDown, SearchX, SlidersHorizontal, Search } from 'lucide-react'
import { ActiveFilters } from '@/components/collection/ActiveFilters'
import { FilterPanel } from '@/components/collection/FilterPanel'
import { AnimatedList } from '@/components/motion/AnimatedList'
import { ProductCard } from '@/components/product/ProductCard'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { ErrorMessage } from '@/components/ui/ErrorMessage'
import { Select } from '@/components/ui/Select'
import { ProductGridSkeleton } from '@/components/ui/Skeleton'
import { useBrands, useProducts } from '@/hooks/useCatalog'
import { useCatalogFilters } from '@/hooks/useCatalogFilters'
import { usePageMeta } from '@/hooks/usePageMeta'
import { countActiveFilters, SORT_OPTIONS } from '@/lib/catalog'
import { cn } from '@/lib/cn'
import { enterDelay } from '@/lib/motion'

export default function CollectionPage() {
  const { filters: urlFilters, update, reset } = useCatalogFilters()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  const { hash } = useLocation()

  const { data: brands = [] } = useBrands()
  // Ignore brand ids that don't exist (e.g. from an old link) once the brand list is known.
  const filters = {
    ...urlFilters,
    brands: brands.length
      ? urlFilters.brands.filter((id) => brands.some((b) => b.id === id))
      : urlFilters.brands,
  }
  const { data: catalog = [] } = useProducts()
  const results = useProducts(filters)
  const items = results.data ?? []
  const activeCount = countActiveFilters(filters)

  const onlyBrand =
    filters.brands.length === 1
      ? (brands.find((b) => b.id === filters.brands[0])?.name ?? null)
      : null
  const heading = onlyBrand ?? (filters.family ? `${filters.family} scents` : 'The collection')
  usePageMeta({
    title: onlyBrand ? `${onlyBrand} perfumes` : filters.family ? heading : 'Collection',
    description: onlyBrand
      ? `Shop ${onlyBrand} perfumes at Viora. Compare sizes, notes and prices.`
      : 'Browse designer fragrances for women and men. Filter by brand, gender and price, or search by name and scent notes.',
  })

  // The header's search icon links here with #search.
  useEffect(() => {
    if (hash === '#search') searchRef.current?.focus()
  }, [hash])

  return (
    <>
      <section className="on-dark -mt-(--header-h) bg-night-900 pb-12 pt-[calc(var(--header-h)+2rem)] text-center sm:pb-16">
        <Container>
          <h1 className="text-5xl text-gold-500 sm:text-6xl">{heading}</h1>
          <p className="mx-auto mt-3 max-w-lg text-gold-100">
            Browse every fragrance, then narrow it down by brand, gender and price.
          </p>
        </Container>
      </section>

      <Container className="py-10 lg:grid lg:grid-cols-[16rem_1fr] lg:gap-12">
        <aside aria-label="Filters" className="lg:sticky lg:top-28 lg:self-start">
          <button
            type="button"
            className="mb-4 flex w-full items-center justify-between rounded-full border border-gold-700/60 bg-white px-5 py-3 font-semibold lg:hidden"
            aria-expanded={filtersOpen}
            aria-controls="filter-panel"
            onClick={() => setFiltersOpen((v) => !v)}
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal size={18} aria-hidden="true" />
              Filters{activeCount > 0 && ` (${activeCount})`}
            </span>
            <ChevronDown
              size={18}
              aria-hidden="true"
              className={filtersOpen ? 'rotate-180 transition-transform' : 'transition-transform'}
            />
          </button>
          {/* On phones the panel opens by growing its grid row; on desktops it is always open. */}
          <div
            id="filter-panel"
            className={cn(
              'grid transition-[grid-template-rows,opacity,visibility] lg:visible lg:block lg:opacity-100',
              filtersOpen ? 'grid-rows-[1fr]' : 'invisible grid-rows-[0fr] opacity-0',
            )}
          >
            <div className="min-h-0 overflow-hidden lg:overflow-visible">
              <div className="mb-8 rounded-3xl border border-gold-300/70 bg-white p-6 shadow-lg shadow-night-900/5 lg:mb-0">
                <FilterPanel
                  products={catalog}
                  brands={brands}
                  filters={filters}
                  onChange={update}
                />
              </div>
            </div>
          </div>
        </aside>

        <div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <label htmlFor="search" className="sr-only">
                Search the collection
              </label>
              <Search
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gold-800"
              />
              <input
                ref={searchRef}
                id="search"
                type="search"
                value={filters.q}
                onChange={(e) => update({ q: e.target.value })}
                placeholder="Search name, brand or note"
                className="h-12 w-full rounded-full border border-gold-700/60 bg-white pl-11 pr-5 placeholder:text-neutral-500 hover:border-gold-700"
              />
            </div>
            <Select
              label="Sort by"
              value={filters.sort}
              options={SORT_OPTIONS}
              onChange={(sort) => update({ sort })}
            />
          </div>

          <div className="mt-5 space-y-3">
            <ActiveFilters brands={brands} filters={filters} onChange={update} onReset={reset} />
            <p role="status" className="text-sm text-neutral-700">
              {results.isPending
                ? 'Loading perfumes…'
                : items.length === 1
                  ? '1 perfume'
                  : `${items.length} perfumes`}
            </p>
          </div>

          <h2 className="sr-only">Results</h2>
          {results.isError ? (
            <div className="mt-6">
              <ErrorMessage onRetry={() => void results.refetch()} />
            </div>
          ) : results.isPending ? (
            <div className="mt-6">
              <ProductGridSkeleton />
            </div>
          ) : items.length > 0 ? (
            <AnimatedList
              items={items}
              itemKey={(p) => p.id}
              className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3"
              itemClassName="flex"
            >
              {(p, i) => (
                // CSS entrance: cards never wait for the animation library to appear.
                <div className="flex w-full animate-fade-up" style={enterDelay(i)}>
                  <ProductCard product={p} />
                </div>
              )}
            </AnimatedList>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-gold-700/50 px-6 py-16 text-center">
              <SearchX size={40} aria-hidden="true" className="mx-auto text-gold-700" />
              <h2 className="mt-4 text-3xl">No perfumes found</h2>
              <p className="mx-auto mt-2 max-w-sm text-neutral-700">
                Nothing matches those filters. Try removing one, or start over.
              </p>
              <Button onClick={reset} className="mt-6">
                Clear all filters
              </Button>
            </div>
          )}
        </div>
      </Container>
    </>
  )
}
