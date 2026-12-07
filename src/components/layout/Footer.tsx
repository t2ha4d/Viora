import { Link, useLocation } from 'react-router-dom'
import { Container } from '@/components/ui/Container'
import { Logo } from '@/components/ui/Logo'
import { Disclaimer, FooterColumns, ProfileLinks } from './FooterLinks'
import { FooterBackdrop, ScentFinder } from './ScentFinder'

const about = 'Viora is a demo storefront built with React and TypeScript. It is not a real shop.'

/** Home page: the cinematic footer with the preferences form, sized to fit one screen. */
function HomeFooter() {
  return (
    <footer className="on-dark relative z-20 overflow-clip bg-night-900 text-gold-100">
      <FooterBackdrop />
      <div className="footer-reveal relative">
        <ScentFinder />
        <Container className="grid grid-cols-2 gap-6 border-t border-white/20 py-6 lg:grid-cols-[1fr_1.5fr_1fr_1.4fr]">
          <FooterColumns />
          <section aria-labelledby="footer-about" className="max-sm:order-2 max-sm:col-span-2">
            <h3 id="footer-about" className="font-accent text-base text-gold-500">
              About this project
            </h3>
            <p className="mt-2 text-sm leading-relaxed">{about}</p>
            <ProfileLinks />
          </section>
        </Container>
        <div className="border-t border-white/10">
          <Container className="pb-20 pt-4 text-xs leading-relaxed text-gold-100/80 md:pb-4">
            <Disclaimer />
          </Container>
        </div>
      </div>
    </footer>
  )
}

/** Everywhere else: logo, links, notice and profiles, nothing more. */
function CompactFooter() {
  return (
    <footer className="on-dark relative z-20 bg-night-900 text-gold-100">
      <h2 className="sr-only">Site links</h2>
      <Container className="grid grid-cols-2 gap-6 py-8 lg:grid-cols-[1.4fr_1fr_1.5fr_1fr]">
        <div className="max-sm:col-span-2">
          <Link to="/" aria-label="Viora, home" className="inline-block">
            <Logo className="h-14 w-auto" />
          </Link>
          <p className="mt-2 max-w-xs text-sm leading-relaxed">{about}</p>
          <ProfileLinks />
        </div>
        <FooterColumns />
      </Container>
      <div className="border-t border-white/10">
        {/* Extra room on phones, so the back-to-top button never sits on the text. */}
        <Container className="pb-20 pt-4 text-xs leading-relaxed text-gold-100/80 md:pb-4 md:pr-20">
          <Disclaimer />
        </Container>
      </div>
    </footer>
  )
}

export function Footer() {
  const { pathname } = useLocation()
  return pathname === '/' ? <HomeFooter /> : <CompactFooter />
}
