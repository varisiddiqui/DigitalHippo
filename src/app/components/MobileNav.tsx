'use client'

import { PRODUCT_CATEGORIES } from '../config'
import { Menu, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { User } from '@/payload-types'

interface MobileNavProps {
  user: User | null
}

const MobileNav = ({ user }: MobileNavProps) => {
  const [isOpen, setIsOpen] = useState<boolean>(false)

  const pathname = usePathname()

  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  const closeOnCurrent = (href: string) => {
    if (pathname === href) {
      setIsOpen(false)
    }
  }

  useEffect(() => {
    if (isOpen)
      document.body.classList.add('overflow-hidden')
    else document.body.classList.remove('overflow-hidden')
  }, [isOpen])

  if (!isOpen)
    return (
      <button
        type='button'
        onClick={() => setIsOpen(true)}
        className='relative -m-2 inline-flex items-center justify-center rounded-md p-2 text-gray-400'>
        <Menu className='h-6 w-6' aria-hidden='true' />
      </button>
    )

  return (
    <div>
      <div className='relative z-40 lg:hidden'>
        <div className='fixed inset-0 bg-black bg-opacity-25' />
      </div>

      <div className='fixed overflow-y-scroll overscroll-y-none inset-0 z-40 flex'>
        <div className='w-4/5'>
          <div className='relative flex w-full max-w-sm flex-col overflow-y-auto bg-white pb-12 shadow-xl'>
            
            {/* Header with logo and close button */}
            <div className='flex items-center justify-between px-4 pb-2 pt-5'>
              <Link href='/' className='flex items-center gap-2'>
                <span className='font-bold text-blue-600 text-lg'>Digital Hippo</span>
              </Link>
              <button
                type='button'
                onClick={() => setIsOpen(false)}
                className='relative -m-2 inline-flex items-center justify-center rounded-md p-2 text-gray-400'>
                <X className='h-6 w-6' aria-hidden='true' />
              </button>
            </div>

            {/* Top links: Home, Cart, My Orders */}
            <div className='space-y-3 border-b border-gray-200 px-4 py-6'>
              <div className='flow-root'>
                <Link
                  onClick={() => closeOnCurrent('/')}
                  href='/'
                  className='-m-2 block p-2 font-medium text-gray-900'>
                  Home
                </Link>
              </div>
              <div className='flow-root'>
                <Link
                  onClick={() => closeOnCurrent('/cart')}
                  href='/cart'
                  className='-m-2 block p-2 font-medium text-gray-900'>
                  Cart
                </Link>
              </div>
              <div className='flow-root'>
                <Link
                  onClick={() => closeOnCurrent('/orders')}
                  href='/orders'
                  className='-m-2 block p-2 font-medium text-gray-900'>
                  My Orders
                </Link>
              </div>
            </div>

            {/* Product Categories */}
            <div className='mt-2'>
              <ul>
                {PRODUCT_CATEGORIES.map((category) => (
                  <li
                    key={category.label}
                    className='space-y-10 px-4 pb-8 pt-10'>
                    <div className='border-b border-gray-200'>
                      <div className='-mb-px flex'>
                        <p className='border-transparent text-gray-900 flex-1 whitespace-nowrap border-b-2 py-4 text-base font-medium'>
                          {category.label}
                        </p>
                      </div>
                    </div>

                    <div className='grid grid-cols-2 gap-y-10 gap-x-4'>
                      {category.featured.map((item) => (
                        <div key={item.name} className='group relative text-sm'>
                          <div className='relative aspect-square overflow-hidden rounded-lg bg-gray-100 group-hover:opacity-75'>
                            <Image
                              fill
                              src={item.imageSrc}
                              alt='product category image'
                              className='object-cover object-center'
                            />
                          </div>
                          <Link
                            href={item.href}
                            className='mt-6 block font-medium text-gray-900'>
                            {item.name}
                          </Link>
                        </div>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Auth links - only show if not logged in */}
            {!user && (
              <div className='space-y-3 border-t border-gray-200 px-4 py-6'>
                <div className='flow-root'>
                  <Link
                    onClick={() => closeOnCurrent('/sign-in')}
                    href='/sign-in'
                    className='-m-2 block p-2 font-medium text-gray-900'>
                    Sign in
                  </Link>
                </div>
                <div className='flow-root'>
                  <Link
                    onClick={() => closeOnCurrent('/sign-up')}
                    href='/sign-up'
                    className='-m-2 block p-2 font-medium text-gray-900'>
                    Sign up
                  </Link>
                </div>
              </div>
            )}

            {/* Show email if logged in */}
            {user && (
              <div className='border-t border-gray-200 px-4 py-6'>
                <p className='text-sm text-gray-500'>{user.email}</p>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  )
}

export default MobileNav