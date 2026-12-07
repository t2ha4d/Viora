import { BrandStrip } from '@/components/home/BrandStrip'
import { HeroShowcase } from '@/components/home/HeroShowcase'
import { Ingredients } from '@/components/home/Ingredients'
import { NewArrivals } from '@/components/home/NewArrivals'
import { ShopByGender } from '@/components/home/ShopByGender'
import { Testimonials } from '@/components/home/Testimonials'
import { MotionProvider } from '@/components/motion/MotionProvider'
import { JsonLd } from '@/components/seo/JsonLd'
import { usePageMeta } from '@/hooks/usePageMeta'
import { absoluteUrl, SITE_NAME } from '@/lib/site'

export default function HomePage() {
  usePageMeta()
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Organization',
              name: SITE_NAME,
              url: absoluteUrl('/'),
              logo: absoluteUrl('/favicon.svg'),
            },
            { '@type': 'WebSite', name: SITE_NAME, url: absoluteUrl('/') },
          ],
        }}
      />
      <MotionProvider>
        <HeroShowcase />
        <BrandStrip />
        <Ingredients />
        <NewArrivals />
        <ShopByGender />
        <Testimonials />
      </MotionProvider>
    </>
  )
}
