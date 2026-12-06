import { PageStub } from '@/components/ui/PageStub'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function HomePage() {
  useDocumentTitle()
  return <PageStub title="Viora" />
}
