import { afterEach, describe, expect, it, vi } from 'vitest'
import { brands } from '@/data/brands'
import { catalog } from '@/data/products'
import { createApiSource } from './catalogSource'
import { createProductService } from './productService'

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })

function stubApi(products: unknown[] = catalog) {
  const fetch = vi.fn(async (url: string) =>
    json(url.endsWith('/brands') ? brands : url.endsWith('/products') ? products : []),
  )
  vi.stubGlobal('fetch', fetch)
  return fetch
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('catalogue from the API', () => {
  it('attaches brand and image, and shares one request between callers', async () => {
    const fetch = stubApi()
    const service = createProductService(createApiSource())
    const [all, one] = await Promise.all([
      service.getProducts(),
      service.getProduct(catalog[0].slug),
    ])
    expect(all).toHaveLength(catalog.length)
    expect(one?.brand.id).toBe(one?.brandId)
    expect(one?.image).toBeTruthy()
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('leaves out a product that has no photo', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    stubApi([catalog[0], { ...catalog[1], slug: 'no-photo' }])
    const service = createProductService(createApiSource())
    expect((await service.getProducts()).map((p) => p.id)).toEqual([catalog[0].id])
  })

  it('reports a failure and asks again next time', async () => {
    const fetch = vi.fn(async () => json({ message: 'boom' }, 500))
    vi.stubGlobal('fetch', fetch)
    const service = createProductService(createApiSource())
    await expect(service.getBrands()).rejects.toMatchObject({ name: 'ApiError', status: 500 })
    await expect(service.getBrands()).rejects.toMatchObject({ name: 'ApiError' })
    expect(fetch).toHaveBeenCalledTimes(2)
  })
})
