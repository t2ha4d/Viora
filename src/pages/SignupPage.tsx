import { PageStub } from '@/components/ui/PageStub'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function SignupPage() {
  useDocumentTitle('Sign up')
  return <PageStub title="Sign up" />
}
