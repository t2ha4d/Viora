/**
 * A slowly moving navy and gold scene, used behind the home hero and the account forms. Plain
 * CSS: every layer only moves or scales, which the browser does without repainting, and it is
 * still for visitors who prefer reduced motion.
 */
export function GoldBackdrop() {
  return (
    <div aria-hidden="true" className="gold-backdrop">
      <span className="gold-glow gold-glow-warm" />
      <span className="gold-glow gold-glow-blue" />
      <span className="gold-glow gold-glow-amber" />
      <span className="gold-beam" />
      <span className="gold-dust" />
      <span className="gold-dust gold-dust-near" />
    </div>
  )
}
