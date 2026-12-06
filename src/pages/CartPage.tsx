import { PageStub } from '@/components/ui/PageStub'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function CartPage() {
  useDocumentTitle('Cart')
  return <PageStub title="Cart" />
}
