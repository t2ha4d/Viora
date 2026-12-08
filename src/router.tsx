import { createBrowserRouter } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { withPageTransitions } from '@/lib/viewTransitions'

const page = (load: () => Promise<{ default: React.ComponentType }>) => async () => ({
  Component: (await load()).default,
})

const appRouter = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    // Nothing to show for the instant the first page's chunk is loading.
    HydrateFallback: () => null,
    children: [
      { index: true, lazy: page(() => import('@/pages/HomePage')) },
      { path: 'collection', lazy: page(() => import('@/pages/CollectionPage')) },
      { path: 'brands', lazy: page(() => import('@/pages/BrandsPage')) },
      { path: 'product/:slug', lazy: page(() => import('@/pages/ProductPage')) },
      { path: 'cart', lazy: page(() => import('@/pages/CartPage')) },
      { path: 'login', lazy: page(() => import('@/pages/LoginPage')) },
      { path: 'signup', lazy: page(() => import('@/pages/SignupPage')) },
      { path: 'account', lazy: page(() => import('@/pages/AccountPage')) },
      { path: '*', lazy: page(() => import('@/pages/NotFoundPage')) },
    ],
  },
])

export const router = withPageTransitions(appRouter)
