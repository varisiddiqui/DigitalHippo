// Next.js server-side utilities
import { getServerSideUser } from '@/lib/payload-utils'
import Image from 'next/image'
import { cookies } from 'next/headers'
import { getPayloadClient } from '@/get-payload'
import { notFound, redirect } from 'next/navigation'
import { Order, Product, ProductFile, User } from '@/payload-types'
import { PRODUCT_CATEGORIES } from '../config'
import { formatPrice } from '@/lib/utils'
import Link from 'next/link'
import PaymentStatus from '../components/PaymentStatus'

// searchParams → the URL query params
// e.g. /thank-you?orderId=abc123 → { orderId: "abc123" }
interface PageProps {
  searchParams: {
    [key: string]: string | string[] | undefined
  }
}

const ThankYouPage = async ({ searchParams }: PageProps) => {

  // ─────────────────────────────────────────────
  // STEP 1: Get orderId from URL
  // ─────────────────────────────────────────────
  const orderId = searchParams.orderId // from /thank-you?orderId=abc123

  // ─────────────────────────────────────────────
  // STEP 2: Get the logged-in user from cookies
  // ─────────────────────────────────────────────
  const nextCookies = cookies()
  const { user } = await getServerSideUser(nextCookies) // who is viewing this page

  // ─────────────────────────────────────────────
  // STEP 3: Fetch the order from YOUR database
  // ─────────────────────────────────────────────
  const payload = await getPayloadClient()

  const { docs: orders } = await payload.find({
    collection: 'orders',
    depth: 2, // depth: 2 → also fetch nested relations (products, user etc.)
    where: {
      id: {
        equals: orderId, // find the order matching our orderId from URL
      },
    },
  })

  //we are searching from the order id so only one order exist so the array will be having only one order details
  const order = orders[0] as unknown as Order// take the first (and only) result from the array

  // if no order found → show 404 page
  if (!order) return notFound()

  // ─────────────────────────────────────────────
  // STEP 4: Security check
  // Make sure the logged-in user owns this order
  // ─────────────────────────────────────────────

  // order.user could be a string (just the ID) or a full User object
  // depending on how Payload populated it
  const orderUserId =
    typeof order.user === 'string'
      ? order.user      // already a string ID
      : order.user.id   // extract ID from the full User object

  // if the order doesn't belong to the logged-in user → redirect to sign-in
  // this prevents users from viewing other people's orders
  //if someone changed the url manually then user must be correct to download the item
  if (orderUserId !== user?.id) {
    return redirect(
      `/sign-in?origin=thank-you?orderId=${order.id}` // after sign-in, come back here
    )
  }

  // ─────────────────────────────────────────────
  // STEP 5: Calculate order total
  // ─────────────────────────────────────────────

  //inside that order we may have mutiple products as an object that have been ordered inside the [{product}] 
  const products = order.products as Product[]

  // add up all product prices
  // reduce → loops through array and accumulates a total
  const orderTotal = products.reduce((total, product) => {
    return total + product.price
  }, 0) // 0 is the starting value

  // ─────────────────────────────────────────────
  // UI RENDERING
  // ─────────────────────────────────────────────
  return (
    <main className='relative lg:min-h-full'>

      {/* Left side — decorative thank you image (hidden on mobile) */}
      <div className='hidden lg:block h-80 overflow-hidden lg:absolute lg:h-full lg:w-1/2 lg:pr-4 xl:pr-12'>
        <Image
          fill
          src='/checkout-thank-you.jpg'
          className='h-full w-full object-cover object-center'
          alt='thank you for your order'
        />
      </div>

      <div>
        <div className='mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24 lg:grid lg:max-w-7xl lg:grid-cols-2 lg:gap-x-8 lg:px-8 lg:py-32 xl:gap-x-24'>
          <div className='lg:col-start-2'>

            {/* Order success label */}
            <p className='text-sm font-medium text-blue-600'>
              Order successful
            </p>

            <h1 className='mt-2 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl'>
              Thanks for ordering
            </h1>

            {/* Show different message based on _isPaid status */}
            {order._isPaid ? (
              // ✅ Payment confirmed → show download message
              <p className='mt-2 text-base text-muted-foreground'>
                Your order was processed and your assets are
                available to download below. We&apos;ve sent
                your receipt and order details to{' '}
                {typeof order.user !== 'string' ? (
                  <span className='font-medium text-gray-900'>
                    {order.user.email} {/* show user's email */}
                  </span>
                ) : null}
                .
              </p>
            ) : (
              // ⏳ Payment not confirmed yet → show processing message
              <p className='mt-2 text-base text-muted-foreground'>
                We appreciate your order, and we&apos;re
                currently processing it. So hang tight and
                we&apos;ll send you confirmation very soon!
              </p>
            )}

            <div className='mt-16 text-sm font-medium'>

              {/* Order ID display */}
              <div className='text-muted-foreground'>Order no.</div>
              <div className='mt-2 text-gray-900'>{order.id}</div>

              {/* Product list */}
              <ul className='mt-6 divide-y divide-gray-200 border-t border-gray-200 text-sm font-medium text-muted-foreground'>
                {(order.products as Product[]).map((product) => {

                  // find the category label from PRODUCT_CATEGORIES config
                  const label = PRODUCT_CATEGORIES.find(
                    ({ value }) => value === product.category
                  )?.label

                  // get the download URL for the product file
                  // product_files is a relation → cast to ProductFile to access .url
                  const downloadUrl = (
                    product.product_files as ProductFile
                  ).url as string

                  // get the first image of the product
                  const { image } = product.images[0]

                  return (
                    <li key={product.id} className='flex space-x-6 py-6'>

                      {/* Product image */}
                      <div className='relative h-24 w-24'>
                        {typeof image !== 'string' && image.url ? (
                          <Image
                            fill
                            src={image.url}
                            alt={`${product.name} image`}
                            className='flex-none rounded-md bg-gray-100 object-cover object-center'
                          />
                        ) : null}
                      </div>

                      <div className='flex-auto flex flex-col justify-between'>
                        <div className='space-y-1'>
                          <h3 className='text-gray-900'>{product.name}</h3>
                          <p className='my-1'>Category: {label}</p>
                        </div>

                        {/* Only show download link if payment is confirmed */}
                        {order._isPaid ? (
                          <a
                            href={downloadUrl}
                            download={product.name}
                            className='text-blue-600 hover:underline underline-offset-2'>
                            Download asset
                          </a>
                        ) : null}
                      </div>

                      {/* Product price */}
                      <p className='flex-none font-medium text-gray-900'>
                        {formatPrice(product.price)}
                      </p>
                    </li>
                  )
                })}
              </ul>

              {/* Order summary */}
              <div className='space-y-6 border-t border-gray-200 pt-6 text-sm font-medium text-muted-foreground'>

                {/* Subtotal = sum of all product prices */}
                <div className='flex justify-between'>
                  <p>Subtotal</p>
                  <p className='text-gray-900'>{formatPrice(orderTotal)}</p>
                </div>

                {/* Fixed transaction fee */}
                <div className='flex justify-between'>
                  <p>Transaction Fee</p>
                  <p className='text-gray-900'>{formatPrice(1)}</p>
                </div>

                {/* Total = subtotal + $1 fee */}
                <div className='flex items-center justify-between border-t border-gray-200 pt-6 text-gray-900'>
                  <p className='text-base'>Total</p>
                  <p className='text-base'>{formatPrice(orderTotal + 1)}</p>
                </div>
              </div>

              {/* PaymentStatus component → polls the DB every few seconds
                  to check if _isPaid has been updated by the webhook
                  once _isPaid: true → refreshes the page to show download links */}
              <PaymentStatus
                isPaid={order._isPaid}
                orderEmail={(order.user as User).email}
                orderId={order.id}
              />

              {/* Continue shopping link */}
              <div className='mt-16 border-t border-gray-200 py-6 text-right'>
                <Link
                  href='/products'
                  className='text-sm font-medium text-blue-600 hover:text-blue-500'>
                  Continue shopping &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default ThankYouPage
/* ```

The overall flow of this page:
```
URL: /thank-you?orderId=abc123
        ↓
Get orderId from URL
        ↓
Get logged-in user from cookies
        ↓
Fetch order from DB
        ↓
Security check → does this order belong to this user?
        ↓
Calculate total
        ↓
Render page:
  _isPaid: false → "processing your order..."  (no download links)
  _isPaid: true  → "ready to download!"        (show download links)
        ↓
PaymentStatus component keeps polling
until _isPaid flips to true */