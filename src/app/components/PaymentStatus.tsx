'use client' // this is a CLIENT component → runs in the browser (not server)
             // needed because we use hooks (useRouter, useEffect, trpc)

import { trpc } from '@/trpc/client'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

// defines what props this component accepts
interface PaymentStatusProps {
  orderEmail: string  // email of the person who ordered
  orderId: string     // the order ID to poll
  isPaid: boolean     // current payment status from server
}

const PaymentStatus = ({
  orderEmail,
  orderId,
  isPaid,
}: PaymentStatusProps) => {

  const router = useRouter() // used to refresh the page when payment is confirmed

  // ─────────────────────────────────────────────
  // POLLING LOGIC
  // keeps asking the server "is this order paid yet?"
  // ─────────────────────────────────────────────
  const { data } = trpc.payment.pollOrderStatus.useQuery(
    { orderId }, // ← send orderId to the server to check

    {
      // enabled: false → stop polling if already paid
      // enabled: true  → start polling if not paid yet
      enabled: isPaid === false,

      // refetchInterval → how often to ask the server
       refetchInterval: (query) =>
            query.state.data?.isPaid ? false : 1000,
        // if isPaid is true  → false  = STOP polling
        // if isPaid is false → 1000ms = ask every 1 second
    }
  )

  // ─────────────────────────────────────────────
  // REFRESH PAGE WHEN PAYMENT IS CONFIRMED
  // ─────────────────────────────────────────────
  useEffect(() => {
    // runs every time data?.isPaid changes
    if (data?.isPaid) router.refresh()
    // when server confirms payment:
    // → refresh the page
    // → thank-you page re-renders with _isPaid: true
    // → download links appear
    // → message changes to "Payment successful"
  }, [data?.isPaid, router]) // ← only re-runs when these change

  // ─────────────────────────────────────────────
  // UI
  // ─────────────────────────────────────────────
  return (
    <div className='mt-16 grid grid-cols-2 gap-x-4 text-sm text-gray-600'>

      {/* Left column — who the order is for */}
      <div>
        <p className='font-medium text-gray-900'>
          Shipping To
        </p>
        <p>{orderEmail}</p> {/* shows the buyer's email */}
      </div>

      {/* Right column — current payment status */}
      <div>
        <p className='font-medium text-gray-900'>
          Order Status
        </p>
        <p>
          {isPaid
            ? 'Payment successful'  // ✅ paid → show success
            : 'Pending payment'     // ⏳ not paid → show pending
          }
        </p>
      </div>

    </div>
  )
}

export default PaymentStatus
/* ```

The full polling flow:
```
Component mounts
        ↓
isPaid: false → polling STARTS
        ↓
every 1000ms → asks server "is order paid?"
        ↓
server returns { isPaid: false } → keep polling
        ↓
webhook fires → _isPaid: true in DB
        ↓
server returns { isPaid: true }
        ↓
refetchInterval → false → STOP polling
        ↓
useEffect sees data?.isPaid = true
        ↓
router.refresh() → page re-renders
        ↓
"Pending payment" → "Payment successful" ✅
download links appear ✅ */


/* refetchInterval: (data) => ...
//                ↑
// this is NOT your server response
// this is the entire React Query object:
data = {
    state: {
        data: { isPaid: boolean },  // ← your actual data is nested here
        status: 'success',
        fetchStatus: 'idle',
        error: null,
        // ... lots of React Query internals
    }
}
```

## Why React Query does this:
```
refetchInterval needs to make decisions like:

→ should I refetch?
→ what is the current status?
→ did the last fetch error?
→ how many times have I fetched?

so it gives you the FULL query object
with all that information
not just the data
```

## Visual difference:
```
useQuery result:
─────────────────
const { data }        → { isPaid: boolean }  ← just your data


refetchInterval:
─────────────────
(data) =>             → {
                           state: {
                             data: { isPaid: boolean }  ← nested inside
                             status: ...
                             error: ...
                           }
                         }
```

In one line:
```
outside → data is your SERVER RESPONSE
inside refetchInterval → data is the FULL React Query object
your server response is nested inside state.data */