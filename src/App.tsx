import { BrowserRouter } from 'react-router-dom'
import { Mail, Lock } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Input } from '@/components/ui/Input'
import { Logo } from '@/components/ui/Logo'
import { Rating } from '@/components/ui/Rating'
import { SectionHeading } from '@/components/ui/SectionHeading'

// Temporary design-system showcase; replaced by the router in phase 4.
export default function App() {
  return (
    <BrowserRouter>
      <header className="on-dark bg-night-900 py-16 text-center text-white">
        <Container>
          <Logo className="mx-auto w-48" />
          <h1 className="mt-6 text-4xl text-gold-500 sm:text-6xl">
            Your first choice for perfumes
          </h1>
          <p className="mx-auto mt-4 max-w-md text-gold-100">
            A unique experience for every special moment.
          </p>
          <ButtonLink to="/" size="lg" className="mt-8">
            Discover now
          </ButtonLink>
        </Container>
      </header>
      <main className="py-16">
        <Container>
          <SectionHeading title="Design system" subtitle="Buttons, inputs and ratings." />
          <div className="mb-10 flex flex-wrap items-center justify-center gap-3">
            <Button>Primary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button disabled>Disabled</Button>
          </div>
          <form
            className="mx-auto grid max-w-md gap-5"
            onSubmit={(e) => e.preventDefault()}
            noValidate
          >
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              icon={<Mail size={18} />}
            />
            <Input
              label="Password"
              type="password"
              icon={<Lock size={18} />}
              error="Password is too short."
            />
            <Rating value={4.6} count={128} />
          </form>
        </Container>
      </main>
    </BrowserRouter>
  )
}
