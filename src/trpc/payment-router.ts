// z → zod library for validating input data (like a type checker at runtime)
import z from 'zod'

// privateProcedure → tRPC procedure that requires user to be logged in
// router → used to group related procedures together
import { privateProcedure, router } from './trpc'

// TRPCError → used to throw errors in tRPC procedures
import { TRPCError } from '@trpc/server'

// getPayloadClient → gets the Payload CMS database client to query your DB
import { getPayloadClient } from '../get-payload'

// Stripe (capital S) → the CLASS, used here only for TypeScript TYPES
// stripe (lowercase s) → the actual INSTANCE you call methods on
import Stripe from 'stripe'
import { stripe } from '../lib/stripe'
import { Order } from '@/payload-types'


export const paymentRouter = router({

    // createSession → this procedure creates a Stripe checkout session
    // privateProcedure → user MUST be logged in to call this
    createSession: privateProcedure

        // .input → defines and validates what data this procedure accepts
        // here it expects: { productIds: ["id1", "id2", ...] }
        .input(z.object({ productIds: z.array(z.string()) }))

        // .mutation → this procedure CHANGES data (not just reading)
        // ctx → context (contains the logged-in user)
        // input → the validated input data from above
        .mutation(async ({ ctx, input }) => {

            const { user } = ctx           // logged-in user from context
            let { productIds } = input     // array of product IDs from the cart

            // if cart is empty, throw an error immediately
            // no point continuing if there's nothing to buy
            if (productIds.length === 0) {
                throw new TRPCError({ code: 'BAD_REQUEST' })
            }

            // get the Payload database client
            const payload = await getPayloadClient()

            // fetch the actual products from YOUR database
            // using the productIds sent from the cart
            // docs is always an array of matching products
            const { docs: products } = await payload.find({
                collection: 'products',
                where: {
                    id: {
                        in: productIds, // find all products whose id is in our array
                    },
                },
            })

            // filter out any products that don't have a priceId
            // (priceId is set by Stripe when product was created)
            // if priceId is missing, we can't charge for it
            const filteredProducts = products.filter((prod) =>
                Boolean(prod.priceId) // Boolean() → true if priceId exists, false if null/undefined
            )

            // create an ORDER in your database BEFORE charging
            // this records the intent to purchase
            // _isPaid: false → will be set to true AFTER payment succeeds (via webhook)
            const order = await payload.create({
                collection: 'orders',
                data: {
                    _isPaid: false,                                    // not paid yet
                    products: filteredProducts.map((prod) => prod.id as string), // product IDs
                    user: user.id,                                     // who is buying
                },
            })

            // line_items → the list of products Stripe will charge for
            // Stripe.Checkout.SessionCreateParams.LineItem[] → TypeScript type for this array
            const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] = []

            // loop through each product and add it to line_items
            filteredProducts.forEach((product) => {
                line_items.push({
                    price: product.priceId! as string, // the Stripe price ID we saved earlier 
                    quantity: 1,
                })
            })

            // add a transaction fee as a separate line item
            // this is a fixed price item (e.g. processing fee)
            // adjustable_quantity: false → user can't change the quantity of this
            line_items.push({
                price: "price_1T7ajL2Lu5UtZZ3fzAEAeI0Z", // hardcoded Stripe price ID for the fee
                quantity: 1,
                adjustable_quantity: {
                    enabled: false, // user cannot change quantity of the fee
                },
            })

            try {
                // create the actual Stripe checkout session
                // this gives us a URL to redirect the user to Stripe's payment page
                const stripeSession = await stripe.checkout.sessions.create({

                    // where to send user AFTER successful payment
                    // includes orderId so we can verify the order on the thank-you page
                    success_url: `${process.env.NEXT_PUBLIC_SERVER_URL}/thank-you?orderId=${order.id}`,

                    // where to send user if they cancel/go back
                    cancel_url: `${process.env.NEXT_PUBLIC_SERVER_URL}/cart`,

                    // accepted payment methods
                    payment_method_types: ['card'],

                    mode: 'payment', // one-time payment (not subscription)

                    // metadata → extra info attached to this session
                    // Stripe sends this back in the webhook after payment
                    // so you know WHICH user paid for WHICH order
                    metadata: {
                        userId: user.id,
                        orderId: order.id,
                    },

                    line_items, // the products + fee we built above
                })

                // return the Stripe checkout URL to the frontend
                // frontend will redirect user to this URL
                return { url: stripeSession.url }
            }
            catch (err) {
                console.log(err)
                return { url: null } // if something goes wrong, return null URL
            }
        }),

    pollOrderStatus: privateProcedure
        .input(z.object({ orderId: z.string() }))
        .query(async ({ input }) => {
            const { orderId } = input

            const payload = await getPayloadClient()

            const { docs: orders } = await payload.find({
                collection: 'orders',
                where: {
                    id: {
                        equals: orderId,
                    },
                },
            })

            if (!orders.length) {
                throw new TRPCError({ code: 'NOT_FOUND' })
            }

            const [order] = orders as unknown as Order[]

            return { isPaid: order._isPaid as boolean}
        }),
})
/* ```

The full flow in one diagram:
```
User clicks "Checkout"
        ↓
createSession is called with productIds from cart
        ↓
Fetch those products from Payload DB
        ↓
Filter out products without priceId
        ↓
Create an ORDER in DB (_isPaid: false)
        ↓
Build line_items using saved priceIds
        ↓
Send line_items to Stripe → get back a checkout URL
        ↓
Return URL to frontend → redirect user to Stripe
        ↓
User pays on Stripe's page
        ↓
Stripe fires a webhook → sets _isPaid: true in your DB
        ↓
User lands on /thank-you page */

/* what is line items here
Line items are simply the list of things the user is buying — like a receipt/invoice sent to Stripe. */