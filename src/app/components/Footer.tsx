'use client'

import { usePathname } from 'next/navigation'
import MaxWidthWrapper from './MaxWidthWrapper'
import { Icons } from './Icons'
import Link from 'next/link'

const Footer = () => {
  const pathname = usePathname()
  const pathsToMinimize = ['/verify-email', '/sign-up', '/sign-in']

  if (pathsToMinimize.includes(pathname)) {
    return null
  }

  const shopLinks = ['UI Kits', 'Icons', 'Templates', 'New Arrivals']
  const companyLinks = ['About', 'Careers', 'Blog', 'Contact']
  const supportLinks = ['Help Center', 'Terms', 'Privacy', 'Refunds']

  return (
    <footer className='bg-[#080d1c] text-white'>
      <MaxWidthWrapper>

        {/* ── SECTION 1: CTA BANNER ── */}
        <div className='py-14'>
          <div className='relative overflow-hidden rounded-2xl border border-blue-900/40 bg-gradient-to-br from-[#0f1f3d] via-[#0d1b38] to-[#0a1628] px-8 py-10 sm:px-12 shadow-xl'>
            {/* Glow orbs */}
            <div className='pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl' />
            <div className='pointer-events-none absolute -left-10 -bottom-10 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl' />

            <div className='relative z-10 flex flex-col items-start justify-between gap-8 md:flex-row md:items-center'>
              <div>
                {/* Live badge */}
                <span className='mb-3 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-blue-400'>
                  <span className='inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-blue-400' />
                  Now open to all creators
                </span>
                <h3 className='text-2xl font-extrabold tracking-tight text-white sm:text-3xl'>
                  Ready to start selling?
                </h3>
                <p className='mt-2 max-w-md text-sm leading-relaxed text-slate-400'>
                  Join thousands of creators selling high-quality digital products to a global audience. Set up your shop in minutes.
                </p>
              </div>

              <Link
                href='/sign-in?as=seller'
                className='group flex-shrink-0 inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-bold text-slate-900 shadow-lg transition-all hover:-translate-y-0.5 hover:bg-blue-50 hover:shadow-white/20'
              >
                Open your store
                <svg
                  className='h-4 w-4 transition-transform group-hover:translate-x-1'
                  fill='none' viewBox='0 0 16 16' stroke='currentColor' strokeWidth={2}
                >
                  <path strokeLinecap='round' strokeLinejoin='round' d='M3 8h10M9 4l4 4-4 4' />
                </svg>
              </Link>
            </div>
          </div>
        </div>

        {/* ── SECTION 2: MAIN LINKS ── */}
        <div className='grid grid-cols-2 gap-10 pb-14 md:grid-cols-4 lg:grid-cols-6'>

          {/* Brand + newsletter */}
          <div className='col-span-2 lg:col-span-3'>
            <Link href='/' className='group inline-flex items-center gap-2.5'>
              <Icons.logo className='h-8 w-auto text-blue-400 transition-opacity group-hover:opacity-80' />
              <span className='text-xl font-extrabold tracking-tight text-white'>DigitalHippo</span>
            </Link>

            <p className='mt-4 max-w-xs text-[13.5px] leading-relaxed text-slate-500'>
              The world&apos;s best marketplace for high-quality digital assets. From UI kits to icons, we help you build faster and better.
            </p>

            {/* Newsletter */}
            <div className='mt-6'>
              <p className='mb-2.5 text-[11px] font-semibold uppercase tracking-widest text-slate-500'>
                Stay in the loop
              </p>
              <div className='flex gap-2'>
                <input
                  type='email'
                  placeholder='you@email.com'
                  className='flex-1 rounded-xl border border-white/[0.07] bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder-slate-600 outline-none transition focus:border-blue-500/50 focus:bg-white/[0.07]'
                />
                <button className='rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/30'>
                  Subscribe
                </button>
              </div>
            </div>

            {/* Social icons */}
            <div className='mt-5 flex gap-2.5'>
              {[
                {
                  label: 'Twitter / X',
                  href: '#',
                  icon: (
                    <svg width='15' height='15' viewBox='0 0 24 24' fill='currentColor'>
                      <path d='M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.747l7.73-8.835L1.254 2.25H8.08l4.254 5.622 5.91-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z' />
                    </svg>
                  ),
                },
                {
                  label: 'GitHub',
                  href: '#',
                  icon: (
                    <svg width='15' height='15' viewBox='0 0 24 24' fill='currentColor'>
                      <path d='M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z' />
                    </svg>
                  ),
                },
                {
                  label: 'Discord',
                  href: '#',
                  icon: (
                    <svg width='15' height='15' viewBox='0 0 24 24' fill='currentColor'>
                      <path d='M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028 14.09 14.09 0 001.226-1.994.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03z' />
                    </svg>
                  ),
                },
                {
                  label: 'LinkedIn',
                  href: '#',
                  icon: (
                    <svg width='15' height='15' viewBox='0 0 24 24' fill='currentColor'>
                      <path d='M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z' />
                      <circle cx='4' cy='4' r='2' />
                    </svg>
                  ),
                },
              ].map(({ label, href, icon }) => (
                <Link
                  key={label}
                  href={href}
                  aria-label={label}
                  className='flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.04] text-slate-500 transition hover:-translate-y-0.5 hover:border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-400'
                >
                  {icon}
                </Link>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className='mb-5 text-[11px] font-bold uppercase tracking-widest text-white/80'>Shop</h4>
            <ul className='space-y-3.5'>
              {shopLinks.map((item) => (
                <li key={item}>
                  <Link
                    href='#'
                    className='group inline-flex items-center gap-1.5 text-[13.5px] text-slate-500 transition-all hover:translate-x-0.5 hover:text-slate-200'
                  >
                    {item}
                    {item === 'New Arrivals' && (
                      <span className='rounded bg-gradient-to-r from-blue-500 to-cyan-500 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white'>
                        New
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className='mb-5 text-[11px] font-bold uppercase tracking-widest text-white/80'>Company</h4>
            <ul className='space-y-3.5'>
              {companyLinks.map((item) => (
                <li key={item}>
                  <Link
                    href='#'
                    className='text-[13.5px] text-slate-500 transition-all hover:translate-x-0.5 hover:text-slate-200 inline-block'
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className='mb-5 text-[11px] font-bold uppercase tracking-widest text-white/80'>Support</h4>
            <ul className='space-y-3.5'>
              {supportLinks.map((item) => (
                <li key={item}>
                  <Link
                    href='#'
                    className='text-[13.5px] text-slate-500 transition-all hover:translate-x-0.5 hover:text-slate-200 inline-block'
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ── SECTION 3: BOTTOM BAR ── */}
        <div
          className='flex flex-col items-center justify-between gap-4 border-t py-7 md:flex-row'
          style={{ borderColor: 'rgba(99,179,255,0.08)' }}
        >
          <p className='text-xs text-slate-600'>
            &copy; {new Date().getFullYear()} DigitalHippo Inc. All Rights Reserved.
          </p>

          <p className='text-xs text-slate-700'>
            Crafted with{' '}
            <span className='text-red-500'>♥</span>
            {' '}for digital creators
          </p>

          <div className='flex items-center gap-5'>
            {['Terms', 'Privacy', 'Cookies'].map((item) => (
              <Link
                key={item}
                href='#'
                className='text-xs text-slate-600 transition hover:text-slate-300'
              >
                {item}
              </Link>
            ))}
          </div>
        </div>

      </MaxWidthWrapper>
    </footer>
  )
}

export default Footer