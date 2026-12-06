import logo from '@/assets/viora-logo.webp'

/** The logo is trimmed to its artwork (no transparent margins), so size it by height. */
export function Logo({ className }: { className?: string }) {
  return (
    <img
      src={logo}
      alt="Viora Luxury Perfumes"
      width={280}
      height={158}
      decoding="async"
      className={className}
    />
  )
}
