// Copies the storefront's demo catalogue into the database. Safe to run again.
import { brands } from '../../src/data/brands.ts'
import { ingredientList } from '../../src/data/ingredients.ts'
import { catalog } from '../../src/data/products.ts'
import { createPrisma } from '../src/db.js'

const prisma = createPrisma()

try {
  await prisma.$transaction(
    async (tx) => {
      for (const [position, brand] of brands.entries()) {
        const data = { ...brand, position }
        await tx.brand.upsert({ where: { id: brand.id }, create: data, update: data })
      }
      for (const [position, product] of catalog.entries()) {
        const { notes, sizes, ...fields } = product
        const data = {
          id: fields.id,
          slug: fields.slug,
          name: fields.name,
          brandId: fields.brandId,
          gender: fields.gender,
          concentration: fields.concentration,
          family: fields.family,
          description: fields.description,
          rating: fields.rating,
          reviewCount: fields.reviewCount,
          isNew: fields.isNew,
          topNotes: notes.top,
          heartNotes: notes.heart,
          baseNotes: notes.base,
          position,
        }
        await tx.product.upsert({ where: { id: data.id }, create: data, update: data })
        await tx.productSize.deleteMany({ where: { productId: data.id } })
        await tx.productSize.createMany({
          data: sizes.map((s) => ({
            productId: data.id,
            ml: s.ml,
            priceCents: Math.round(s.price * 100),
          })),
        })
      }
      for (const [position, ingredient] of ingredientList.entries()) {
        const data = { ...ingredient, position }
        await tx.ingredient.upsert({ where: { id: ingredient.id }, create: data, update: data })
      }
    },
    // A distant database needs more than the default five seconds for this many statements.
    { timeout: 60_000, maxWait: 15_000 },
  )
  console.log(
    `Seeded ${brands.length} brands, ${catalog.length} products, ${ingredientList.length} ingredients.`,
  )
} finally {
  await prisma.$disconnect()
}
