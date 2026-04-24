'use client'

import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/app/components/ui/sheet"
import { ShoppingCart } from "lucide-react"
import { Separator } from "./ui/separator"
import { formatPrice } from "@/lib/utils"
import Link from "next/link"
import { buttonVariants } from "./ui/button"
import Image from "next/image"
import { useCart } from "../hooks/use-carts"
import { ScrollArea } from "@/app/components/ui/scroll-area" 
import CartItem from "./CartItem"
import { useEffect, useState } from "react"

const Cart = () => {
    const { items } = useCart()
    const itemCount = items.length;
    
    // Mount check to prevent hydration mismatch with local storage
    const [isMounted, setIsMounted] = useState<boolean>(false)
    useEffect(() => {
        setIsMounted(true)
    }, [])

    const cartTotal = items.reduce((total, {product}) => total + product.price, 0)
    const fee = 1

    return (
        <Sheet>
            <SheetTrigger className="group -m-2 flex items-center p-2">
                <ShoppingCart 
                    aria-hidden='true' 
                    className='h-6 w-6 flex-shrink-0 text-gray-400 group-hover:text-gray-500 transition-colors' 
                />
                <span className='ml-2 text-sm font-medium text-gray-700 group-hover:text-gray-800 transition-colors'>
                    {isMounted ? itemCount : 0}
                </span>
            </SheetTrigger>

            <SheetContent className='flex w-full flex-col pr-0 sm:max-w-lg'>
                <SheetHeader className='space-y-2.5 pr-6'>
                    <SheetTitle>Cart ({itemCount})</SheetTitle>
                </SheetHeader>

                {itemCount > 0 ? (
                    <>
                        {/* Flex-1 ensures this container takes up all available vertical space, 
                          pushing the footer to the bottom. 
                        */}
                        <div className='flex w-full flex-col pr-6 flex-1 overflow-hidden mt-4'>
                            <ScrollArea className="h-full">
                                {items.map(({product}) => (
                                    <CartItem product={product} key={product.id} />
                                ))}
                            </ScrollArea>
                        </div>
                        
                        {/* This section now sticks to the bottom because the ScrollArea above it has flex-1 
                        */}
                        <div className="space-y-4 pr-6 pb-6 pt-4">
                            <Separator />
                            
                            <div className='space-y-2.5 text-sm'>
                                <div className="flex text-muted-foreground">
                                    <span className="flex-1">Shipping</span>
                                    <span>Free</span>
                                </div>
                                <div className="flex text-muted-foreground">
                                    <span className="flex-1">Transaction Fee</span>
                                    <span>{formatPrice(fee)}</span>
                                </div>
                                
                                <div className="flex items-center pt-2">
                                    <span className="flex-1 text-base font-medium text-gray-900">Total</span>
                                    <span className="text-base font-semibold text-gray-900">
                                        {formatPrice(cartTotal + fee)}
                                    </span>
                                </div>
                            </div>
                             
                            <SheetFooter>
                                <SheetTrigger asChild>
                                    <Link
                                        href='/cart'
                                        className={buttonVariants({
                                            className: 'w-full text-base py-6',
                                        })}
                                    >
                                        Continue to Checkout
                                    </Link>
                                </SheetTrigger>
                            </SheetFooter>
                        </div>
                    </>
                ) : (
                    <div className='flex h-full flex-col items-center justify-center space-y-4 pr-6'>
                        <div 
                            aria-hidden='true'
                            className='relative mb-4 h-60 w-60 text-muted-foreground'
                        >
                            <Image 
                                src='/hippo-empty-cart.png'
                                fill
                                alt='empty shopping cart hippo' 
                                className="object-contain"
                            />
                        </div>
                        <div className='text-xl font-semibold text-gray-900'>
                            Your cart is empty
                        </div>
                        <SheetTrigger asChild>
                            <Link
                                href='/products'
                                className={buttonVariants({
                                    variant: 'link',
                                    size: 'sm',
                                    className: 'text-sm text-blue-600 hover:text-blue-500',
                                })}
                            >
                                Browse trending products &rarr;
                            </Link>
                        </SheetTrigger>
                    </div>
                )}
            </SheetContent>
        </Sheet>
    )
}

export default Cart