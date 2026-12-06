import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { usePageMeta } from '@/hooks/usePageMeta'

export default function NotFoundPage() {
  usePageMeta({ title: 'Page not found', noindex: true })
  return (
    <Container className="py-24 text-center">
      <p className="font-accent text-7xl text-gold-700 sm:text-9xl" aria-hidden="true">
        404
      </p>
      <h1 className="mt-4 text-4xl sm:text-5xl">This page has evaporated</h1>
      <p className="mx-auto mt-4 max-w-md text-neutral-700">
        The page you are looking for does not exist or has moved. Let us take you back to the
        fragrances.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink to="/">Back to home</ButtonLink>
        <ButtonLink to="/collection" variant="outline">
          Browse the collection
        </ButtonLink>
      </div>
    </Container>
  )
}
