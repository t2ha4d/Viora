import { BrandStrip } from '@/components/home/BrandStrip'
import { Hero } from '@/components/home/Hero'
import { NewArrivals } from '@/components/home/NewArrivals'
import { ShopByGender } from '@/components/home/ShopByGender'
import { Testimonials } from '@/components/home/Testimonials'
import { WhyViora } from '@/components/home/WhyViora'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function HomePage() {
  useDocumentTitle()
  return (
    <>
      <Hero />
      <BrandStrip />
      <WhyViora />
      <NewArrivals />
      <ShopByGender />
      <Testimonials />
    </>
  )
}
