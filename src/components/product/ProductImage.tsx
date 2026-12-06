import type { ImgHTMLAttributes } from 'react'
import type { Product } from '@/types'

interface ProductImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> {
  product: Product
  /** Describes how wide the image renders, so the browser picks the smallest sufficient file. */
  sizes: string
}

/** Bottle image with responsive widths, intrinsic dimensions (no layout shift) and async decoding. */
export function ProductImage({ product, sizes, alt = '', ...props }: ProductImageProps) {
  return (
    <img
      src={product.image}
      srcSet={product.imageSrcSet}
      sizes={sizes}
      alt={alt}
      width={500}
      height={500}
      decoding="async"
      {...props}
    />
  )
}
