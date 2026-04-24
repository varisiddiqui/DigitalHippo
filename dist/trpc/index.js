"use strict";
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.appRouter = void 0;
const zod_1 = require("zod");
// Zod is used to validate incoming data (acts like a gatekeeper for API input).
const auth_router_1 = require("./auth-router");
// Separate router handling authentication-related APIs.
const trpc_1 = require("./trpc");
// router → used to create a group of APIs.
// publicProcedure → API that does NOT require authentication.
const query_validators_1 = require("../lib/validators/query-validators");
// This defines what filters frontend is allowed to send (category, sort, etc.).
const get_payload_1 = require("../get-payload");
const payment_router_1 = require("./payment-router");
// Function to connect to Payload CMS (your database layer).
exports.appRouter = (0, trpc_1.router)({
    auth: auth_router_1.authRouter,
    payment: payment_router_1.paymentRouter,
    // Mounting auth-related APIs under appRouter.auth
    //"Fetch products from the database, with filtering + pagination"
    /*  FLOW OF THIS API:
        1️⃣ Receive filters + pagination info from frontend
        2️⃣ Convert filters into Payload-compatible format
        3️⃣ Query the Payload database
        4️⃣ Return products + next page info
    */
    getInfiniteProducts: trpc_1.publicProcedure
        // Define a public API called "getInfiniteProducts"
        .input(zod_1.z.object({
        // Validating input before API runs
        limit: zod_1.z.number().min(1).max(100),
        // Number of products per request (must be between 1–100)
        cursor: zod_1.z.number().nullish(),
        // Page number for pagination (can be null for first request)
        query: query_validators_1.QueryValidator,
        // Filters must match QueryValidator schema
    }))
        .query(async ({ input }) => {
        // This function runs when frontend calls this API.
        const { query, cursor } = input;
        // Extract query filters + pagination cursor
        const { sort, limit } = query, queryOpts = __rest(query
        // From query:
        // sort → sorting preference
        // limit → how many items to fetch
        // queryOpts → remaining filters (like category, price, etc.)
        , ["sort", "limit"]);
        // From query:
        // sort → sorting preference
        // limit → how many items to fetch
        // queryOpts → remaining filters (like category, price, etc.)
        const payload = await (0, get_payload_1.getPayloadClient)();
        // Connect to Payload CMS (database).
        // Now we can run queries like payload.find().
        const parsedQueryOpts = {};
        // Payload expects filters in this format:
        // { field: { equals: value } }
        // So we prepare an object to convert incoming filters.
        Object.entries(queryOpts).forEach(([key, value]) => {
            // Loop through each filter sent from frontend
            parsedQueryOpts[key] = {
                equals: value,
            };
            // Example conversion:
            // Frontend sends: { category: "shoes" }
            // We convert to:  { category: { equals: "shoes" } }
        });
        const page = cursor || 1;
        // If cursor exists → use that page
        // Else → default to page 1 (first request)
        const { docs: items, hasNextPage, nextPage, } = await payload.find({
            // This is the actual database query.
            collection: 'products',
            // Fetch from "products" collection in Payload CMS.
            where: Object.assign({ approvedForSale: {
                    equals: 'approved',
                } }, parsedQueryOpts),
            sort,
            // Apply sorting (e.g., newest, price ascending, etc.)
            depth: 1,
            // Populate related fields (like images, relations).
            // depth:1 means include linked data one level deep.
            limit,
            // How many products per page.
            page,
            // Which page to fetch (used for infinite scrolling).
        });
        return {
            items: items,
            // Send fetched products back to frontend.
            nextPage: hasNextPage ? nextPage : null,
            // If more data exists → send nextPage number.
            // Else → send null (tells frontend to stop fetching).
        };
    }),
});
// Exports type definition of router.
// This is what makes tRPC fully type-safe between frontend and backend.
