import { PageStub } from '@/components/ui/PageStub'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function BrandsPage() {
  useDocumentTitle('Brands')
  return <PageStub title="Brands" />
}
