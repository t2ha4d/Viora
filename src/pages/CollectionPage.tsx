import { PageStub } from '@/components/ui/PageStub'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function CollectionPage() {
  useDocumentTitle('Collection')
  return <PageStub title="Collection" />
}
