import { z } from 'zod'
import { Product } from '@/payload-types'
// Zod is used to validate incoming data (acts like a gatekeeper for API input).

import { authRouter } from './auth-router'
// Separate router handling authentication-related APIs.

import { publicProcedure, router } from './trpc'
// router → used to create a group of APIs.
// publicProcedure → API that does NOT require authentication.

import { QueryValidator } from '../lib/validators/query-validators'
// This defines what filters frontend is allowed to send (category, sort, etc.).

import { getPayloadClient } from '../get-payload'
import { paymentRouter } from './payment-router'
// Function to connect to Payload CMS (your database layer).



export const appRouter = router({
    auth: authRouter,
    payment: paymentRouter,
    // Mounting auth-related APIs under appRouter.auth



    //"Fetch products from the database, with filtering + pagination"

    /*  FLOW OF THIS API:
        1️⃣ Receive filters + pagination info from frontend
        2️⃣ Convert filters into Payload-compatible format
        3️⃣ Query the Payload database
        4️⃣ Return products + next page info
    */


    getInfiniteProducts: publicProcedure
        // Define a public API called "getInfiniteProducts"

        .input(
            z.object({
                // Validating input before API runs

                limit: z.number().min(1).max(100),
                // Number of products per request (must be between 1–100)

                cursor: z.number().nullish(),
                // Page number for pagination (can be null for first request)

                query: QueryValidator,
                // Filters must match QueryValidator schema
            })
        )


        .query(async ({ input }) => {
            // This function runs when frontend calls this API.

            const { query, cursor } = input
            // Extract query filters + pagination cursor

            const { sort, limit, ...queryOpts } = query
            // From query:
            // sort → sorting preference
            // limit → how many items to fetch
            // queryOpts → remaining filters (like category, price, etc.)



            const payload = await getPayloadClient()
            // Connect to Payload CMS (database).
            // Now we can run queries like payload.find().



            const parsedQueryOpts: Record<
                string,
                { equals: string }
            > = {}
            // Payload expects filters in this format:
            // { field: { equals: value } }
            // So we prepare an object to convert incoming filters.



            Object.entries(queryOpts).forEach(([key, value]) => {
                // Loop through each filter sent from frontend

                parsedQueryOpts[key] = {
                    equals: value,
                }

                // Example conversion:
                // Frontend sends: { category: "shoes" }
                // We convert to:  { category: { equals: "shoes" } }
            })



            const page = cursor || 1
            // If cursor exists → use that page
            // Else → default to page 1 (first request)



            const {
                docs: items,
                hasNextPage,
                nextPage,
            } = await payload.find({
                // This is the actual database query.

                collection: 'products',
                // Fetch from "products" collection in Payload CMS.



                where: {
                    approvedForSale: {
                        equals: 'approved',
                    },
                    // Always ensure only approved products are shown.

                    ...parsedQueryOpts,
                    // Apply dynamic filters (category, etc.)
                },



                sort,
                // Apply sorting (e.g., newest, price ascending, etc.)



                depth: 1,
                // Populate related fields (like images, relations).
                // depth:1 means include linked data one level deep.



                limit,
                // How many products per page.



                page,
                // Which page to fetch (used for infinite scrolling).
            })



            return {
               items: items as unknown as Product[],
                // Send fetched products back to frontend.

                nextPage: hasNextPage ? nextPage : null,
                // If more data exists → send nextPage number.
                // Else → send null (tells frontend to stop fetching).
            }
        }),
})



export type AppRouter = typeof appRouter
// Exports type definition of router.
// This is what makes tRPC fully type-safe between frontend and backend.