import logo from '@/assets/viora-logo.png'

export function Logo({ className }: { className?: string }) {
  return (
    <img src={logo} alt="Viora Luxury Perfumes" width={626} height={399} className={className} />
  )
}
