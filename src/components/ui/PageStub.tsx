import { Container } from './Container'

/** Placeholder body for pages that are built in later phases. */
export function PageStub({ title, children }: { title: string; children?: string }) {
  return (
    <Container className="py-20 text-center">
      <h1 className="text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-4 text-neutral-700">{children ?? 'Coming soon.'}</p>
    </Container>
  )
}
