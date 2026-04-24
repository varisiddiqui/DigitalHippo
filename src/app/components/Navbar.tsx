import MaxWidthWrapper from "./MaxWidthWrapper"
import Link from "next/link"
import { Icons } from './Icons'
import NavItems from "./NavItems"
import { buttonVariants } from "./ui/button"
import Cart from "./Cart"
import { getServerSideUser } from "@/lib/payload-utils"
import { cookies } from 'next/headers'
import UserAccountNav from "./UserAccountNav"
import MobileNav from "./MobileNav"

const Navbar = async () => {
  const nextCookies = cookies()
  const { user } = await getServerSideUser(nextCookies)

  return (
    <div className='sticky top-0 inset-x-0 z-50 h-16'>
      <div className='absolute inset-0 bg-white border-b border-gray-200' />

      <header className='relative h-16'>
        <MaxWidthWrapper>
          <div className='flex h-16 items-center gap-2'>

            {/* Mobile toggle */}
            <MobileNav user={user} />

            {/* Logo */}
            <Link href='/' className='flex items-center gap-2 flex-shrink-0 bg-blue-600 hover:bg-blue-700 transition-colors px-3 py-1.5 rounded-xl shadow-sm'>
              <Icons.logo className='h-7 w-7' />
              <span className='font-bold text-sm text-white hidden sm:block'>
                DigitalHippo
              </span>
            </Link>

            {/* Nav items right next to logo */}
            <div className='hidden lg:flex lg:items-center lg:self-stretch'>
              <NavItems />
            </div>

            {/* Push right */}
            <div className='ml-auto flex items-center gap-4'>

              {/* Mobile */}
              <div className='flex items-center gap-3 lg:hidden'>
                {user && <UserAccountNav user={user} />}
                <Cart />
              </div>

              {/* Desktop */}
              <div className='hidden lg:flex lg:items-center lg:gap-5'>
                {!user ? (
                  <>
                    <Link
                      href='/sign-in'
                      className='text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors'
                    >
                      Sign in
                    </Link>
                    <Link
                      href='/sign-up'
                      className={buttonVariants({ size: 'sm' })}
                    >
                      Sign up
                    </Link>
                  </>
                ) : (
                  <div className='[&_button]:text-blue-600 [&_button]:font-semibold [&_button]:text-sm [&_button]:hover:text-blue-700 [&_button]:hover:bg-blue-50 [&_button]:rounded-lg [&_button]:px-3 [&_button]:py-1.5 [&_button]:transition-colors'>
                    <UserAccountNav user={user} />
                  </div>
                )}

                <span className='h-5 w-px bg-gray-200' />
                <Cart />
              </div>

            </div>
          </div>
        </MaxWidthWrapper>
      </header>
    </div>
  )
}

export default Navbar