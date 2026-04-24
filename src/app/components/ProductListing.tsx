'use client'

import { Skeleton } from "@/app/components/ui/skeleton"
import { cn, formatPrice } from "@/lib/utils"
import Link from "next/link"
import { PRODUCT_CATEGORIES } from "../config"
import { useEffect, useState } from "react"
import { Product } from "@/payload-types"
import ImageSlider from "./ImageSlider"
import { Zap } from "lucide-react"

interface ProductListingProps {
  product: Product | null
  index: number
}

const ProductListing = ({ product, index }: ProductListingProps) => {
  const [isVisible, setIsVisible] = useState<boolean>(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true)
    }, index * 75)
    return () => clearTimeout(timer)
  }, [index])

  if (!product || !isVisible) return <ProductPlaceholder />

  const label = PRODUCT_CATEGORIES.find(
    ({ value }) => value === product.category
  )?.label

  const validUrls = product.images
    .map(({ image }) => (typeof image === 'string' ? image : image.url))
    .filter(Boolean) as string[]

  return (
    <Link
      className={cn(
        'invisible h-full w-full cursor-pointer group/main',
        { 'visible animate-in fade-in-5': isVisible }
      )}
      href={`/product/${product.id}`}
    >
      <div className='flex flex-col w-full rounded-2xl overflow-hidden bg-white border border-slate-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgba(0,0,0,0.10)]'>

        {/* Image */}
        <div className='relative aspect-square overflow-hidden bg-slate-50'>
          <ImageSlider urls={validUrls} />

          {/* Category badge */}
          <div className='absolute top-2.5 left-2.5 z-10'>
            <span className='inline-flex items-center rounded-full bg-white/90 backdrop-blur-sm px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-blue-600 shadow-sm ring-1 ring-blue-100'>
              {label}
            </span>
          </div>

          {/* Hover overlay */}
          <div className='absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover/main:opacity-100 transition-opacity duration-300' />
        </div>

        {/* Info */}
        <div className='p-4 flex flex-col gap-1.5'>
          <h3 className='font-bold text-sm text-slate-900 truncate capitalize transition-colors group-hover/main:text-blue-600'>
            {product.name}
          </h3>

          <p className='text-[11.5px] font-medium text-slate-400 uppercase tracking-wide'>
            {label}
          </p>

          <div className='flex items-center justify-between mt-2 pt-2 border-t border-slate-50'>
            <p className='font-extrabold text-base text-slate-900'>
              {formatPrice(product.price)}
            </p>
            <span className='inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full ring-1 ring-emerald-100'>
              <Zap className='h-2.5 w-2.5 fill-emerald-500 text-emerald-500' />
              Instant
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}

const ProductPlaceholder = () => {
  return (
    <div className='flex flex-col w-full rounded-2xl overflow-hidden border border-slate-100 bg-white shadow-sm'>
      <div className='relative bg-slate-100 aspect-square w-full overflow-hidden'>
        <Skeleton className='h-full w-full rounded-none' />
      </div>
      <div className='p-4 flex flex-col gap-2.5'>
        <Skeleton className='w-3/4 h-3.5 rounded-lg' />
        <Skeleton className='w-1/3 h-2.5 rounded-lg' />
        <div className='flex justify-between items-center mt-1'>
          <Skeleton className='w-14 h-4 rounded-lg' />
          <Skeleton className='w-16 h-5 rounded-full' />
        </div>
      </div>
    </div>
  )
}

export default ProductListing