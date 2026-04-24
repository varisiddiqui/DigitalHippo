"use strict";
// ─────────────────────────────────────────────
// IMPORTS
// ─────────────────────────────────────────────
Object.defineProperty(exports, "__esModule", { value: true });
exports.Products = void 0;
// Your categories list like ["UI/UX", "Icons", "Swipe Files" etc]
const config_1 = require("../../app/config");
// stripe → pre-configured Stripe instance to call Stripe's API
const stripe_1 = require("../../lib/stripe");
// ─────────────────────────────────────────────
// HOOK 1: addUser
// Automatically attaches the logged-in user to the product before saving
// ─────────────────────────────────────────────
const addUser = async ({ req, data }) => {
    // req  → the incoming HTTP request (has the logged-in user inside it)
    // data → the product form data being saved
    const user = req.user; // grab the currently logged-in user
    // return all the product data AS IS (...data)
    // but also inject user.id into it
    // so the product always knows who created it
    return Object.assign(Object.assign({}, data), { user: user.id });
};
// ─────────────────────────────────────────────
// THE MAIN COLLECTION
// ─────────────────────────────────────────────
exports.Products = {
    slug: 'products', // API endpoint → /api/products
    admin: {
        useAsTitle: 'name', // show product name as heading in Payload admin panel
    },
    access: {}, // empty = no restrictions yet (lock this down later)
    // ─────────────────────────────────────────────
    // HOOKS
    // Functions that run automatically at certain points
    // beforeChange → runs BEFORE data is saved to the database
    // ─────────────────────────────────────────────
    hooks: {
        beforeChange: [
            // HOOK 1 → addUser runs first, attaches user.id to product data
            addUser,
            // HOOK 2 → Stripe sync runs second
            async (args) => {
                // ── CASE 1: User is CREATING a new product ──
                if (args.operation === 'create') {
                    const data = args.data; // product form data
                    // Create the product in Stripe
                    // Stripe needs to know about it so it can handle payments
                    const createdProduct = await stripe_1.stripe.products.create({
                        name: data.name,
                        default_price_data: {
                            currency: 'USD',
                            // Stripe uses CENTS not dollars
                            // so $29.99 becomes 2999
                            unit_amount: Math.round(data.price * 100),
                        },
                    });
                    // Stripe responds with:
                    // createdProduct.id            → "prod_abc123"  (Stripe product ID)
                    // createdProduct.default_price → "price_xyz789" (Stripe price ID)
                    // Now attach those Stripe IDs to your product
                    // so you can reference them later during checkout
                    const updated = Object.assign(Object.assign({}, data), { stripeId: createdProduct.id, priceId: createdProduct.default_price });
                    return updated; // ← this gets saved to YOUR database
                }
                // ── CASE 2: User is UPDATING an existing product ──
                else if (args.operation === 'update') {
                    const data = args.data; // updated product data
                    // Find the product in Stripe using its saved stripeId
                    // and update its name/price
                    const updatedProduct = await stripe_1.stripe.products.update(data.stripeId, // ! = "trust me this exists" (non-null assertion)
                    {
                        name: data.name,
                        default_price: data.priceId,
                    });
                    // Save the refreshed Stripe IDs back into your database
                    const updated = Object.assign(Object.assign({}, data), { stripeId: updatedProduct.id, priceId: updatedProduct.default_price });
                    return updated; // ← this gets saved to YOUR database
                }
            },
        ]
    },
    // ─────────────────────────────────────────────
    // FIELDS
    // These are the columns/properties of your Product
    // ─────────────────────────────────────────────
    fields: [
        {
            name: 'user',
            type: 'relationship', // linked to another collection (not a plain value)
            relationTo: 'users', // points to the "users" collection
            required: true,
            hasMany: false, // one product → one user (not multiple)
            admin: {
                condition: () => false, // HIDE in admin UI
                // no need to show it, addUser hook sets it automatically
            },
        },
        {
            name: 'name',
            label: 'Name',
            type: 'text',
            required: true,
        },
        {
            name: 'description',
            type: 'textarea', // multi-line text box
            label: 'Product details',
        },
        {
            name: 'price',
            label: 'Price in USD',
            min: 0, // minimum $0
            max: 1000, // maximum $1000
            type: 'number',
            required: true,
        },
        {
            name: 'category',
            label: 'Category',
            type: 'select', // dropdown menu
            // convert your PRODUCT_CATEGORIES array into dropdown options
            // each option needs a { label, value } shape
            options: config_1.PRODUCT_CATEGORIES.map(({ label, value }) => ({ label, value })),
            required: true,
        },
        {
            name: 'product_files',
            label: 'Product file(s)',
            type: 'relationship',
            required: true,
            relationTo: 'product_files', // points to "product_files" collection
            hasMany: false, // one product → one file
        },
        {
            name: 'approvedForSale',
            label: 'Product Status',
            type: 'select',
            defaultValue: 'pending', // every new product starts as "pending"
            access: {
                // ONLY admins can see or change this field
                // regular users/sellers cannot touch it
                create: ({ req }) => req.user.role === 'admin',
                read: ({ req }) => req.user.role === 'admin',
                update: ({ req }) => req.user.role === 'admin',
            },
            options: [
                { label: 'Pending verification', value: 'pending' },
                { label: 'Approved', value: 'approved' },
                { label: 'Denied', value: 'denied' },
            ],
        },
        {
            name: 'priceId',
            // Stripe's Price ID stored here
            // used later when creating a checkout session
            access: {
                create: () => false, // nobody can manually set this
                read: () => false, // nobody can read this via API
                update: () => false, // nobody can manually update this
                // only the Stripe hook above sets this automatically
            },
            type: 'text',
            admin: {
                hidden: true, // also hidden in the admin UI
            },
        },
        {
            name: 'stripeId',
            // Stripe's Product ID stored here
            // used when we need to UPDATE the product in Stripe later
            access: {
                create: () => false, // same as priceId — hook only
                read: () => false,
                update: () => false,
            },
            type: 'text',
            admin: {
                hidden: true,
            },
        },
        {
            name: 'images',
            type: 'array', // array = list of repeating items
            label: 'Product images',
            minRows: 1, // must upload at least 1 image
            maxRows: 4, // can upload maximum 4 images
            required: true,
            labels: {
                singular: 'Image',
                plural: 'Images',
            },
            fields: [
                // each image item in the array has this one field
                {
                    name: 'image',
                    type: 'upload', // file upload input
                    relationTo: 'media', // stored in the "media" collection
                    required: true,
                },
            ],
        },
    ]
};
