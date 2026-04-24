import express from 'express'
import { WebhookRequest } from './server'
import { stripe } from './lib/stripe'
import type Stripe from 'stripe'
import { getPayloadClient } from './get-payload'
import { Product, User, Order } from './payload-types' // ← add User, Order
import { Resend } from 'resend'
import { ReceiptEmailHtml } from './app/components/emails/ReceiptEmail'

const resend = new Resend(process.env.RESEND_API_KEY)

export const stripeWebhookHandler = async (
  req: express.Request,
  res: express.Response
) => {
  const webhookRequest = req as any as WebhookRequest
  const body = webhookRequest.rawBody
  const signature = req.headers['stripe-signature'] || ''

  let event
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET || ''
    )
  } catch (err) {
    return res
      .status(400)
      .send(
        `Webhook Error: ${
          err instanceof Error ? err.message : 'Unknown Error'
        }`
      )
  }

  const session = event.data.object as Stripe.Checkout.Session

  if (!session?.metadata?.userId || !session?.metadata?.orderId) {
    return res
      .status(400)
      .send(`Webhook Error: No user present in metadata`)
  }

  if (event.type === 'checkout.session.completed') {
    const payload = await getPayloadClient()

    const { docs: users } = await payload.find({
      collection: 'users',
      where: {
        id: { equals: session.metadata.userId },
      },
    })

    // ✅ Fix 1 — cast to User[]
    const [user] = users as unknown as User[]

    if (!user)
      return res.status(404).json({ error: 'No such user exists.' })

    const { docs: orders } = await payload.find({
      collection: 'orders',
      depth: 2,
      where: {
        id: { equals: session.metadata.orderId },
      },
    })

    // ✅ Fix 3 — cast to Order[]
    const [order] = orders as unknown as Order[]

    if (!order)
      return res.status(404).json({ error: 'No such order exists.' })

    await payload.update({
      collection: 'orders',
      data: { _isPaid: true },
      where: {
        id: { equals: session.metadata.orderId },
      },
    })

    // send receipt
    try {
      const data = await resend.emails.send({
        from: 'DigitalHippo <hello@joshtriedcoding.com>',
        to: [user.email as string],        // ✅ cast to string
        subject: 'Thanks for your order! This is your receipt.',
        // ✅ Fix 2 — await the html
        html: await ReceiptEmailHtml({
          date: new Date(),
          email: user.email as string,     // ✅ cast to string
          orderId: session.metadata.orderId,
          products: order.products as Product[],
        }),
      })
      res.status(200).json({ data })
    } catch (error) {
      res.status(500).json({ error })
    }
  }

  return res.status(200).send()
}
/* ```

Summary of all fixes:
```
1. users as unknown as User[]   → user.email is now string
2. orders as unknown as Order[] → order.products is now Product[]
3. await ReceiptEmailHtml()     → html is now string not Promise<string>
4. user.email as string         → removes unknown type error */