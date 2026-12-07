/**
 * A slowly moving navy and gold scene behind the account forms. Plain CSS: every layer only
 * moves or scales, which the browser does without repainting, and it is still for visitors who
 * prefer reduced motion.
 */
export function AuthBackdrop() {
  return (
    <div aria-hidden="true" className="auth-backdrop">
      <span className="auth-glow auth-glow-gold" />
      <span className="auth-glow auth-glow-blue" />
      <span className="auth-glow auth-glow-amber" />
      <span className="auth-beam" />
      <span className="auth-dust" />
      <span className="auth-dust auth-dust-near" />
    </div>
  )
}
