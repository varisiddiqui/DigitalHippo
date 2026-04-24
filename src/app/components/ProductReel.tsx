'use client'

import { TQueryValidator } from '@/lib/validators/query-validators'
import { Product } from '@/payload-types'
import { trpc } from '@/trpc/client'
import Link from 'next/link'
import ProductListing from './ProductListing'
import { ArrowRight } from 'lucide-react'

interface ProductReelProps {
  title: string
  subtitle?: string
  href?: string
  query: TQueryValidator
}

const FALLBACK_LIMIT = 4

const ProductReel = (props: ProductReelProps) => {
  const { title, subtitle, href, query } = props

  const { data: queryResults, isLoading } =
    trpc.getInfiniteProducts.useInfiniteQuery(
      { limit: query.limit ?? FALLBACK_LIMIT, query },
      { getNextPageParam: (lastPage) => lastPage.nextPage }
    )

  const products = queryResults?.pages.flatMap((page) => page.items)

  let map: (Product | null)[] = []
  if (products && products.length) {
    map = products
  } else if (isLoading) {
    map = new Array<null>(query.limit ?? FALLBACK_LIMIT).fill(null)
  }

  return (
    <section className='py-10'>
      {/* Header */}
      <div className='flex items-end justify-between mb-8'>
        <div>
          {title && (
            <h2 className='text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl'>
              {title}
            </h2>
          )}
          {subtitle && (
            <p className='mt-1.5 text-sm text-slate-500'>{subtitle}</p>
          )}
        </div>

        {href && (
          <Link
            href={href}
            className='group hidden md:inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 hover:shadow'
          >
            Shop all
            <ArrowRight className='h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5' />
          </Link>
        )}
      </div>

      {/* Grid */}
      <div className='grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-4 lg:gap-6'>
        {map.map((product, i) => (
          <ProductListing key={`product-${i}`} product={product} index={i} />
        ))}
      </div>

      {/* Mobile shop all */}
      {href && (
        <div className='mt-8 flex justify-center md:hidden'>
          <Link
            href={href}
            className='inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-500 transition-colors'
          >
            Shop the collection
            <ArrowRight className='h-4 w-4' />
          </Link>
        </div>
      )}
    </section>
  )
}

export default ProductReel