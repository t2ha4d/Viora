import { PageStub } from '@/components/ui/PageStub'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function ProductPage() {
  useDocumentTitle('Product')
  return <PageStub title="Product" />
}
