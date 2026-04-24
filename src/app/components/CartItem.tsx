import { Product } from "@/payload-types"
import { ImageIcon, X } from 'lucide-react'
import Image from 'next/image'
import { PRODUCT_CATEGORIES } from "../config"
import { useCart } from "../hooks/use-carts"
import { formatPrice } from "@/lib/utils"

const CartItem = ({ product }: { product: Product }) => {
    const { image } = product.images[0]

    const label = PRODUCT_CATEGORIES.find(
        ({ value }) => value === product.category
    )?.label

    const { removeItem } = useCart()

    return (
        // Added pr-6 right here to create space for the scrollbar
        <div className='flex items-start py-5 pr-6 border-b border-gray-100 last:border-b-0'>
            {/* 1. Enhanced Image Container */}
            <div className='relative aspect-square h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-50'>
                {typeof image !== 'string' && image.url ? (
                    <Image
                        src={image.url}
                        alt={product.name}
                        fill
                        className='absolute object-cover object-center transition-all hover:scale-105'
                    />
                ) : (
                    <div className='flex h-full items-center justify-center bg-secondary'>
                        <ImageIcon
                            aria-hidden='true'
                            className='h-5 w-5 text-muted-foreground'
                        />
                    </div>
                )}
            </div>

            {/* 2. Restructured Product Details */}
            <div className='ml-4 flex flex-1 flex-col justify-between h-20'>
                
                {/* Top Row: Title, Category, and Price */}
                <div className='flex justify-between w-full'>
                    <div className='flex flex-col pr-4'>
                        <h3 className='text-sm font-medium text-gray-900 line-clamp-1'>
                            {product.name}
                        </h3>
                        <span className='mt-1 text-xs capitalize text-muted-foreground'>
                            {label}
                        </span>
                    </div>

                    <div className='text-sm font-semibold text-gray-900'>
                        {formatPrice(product.price)}
                    </div>
                </div>

                {/* Bottom Row: Remove Action */}
                <div className='flex justify-end mt-auto'>
                    <button
                        onClick={() => removeItem(product.id)}
                        className='flex items-center gap-1.5 text-xs font-medium text-gray-400 hover:text-red-500 transition-colors'
                        aria-label="Remove item"
                    >
                        <X className='w-3.5 h-3.5' />
                        Remove
                    </button>
                </div>
                
            </div>
        </div>
    )
}

export default CartItem