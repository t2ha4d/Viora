import type { createBrowserRouter, To } from 'react-router-dom'

type Router = ReturnType<typeof createBrowserRouter>

function changesPage(to: To | number | null): boolean {
  if (to === null || typeof to === 'number') return false
  const path = typeof to === 'string' ? new URL(to, window.location.href).pathname : to.pathname
  return path !== undefined && path !== window.location.pathname
}

/**
 * Cross-fades between pages with the browser's View Transitions API. Done once here instead of
 * on every link. Query-string and hash changes (filtering, anchors) are left alone, and so is
 * everything when the visitor prefers reduced motion.
 */
export function withPageTransitions(router: Router): Router {
  const navigate = router.navigate
  router.navigate = ((to, options) => {
    // History steps (back / forward) carry no options.
    if (typeof to === 'number' || to === null) return navigate(to as unknown as number)
    const animate =
      changesPage(to) && window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches
    return navigate(to, { ...options, viewTransition: animate })
  }) as Router['navigate']
  return router
}
