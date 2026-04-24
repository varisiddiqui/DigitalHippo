In your case:

({ className, children }: { className?: string; children: ReactNode })


This means:

The function receives an object

That object must match this type

------------

Children:
children is the content written between a component’s opening and closing tags.
React automatically passes it to the component as a prop.

Passing children to a component:
When you wrap content inside a component, that content is sent as the children prop.
The component can render it using {children}.

---------------

logo: (props: LucideProps) => ()

logo: function(props: LucideProps) {
  return ( ...JSX here... );
}

“logo is a function that renders an icon component and accepts standard Lucide icon props.”

-----------------

const NavItem = (props: NavItemProps) => {
  const { isAnyOpen, category, handleOpen, isOpen } = props
}

-----------------

useRef stores the DOM element so our custom hook can detect whether a click happened inside or outside that element, without triggering re-renders.

useRef tracks the element itself, not the data inside it — and React ignores its changes.

-----------------

## useRef Usage — Explanation

### Correct Flow

#### 1️⃣ Create a ref with a type and initial value `null`

```ts
const navRef = useRef<HTMLDivElement | null>(null);
```

* We tell TypeScript: this ref will hold a `HTMLDivElement`.
* Initially it's `null` because the DOM is not created yet.

---

#### 2️⃣ React assigns the actual div to it after render

```tsx
<div ref={navRef}>
```

After the component mounts:

```ts
navRef.current = <div>...</div>
```

Now `navRef.current` contains the real DOM node.

---

#### 3️⃣ No re-render happens

`useRef` is used because we **don’t want rendering when this value changes**.
We just want to store and access the DOM element — nothing related to UI state.

---

#### 4️⃣ Pass that DOM reference to the custom hook

```ts
useOnClickOutside(navRef, () => setActiveIndex(null));
```

Now the hook can do logic like:

* Listen to document clicks
* Check:

```ts
navRef.current.contains(event.target)
```

* If click is outside → close menu.

---

### Important Point

We are **not using `useRef` because it's a div.**

We use it because:

> We need a persistent reference to a DOM element without causing re-renders.

It works the same for `div`, `input`, `span`, or any DOM element.

---

### One-line Summary

`useRef` stores the DOM element so our custom hook can detect whether a click happened inside or outside that element, without triggering re-renders.


------------------------

We attach a global keydown listener to the DOM so pressing Escape anywhere on the page closes the active menu, which would not be reliably possible using div.addEventListener.


## Closing Menu on `Escape` Key (Using DOM in React)

```ts
useEffect(() => {
  const handler = (e: KeyboardEvent) => {
    if (e.key === 'Escape') setActiveIndex(null)
  }

  document.addEventListener('keydown', (e) => handler(e))

  return () => {
    document.removeEventListener('keydown', handler)
  }
}, [])
```

### Why This Works

* `document` = root of the **DOM** (entire webpage).
* We listen for `keydown` on the whole page.
* When user presses **Escape**, we close the menu.

### Why Not `div.addEventListener`?

```ts
div.addEventListener('keydown', handler)
```

This only works if that `div` is focused.
If the user clicks somewhere else → Escape won’t work.

### Why Use `document.addEventListener`?

It listens **globally**, so Escape works:

* Anywhere on the page
* Inside inputs
* Outside the component

### Cleanup

We remove the listener on unmount to avoid memory leaks.

---

**Summary:**
Use `document.addEventListener` for global keyboard actions like closing modals or menus with the Escape key.
****

An event is an object created by the browser when something happens, and it is automatically passed to your handler function by addEventListener.

----------------------------------------


## Why Cleanup is Needed in `useEffect`

```ts
useEffect(() => {
  const handler = (e: KeyboardEvent) => {
    if (e.key === 'Escape') setActiveIndex(null)
  }

  document.addEventListener('keydown', handler)

  return () => {
    document.removeEventListener('keydown', handler)
  }
}, [])
```

### Why React Does NOT Remove It Automatically

React only manages things created through **JSX (its virtual DOM)**.
Here we are directly touching the **real DOM** using:

```ts
document.addEventListener(...)
```

Since React didn’t create this listener, it doesn’t know it exists → so it cannot remove it.

---

### What Happens Without Cleanup

Every time the component mounts, a new listener is added:

```
Mount → Listener added (1)
Remount → Listener added (2)
Remount → Listener added (3)
```

Now one key press runs multiple handlers → memory leak.

---

### What Cleanup Does

```ts
return () => document.removeEventListener('keydown', handler)
```

It removes the listener when the component unmounts, preventing duplicates.

---

### One-Line Summary

Because the event listener is attached manually to the DOM (outside React), we must clean it up ourselves to avoid multiple listeners and memory leaks.

The first line runs when the component mounts; the returned cleanup runs later when the component unmounts — not at the same time.


## Mounting, Unmounting & `document` (Short Explanation)

* **Mounting** = When the component appears on the screen.
  At this time we run:

  ```ts
  document.addEventListener('keydown', handler)
  ```

  → We attach our event listener to the page.

* **Unmounting** = When the component disappears (due to navigation, state change, or conditional rendering).
  At this time React runs cleanup:

  ```ts
  document.removeEventListener('keydown', handler)
  ```

  → We remove the listener that belonged to that component.

---

### What is `document`?

`document` is the browser’s global DOM object that represents the **entire webpage**.
It never gets destroyed, but we temporarily attach and remove our listeners to it as components mount/unmount.

---

**In short:**
Component mounts → listener added to `document`.
Component unmounts → listener removed from `document`.



--------------------------------

### `formatPrice` Utility

Formats a number or numeric string into a localized currency string using `Intl.NumberFormat`.

---

#### **Function**

```ts
formatPrice(
  price: number | string,
  options?: {
    currency?: 'USD' | 'EUR' | 'GBP' | 'BDT'
    notation?: Intl.NumberFormatOptions['notation']
  }
): string
```

---

#### **Parameters**

* **price** → Amount to format (`number` or numeric `string`).
* **options** *(optional)*:

  * `currency` → Currency code (default: `'USD'`).
  * `notation` → Format style like `'standard'` or `'compact'` (default: `'compact'`).

---

#### **Behavior**

* Converts string prices to numbers.
* Uses `Intl.NumberFormat` for localization.
* Limits decimals to **2 digits**.
* Supports compact display (e.g., `1000 → $1K`).

---

#### **Use Case**

Ideal for dashboards, e-commerce apps, or anywhere currency values need clean, consistent formatting.

---------------------------------


## 📦 Understanding CMS & Payload (From Scratch)

### 🧠 Problem We Face While Building Apps

Suppose you are building an e-commerce app and need to show products:

* Name
* Price
* Image
* Description

---

## ❌ Without a CMS (Hardcoded Way)

You write data directly in code:

```ts
const products = [
  { name: "iPhone 15", price: 999, image: "/iphone.jpg" }
]
```

### 🚨 Problem

If the client wants to change the price:

1. Edit code
2. Rebuild app
3. Deploy again

This is slow and not scalable.

---

## ✅ What We Actually Need

We want a system where non-developers can manage data like this:

```
Admin Panel
 ├── Add Product
 ├── Edit Product
 ├── Upload Image
 └── Delete Product
```

No coding. No redeployment.

---

# 📚 What is a CMS?

**CMS (Content Management System)**
= A tool that lets you manage application data through a dashboard instead of code.

It provides:

* Admin UI
* Database storage
* APIs to fetch data
* Media upload support
* Authentication & permissions

---

## 🌍 Real-World Example

When using **WordPress**, you don’t code blogs:

```
New Post → Write → Publish
```

WordPress stores it and shows it on the website.

That’s CMS behavior.

---

# 🚀 What is Payload?

**Payload is a CMS built for developers using Node.js / Next.js.**

Instead of installing something like WordPress externally,
you define your CMS structure **inside your project using code**.

---

## 🏗 Step 1 — Define a Collection (Like a Table)

You describe your data model:

```ts
export const Products = {
  slug: "products",
  fields: [
    { name: "name", type: "text" },
    { name: "price", type: "number" },
    { name: "image", type: "upload" },
  ]
}
```

You are telling Payload:

> “My app has a Products collection with these fields.”

---

## ⚙️ Step 2 — Payload Automatically Creates

Without writing backend logic, Payload gives you:

✔ Database table
✔ Admin dashboard
✔ REST/GraphQL APIs
✔ File upload system
✔ Validation
✔ Auth system

---

## 🖥 Step 3 — Use the Admin Panel

Open:

```
http://localhost:3000/admin
```

You can now:

* Add products
* Edit prices
* Upload images

No code changes needed.

---

## 🔌 Step 4 — Use Data in Your App

Your Next.js app connects to Payload like this:

```ts
const payload = await getPayloadClient()
```

This means:

> “Connect me to my CMS.”

---

## 📥 Fetch Data From CMS

```ts
const products = await payload.find({
  collection: "products",
})
```

Now your UI shows dynamic CMS-managed data.

---

# 🔄 Comparison With Supabase

| Supabase                   | Payload                            |
| -------------------------- | ---------------------------------- |
| Database + API             | Database + API + Admin CMS         |
| You design tables manually | You define collections in code     |
| No built-in content UI     | Full admin dashboard               |
| External service           | Runs inside your app (self-hosted) |

---

# 🧩 Why Use Payload?

Payload combines:

* Backend
* Database layer
* Admin dashboard
* Content structure
* Media management

All inside your project.

---

# 🏪 Analogy (Easy to Remember)

Building a restaurant app:

| Without CMS             | With CMS                        |
| ----------------------- | ------------------------------- |
| Menu hardcoded          | Manager edits menu in dashboard |
| Price change = redeploy | Instant update                  |
| Developer controls data | Admin controls data             |

**Payload = Restaurant Management System for your app.**

---

# ✅ Final Definition

**CMS:** A system to manage application content visually instead of editing code.
**Payload:** A developer-first, self-hosted CMS that lives inside your Next.js app.




---------------------------------------------



## 🧩 Why Do We Need a CMS in E-commerce?

Imagine your store owner (not a developer) wants to:

* Add a new product
* Change price
* Upload product image
* Mark item **Out of Stock**
* Edit description

❌ **Without a CMS** → They must ask a developer to change code every time.
This is not practical for real businesses.

---

## ✅ What a CMS Solves

**CMS (Content Management System)** = A dashboard where non-developers manage application data visually.

Instead of editing code:

```
Owner logs into Admin Panel → edits product → clicks Save
```

The website updates automatically.

---

## 🚀 What Payload CMS Is

**Payload = A CMS that runs inside your own Node.js / Next.js application.**

It provides:

* Admin dashboard (`/admin`)
* Database models (called **collections**)
* Image/file upload system
* Auto-generated APIs
* Authentication system
* Role-based permissions

Unlike Shopify or Supabase, Payload runs on **your server** → this is why it's called a **self-hosted CMS**.

---

## 🛒 Example: Managing Products Using Payload

### Step 1 — Define a Collection (Like a Database Table)

You describe your data structure in code:

```ts
export const Products = {
  slug: "products",
  fields: [
    { name: "title", type: "text" },
    { name: "price", type: "number" },
    { name: "image", type: "upload", relationTo: "media" },
    { name: "description", type: "textarea" },
  ],
}
```

You are telling Payload:

> “My app has Products with these fields.”

---

### Step 2 — Payload Generates the Backend Automatically

You **do not build**:

* Database tables
* CRUD APIs
* File upload logic
* Admin UI

Payload creates all of this for you.

---

### Step 3 — Store Owner Uses the Admin Panel

Visit:

```
http://localhost:3000/admin
```

The store owner can:

```
Products → Create New Product
```

Fill the form:

* Title: iPhone 15
* Price: 999
* Upload Image

Click **Save** — no coding required.

---

### Step 4 — Data Is Stored in Your Database

Payload saves everything into your connected database (MongoDB/Postgres).

---

### Step 5 — Your Next.js Frontend Fetches the Data

Your application reads products using Payload’s API:

```ts
const products = await payload.find({
  collection: "products",
})
```

Products now appear dynamically on the website.

---

## 🔁 How Payload Differs From Supabase

| Supabase                           | Payload                    |
| ---------------------------------- | -------------------------- |
| Provides DB + Auth APIs            | Provides a full CMS system |
| You build admin UI manually        | Admin panel included       |
| External hosted service            | Runs inside your app       |
| Infrastructure managed by Supabase | You control everything     |

---

## 🧠 Think of Payload Like This

**Payload = Your own Shopify Admin, but inside your project.**

| Shopify Admin           | Payload CMS         |
| ----------------------- | ------------------- |
| Add product             | Add product         |
| Upload images           | Upload images       |
| Edit price              | Edit price          |
| Runs on Shopify servers | Runs on YOUR server |

---

## ⚙️ Why Payload Needs a Node / Express Server

Because Payload itself is:

* A backend application
* Serves the admin dashboard
* Handles authentication
* Processes uploads
* Exposes APIs

So it must run continuously like a normal server app.

---

## 🏗 Architecture With Payload

```
Browser (Customer)
        ↓
Next.js Frontend
        ↓
Payload CMS (same server)
        ↓
Database
```

Everything is owned and controlled by you.

---

## ✅ When Should You Use Payload?

Use Payload when:

* You need an admin dashboard
* Content changes frequently
* Non-developers manage data
* You want full ownership (self-hosted)
* Building e-commerce, SaaS, blogs, marketplaces

---

## ❌ When Payload Is Not Needed

Avoid a CMS if:

* Data is static
* No admin editing required
* You only need a simple database (Supabase/Prisma is enough)

---

## 🔑 Final Understanding

**Payload CMS is a system you embed into your application so people can manage products and content visually — while you still host and control the entire backend.**




----------------------------------





## 📦 Why We Cache the Payload Client in Next.js

### The Core Problem

In **Next.js (especially in development mode)**, files can be executed multiple times due to:

* Hot Module Reloading (HMR)
* Per-request execution model
* Route-level server execution

If Payload is initialized every time the file runs, it will:

* Create multiple database connections ❌
* Try to boot CMS repeatedly ❌
* Throw errors like **“Payload already initialized”** ❌

---

### How Express Differs

In a traditional **Express server**:

```text
Server starts once → Payload initializes once → Reused forever
```

There is a single long-running process, so no duplication happens.

---

### What Happens in Next.js Without Caching

```text
Request 1 → initializes Payload
Request 2 → initializes again
Hot reload → initializes again
```

This leads to connection leaks and crashes.

---

### The Solution: Global Caching

We store the initialized Payload instance on Node’s `global` object:

```ts
let cached = (global as any).payload

if (!cached) {
  cached = (global as any).payload = {
    client: null,
    promise: null,
  }
}
```

This ensures:

* Payload initializes **only once**
* All future executions reuse the same instance

---

### How the Flow Works Now

```text
First Call → Initialize Payload → Save to global cache
Next Calls → Reuse Cached Client → No Re-initialization
```

---

### Why We Also Cache the Promise

Caching the `promise` prevents race conditions:


Two requests arrive simultaneously
→ Both wait for same initialization
→ Payload starts only once


--------------------

### Benefits

* Prevents multiple CMS bootstraps
* Avoids database connection leaks
* Makes Next.js behave like a single long-running server
* Safe for hot-reload development environment

--------------------

### Concept in One Line

**Initialize Payload once, store it globally, and reuse it everywhere to prevent re-initialization in Next.js.**



--------------------


getPayloadClient()
   ↓
No cached client
   ↓
payload.init(config) runs
   ↓
Connect DB + load schema
   ↓
Client stored globally
   ↓
Return instance



Call getPayloadClient()
        ↓
Check global cache
        ↓
Already initialized?
   YES → return existing client
   NO  → initialize Payload
              ↓
        Save to global cache
              ↓
        Return client



-----------------------------------------------



Each file's role:

server.ts — the entry point, starts everything
get-payload.ts — initializes Payload and caches it so it doesn't restart on every request
payload.config.ts — configures Payload (database, collections, admin URL)
next-utils.ts — prepares Next.js so Express can hand requests to it
nodemon.json — watches files and restarts server on changes


----------------------------


## 🔄 Execution Flow (How Everything Runs Together)

1. `nodemon` starts `server.ts`.
2. `server.ts` calls `getPayloadClient()` from `get-payload.ts`.
3. Payload initializes using settings from `payload.config.ts`.
4. Express server is created.
5. `next-utils.ts` prepares Next.js request handler.
6. Express routes:

   * `/api` → handled by Payload / backend logic
   * All other routes → forwarded to Next.js frontend.
7. Server begins listening → App is live.

--------------------

# Simple analogy:
Think of a shopping mall:

Mall owner (admin) → access everywhere
Shop owner (seller) → access only their shop
Customer (buyer) → access only shopping area

So yes, multiple different users with different permissions can exist in Payload ✅


-------------------------------------------

# ZOD + USEFORM

react-hook-form manages form.
Zod validates data.

zodResolver connects them.

## User types → react-hook-form collects data → Zod validates → errors returned → form blocks invalid submit

# Entire Flow of the Zod+useform

User Opens Form
      ↓
Inputs Render (email, password)
      ↓
register('email') & register('password')
      ↓
react-hook-form starts tracking fields internally
(NO useState used)
      ↓
User Types Data
      ↓
react-hook-form stores values in its internal state
      ↓
User Clicks "Submit"
      ↓
handleSubmit() intercepts the submit event
(prevents default page reload)
      ↓
Form Data Collected by react-hook-form
      ↓
Data Passed To zodResolver(AuthCredentialsValidator)
      ↓
zodResolver sends data to Zod Schema
      ↓
Zod Runs Validation Rules
   ├── Is email valid format?
   ├── Is password ≥ 8 chars?
   └── Does data match schema shape?
      ↓
─────────────── DECISION ───────────────

❌ If Validation FAILS:
      ↓
Zod returns error object
      ↓
zodResolver maps errors → react-hook-form
      ↓
errors.email / errors.password populated
      ↓
Component re-renders with error state
      ↓
onSubmit NOT called (blocked)

✅ If Validation PASSES:
      ↓
Zod returns parsed/clean data
      ↓
react-hook-form receives safe data
      ↓
handleSubmit calls onSubmit(data)
      ↓
You send data to server/API
      ↓
Server receives already-validated data

------------------------
# Rule

Server Component CAN import Client Component ✅
Client Component CANNOT import Server Component ❌


------------------------


# tRPC Basic Setup — How It Works

This document explains how the core pieces of a simple **tRPC backend** fit together and how the frontend communicates with it.

---

## 1. Importing From Your tRPC Core

```ts
import { router, publicProcedure } from "./trpc"
```

These are utilities you defined in your `trpc.ts` setup file:

* **router** → Used to create your API container.
* **publicProcedure** → Used to define individual endpoints (routes).

Think of this file as your "tRPC configuration layer" where context, middleware, and permissions are defined.

---

## 2. Creating the Main API Router

```ts
export const appRouter = router({
  ...
})
```

`appRouter` represents your **entire backend API**.

Everything your frontend can call must live inside this object.

You export it because:

* Next.js needs it to expose the API handler
* The frontend needs it for type inference

This is equivalent to an entire REST API folder — but compressed into one strongly‑typed object.

---

## 3. Defining a Route

```ts
anyApiRoute: publicProcedure.query(() => {
  return 'hello'
})
```

Let’s break this into its responsibilities.

### Route Name

```ts
anyApiRoute
```

This is the **identifier of the endpoint**.

Frontend will call it like:

```ts
trpc.anyApiRoute.query()
```

---

### Procedure Type (Access Control)

```ts
publicProcedure
```

Defines **who can access the route**.

| Procedure Type   | Meaning                 |
| ---------------- | ----------------------- |
| publicProcedure  | Anyone can call it      |
| privateProcedure | Requires authentication |
| adminProcedure   | Restricted to roles     |

This replaces writing auth checks manually inside each route.

---

### Operation Type

```ts
.query(...)
```

Defines **what kind of action this is**.

| Method      | Equivalent REST | Use Case             |
| ----------- | --------------- | -------------------- |
| .query()    | GET             | Fetch/read data      |
| .mutation() | POST/PUT/DELETE | Create/update/delete |

Example mutation:

```ts
createUser: publicProcedure.mutation(() => {
  // write to DB
})
```

---

### Return Value

```ts
return 'hello'
```

Whatever you return here is:

✅ Sent to the frontend
✅ Automatically type‑inferred by TypeScript
✅ Available without writing DTOs or schemas

---

## 4. The Big Advantage — End‑to‑End Types

Because tRPC connects backend and frontend directly:

```ts
const data = await trpc.anyApiRoute.query()
```

TypeScript already knows:

```ts
data: string
```

No:

* API contracts
* Swagger
* Manual typing
* Axios response typing

The type is inferred from your backend return.

---

## 5. Mental Model (How Everything Connects)

```
Frontend Call
   ↓
trpc.anyApiRoute.query()
   ↓
appRouter
   ↓
publicProcedure (access control)
   ↓
.query() (operation type)
   ↓
Resolver Function Executes
   ↓
Return Value
   ↓
Typed Response Sent Back To Frontend
```

---

## 6. Comparing to REST (Why tRPC Feels Different)

| Traditional REST       | tRPC                    |
| ---------------------- | ----------------------- |
| Create endpoint file   | Add property to router  |
| Define route path      | Use object key          |
| Write controller       | Write resolver function |
| Manually type response | Auto inferred           |
| Maintain API docs      | Types ARE the docs      |

---

## 7. Summary

* `router()` → Builds your API container
* `publicProcedure` → Defines access level
* `.query()` / `.mutation()` → Defines operation type
* Return value → Automatically typed to frontend
* `appRouter` → Your entire backend in one place

---

## 8. One‑Line Understanding

**tRPC lets you call backend functions from the frontend as if they were local — with full type safety.**




------------------------------------------------------------






# tRPC + Express Integration

This document explains how **tRPC is connected to Express** and how requests flow from the frontend to your backend procedures.

---

## 📌 Middleware Setup

```ts
app.use('/api/trpc', trpcExpress.createExpressMiddleware({
  router: appRouter,
  createContext,
}))
```

This line mounts tRPC onto your Express server.

---

## 🔄 Request Flow (Step-by-Step)

### 1️⃣ Frontend Makes a Call

Your React / Next.js app calls a tRPC procedure:

```
/api/trpc/user.get
```

---

### 2️⃣ Express Receives the Request

Express is listening on `/api/trpc`, so it captures the request and forwards it to the tRPC middleware.

---

### 3️⃣ tRPC Middleware Takes Control

`createExpressMiddleware` converts the HTTP request into a format that tRPC understands.

It now handles:

* Routing
* Input parsing
* Calling the correct procedure

---

### 4️⃣ tRPC Looks Inside `appRouter`

`tRPC` searches your `appRouter` to find the requested procedure.

Example:

```ts
export const appRouter = router({
  user: router({
    get: publicProcedure.query(() => {...})
  })
})
```

---

### 5️⃣ Context is Created

Before running the procedure, `createContext` runs.

This is where you attach:

* Database connection
* Logged-in user
* Cookies / headers
* Any per-request data

---

### 6️⃣ Procedure Executes

The matched function runs with:

* Validated input
* Context

Business logic happens here.

---

### 7️⃣ Response is Sent Back

The result is returned:

```
tRPC → Express → HTTP Response → Frontend
```

---

## 🧠 Architecture Overview

```
Frontend (React / Next.js)
        ↓
/api/trpc HTTP Call
        ↓
Express Server
        ↓
tRPC Middleware
        ↓
appRouter (Your API)
        ↓
Procedure Runs
        ↓
Response Returned
```

---

## ✅ Why Use This Setup?

* End-to-end type safety
* No manual REST routes
* No controllers needed
* Shared types between frontend & backend
* Cleaner architecture

---

## 🏠 Hosting Note

Because this Express server is created and run by you, this layer is **self-hosted**.

Even if you use services like MongoDB Atlas, your API server remains fully under your control.

---

## 🚀 Summary

`tRPC is mounted as middleware in Express, allowing frontend calls to directly execute strongly-typed backend procedures defined in `appRouter`, with `createContext` providing request-specific dat


Express receives → passes to tRPC middleware →
tRPC finds procedure in appRouter → runs it → returns response.





----------------------------------------------------------






# Project Structure Overview

This document explains the purpose of the key folders and files in this Next.js + tRPC setup.

---

## 📁 `app/api/trpc/[trpc]/route.ts`

This file is the **tRPC HTTP handler** for the Next.js App Router.

### Responsibilities

* Creates a catch-all API route at:

  ```
  /api/trpc/*
  ```
* Connects your **tRPC backend router (`appRouter`)** to HTTP.
* Allows the frontend to call backend procedures without REST endpoints.
* Uses `fetchRequestHandler` from `@trpc/server/adapters/fetch`.

### In Simple Terms

This is the bridge between:

```
Frontend tRPC Call → Next.js Route → appRouter → Procedure Execution
```

---

## 📁 `app/(auth)/sign-up/page.tsx`

This is the **Sign-Up page UI**.

### About `(auth)`

* `(auth)` is a **Route Group** in Next.js.
* It helps organize files but **does NOT appear in the URL**.

So this file is served at:

```
/sign-up
```

(not `/auth/sign-up`)

### Responsibilities

* Renders the sign-up form UI.
* Collects user input (email, password, etc.).
* Submits data to authentication logic (tRPC mutation or auth provider).

---

## 📁 `components/Providers.tsx`

This is a **Client-Side Provider Wrapper** that enables global app functionality.

### It Wraps the App With:

#### 1️⃣ `TRPCProvider`

* Creates the connection between frontend and backend.
* Sends requests to `/api/trpc`.

#### 2️⃣ `QueryClientProvider` (React Query)

* Handles:

  * Caching
  * Refetching
  * Loading states
  * Deduplication of requests

#### 3️⃣ Shared Context

All components inside the app can now use:

```
trpc.user.get.useQuery()
trpc.auth.signUp.useMutation()
```

### Why This Is Needed

Without `Providers.tsx`:

* tRPC hooks won’t work.
* No caching.
* No backend communication.

---

## 🔄 How Everything Works Together

```
User visits /sign-up
        ↓
Sign-up page calls a tRPC mutation
        ↓
tRPC Client (from Providers.tsx)
        ↓
/api/trpc HTTP request
        ↓
route.ts handles the request
        ↓
appRouter finds the correct procedure
        ↓
Backend logic runs (DB / Auth / etc.)
        ↓
Response returned and cached by React Query
```

---

## 🏗️ Architecture Summary

| Layer                    | Responsibility                         |
| ------------------------ | -------------------------------------- |
| Frontend (Next.js Pages) | UI & User Interaction                  |
| Providers.tsx            | Connects frontend to tRPC + caching    |
| route.ts                 | HTTP bridge to backend                 |
| appRouter (tRPC)         | Defines API procedures                 |
| Database / Services      | Data persistence (e.g., MongoDB Atlas) |

---

## ✅ Key Idea

This setup removes traditional REST APIs and replaces them with:

**Type-safe function calls from frontend → backend using tRPC.**

---

## 🚀 Result

You get:

* End-to-end type safety
* No manual API routes
* Built-in caching
* Cleaner architecture
* Full control over your backend (self-hosted app layer)




--------------------------------------------------------------



# Payload CMS — User Roles Guide

## First Time Setup

> ⚠️ This is a **one-time** process. Do it carefully!

- When there are no users in the database, Payload shows a **first-time setup screen**
- Create the first user and **always select `Admin`** — this is you (the developer)
- If you accidentally select `User` → you're stuck with no admin
  - Fix: delete the user from the database and start over from the setup screen

---

## After First Setup

- Every new user who signs up automatically gets `role: user` via `defaultValue`
- Users **cannot** pick or change their own role — locked by `access` controls
- Only you **(Admin)** can change someone's role from the admin panel

---



## How It Works — Flow Diagram

```
First Time:
No users in DB → Setup Screen → You select Admin → You're the Admin ✅

Every signup after:
User signs up → role: "user" assigned automatically → No choice given ✅

Promoting a user:
You (Admin) → Admin Panel → Find user → Change role to Admin ✅
```

---

## Admin Panel (`/admin`)

- Only **you (Admin)** can access it
- Regular users cannot log in here
- You can view and edit all users and their roles from here

---

## Simple Rule to Remember

> **First user = Admin (you). Everyone else = User by default. Only you can promote anyone.**





-------------------------------------------




You (or your system) initiate
→ Backend calls sendMail()
→ Nodemailer connects to Resend SMTP
→ Resend handles the delivery
→ Email reaches the user’s inbox


-------------------------------------
# Email flow:-

The flow is:

User signs up → _verified: false in DB
Email sent with a link like yoursite.com/verify-email?token=abc123
User clicks link → your page reads the token from URL
You call Payload's verify endpoint with that token
Payload sets _verified: true in DB
User is now fully verified ✅




--------------------------




# Sign In — How It Works

## The Big Picture

Authentication in this app is split into two stories:

- **New user** → Register → Verify Email → Login
- **Returning user** → Login directly

This README covers the **Login (Sign In)** part.

---

## Why Do We Need Sign In?

The `authRouter` already handles registering a new user and verifying their email. But after that, the user has no way to actually get into the app. Sign in is what gives them access.

```
Register → Verify Email → Sign In ✅ → Access protected routes
```

---

## How Sign In Works

### 1. User submits email and password

The frontend calls the `signIn` procedure with the user's credentials.

### 2. Payload checks the database

Payload CMS has a built-in `login` method that:
- Finds the user by email
- Compares the password against the stored hashed password
- Returns a user object + JWT token if correct
- Throws an error if wrong

```typescript
await payload.login({
    collection: 'users',
    data: { email, password }
})
```

### 3. Payload returns a token

On success, Payload returns:

```typescript
{
    user: { id: '123', email: 'john@gmail.com', role: 'user' },
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    exp: 1234567890
}
```

### 4. Token is stored in a cookie

The token is saved as an HTTP-only cookie in the browser. This cookie is automatically sent with every future request.

---

## What is the Token?

The token is a **JWT (JSON Web Token)**. It is self-contained — the user's info is baked right inside it:

```
{ id: '123', email: 'john@gmail.com', role: 'user', exp: ... }
```

This means the server can decode the token to get the user **without hitting the database every time**. This is what makes JWT fast and efficient.

---

## Why Not Ask the Database Every Request?

Without a token:
```
every request → send email/password → check database ❌ (slow, insecure)
```

With a token:
```
login once → get token → store in cookie
every future request → decode token → get user ✅ (no database call)
```

---

## How Long Does the Token Last?

The cookie/token stays valid until **whichever comes first**:

| Scenario                         | Result                                            |
| -------------------------------- | ------------------------------------------------- |
| User logs out                    | Cookie is cleared immediately                     |
| Token expires (default: 2 hours) | Cookie becomes invalid automatically              |
| Admin deletes the user           | Token decodes but Payload finds no user → blocked |

---

## What Happens on Logout?

Payload's built-in `logout` method clears the cookie automatically:

```typescript
await payload.logout()
// cookie is gone, user is logged out ✅
```

No manual database cleanup needed — Payload manages the token lifecycle through cookies.

---

## What Happens if a User is Deleted?

Even if a deleted user still has a valid token in their cookie:

```
request comes in
→ token is decoded → id is extracted
→ Payload checks database → user not found ❌
→ request is blocked
```

So deletion is automatically handled because the token becomes useless without a matching user in the database.

---

## The Role of Context (ctx)

After sign in, the token is decoded on each request and the user is placed into `ctx` (context):

```typescript
const createContext = async ({ req }) => {
    const user = await getUserFromCookie(req)
    return { user }
}
```

`ctx` is just a **bag of data** passed to every procedure. Think of it like:

- `ctx` = your ID card (holds your info)
- middleware = the bouncer (checks your ID and decides to let you in)

---

## Public vs Private Procedures

| Procedure          | Auth Required | Example                         |
| ------------------ | ------------- | ------------------------------- |
| `publicProcedure`  | No            | register, verify email, sign in |
| `privateProcedure` | Yes           | get orders, update profile      |

`privateProcedure` has middleware (`.use()`) that checks `ctx.user` before allowing access:

```typescript
const privateProcedure = t.procedure.use(({ ctx, next }) => {
    if (!ctx.user) {
        throw new TRPCError({ code: 'UNAUTHORIZED' })
    }
    return next({ ctx })
})
```

Sign in itself is a `publicProcedure` because the user is not logged in yet when they call it.

---

## Summary

```
User enters email + password
→ Payload checks database
→ Match found → JWT token issued
→ Token stored in cookie
→ Every future request → token decoded → user identified
→ No database call needed on each request
→ Logout or expiry → cookie cleared → user must sign in again
```



----------------------------------------------------






# tRPC Flow Explained (Using Sign Up Example)

## Without tRPC (Old Way)

You would create:

```
/api/auth/signup/route.ts
```

Write the handler, then on the frontend you'd call:

```ts
fetch('/api/auth/signup', {
  method: 'POST',
  body: JSON.stringify(data)
})
```

**Problem:**
No type safety — if you change something on the backend, the frontend doesn't know until it breaks at runtime.

---

## With tRPC — The Complete Flow

Let's trace what happens when a real user fills the sign up form and clicks submit.

---

## Step 1 — User fills the form

The user types their email and password in:

```
sign-up/page.tsx
```

and clicks submit.

---

## Step 2 — Frontend calls tRPC

In your component you have something like:

```ts
const signUp = trpc.auth.signUp.useMutation()

signUp.mutate({
  email: "john@gmail.com",
  password: "123456"
})
```

This call goes through your `client.ts` which knows the server URL is:

```
/api/trpc
```

---

## Step 3 — Request hits the gateway

The request lands at:

```
api/trpc/[trpc]/route.ts
```

at the URL:

```
/api/trpc/auth.signUp
```

This file receives it and passes the request to the `appRouter`.

---

## Step 4 — appRouter directs the traffic

Your `index.ts` (appRouter) looks like:

```ts
export const appRouter = router({
  auth: authRouter,  // hands it to auth router
})
```

It sees the request is for `auth.signUp` so it forwards it to `authRouter`.

---

## Step 5 — auth-router handles the logic

Your `auth-router.ts` has the actual business logic:

```ts
signUp: publicProcedure
  .input(z.object({ email: z.string(), password: z.string() }))
  .mutation(async ({ input }) => {
    // create user in database
    // send verification email
    // return success
  })
```

This is where the real work happens:

* Validation
* Database operations
* Email sending
* Business logic

---

## Step 6 — Response comes back

The result travels back through:

```
route.ts → client.ts → your component
```

And in your component you can now do:

```ts
signUp.onSuccess(() => {
  // redirect to verify-email page
})
```

---

## The Biggest Advantage — Type Safety

This is why people use tRPC.

If your backend returns:

```ts
return { userId: "123", email: "john@gmail.com" }
```

Your frontend **automatically knows** the response has `userId` and `email`.

If you rename `userId` to `id` on the backend, TypeScript immediately shows an error on the frontend.

No need to update any types manually.

---

## Summary in One Diagram

```
User clicks Submit
       ↓
sign-up/page.tsx  (trpc.auth.signUp.mutate)
       ↓
client.ts       (knows where the server is)
       ↓
api/trpc/[trpc]/route.ts  (the gateway)
       ↓
index.ts        (traffic director)
       ↓
auth-router.ts  (actual logic - DB, email etc)
       ↓
response flows back up to the user
```

---

## Conclusion

Every file plays a specific role in this chain:

* **Component** → triggers the request
* **client.ts** → connects frontend to backend
* **route.ts** → acts as the gateway
* **appRouter** → routes the request
* **authRouter** → runs the real logic

Nothing is extra — remove any one file and the whole thing breaks.

**tRPC = Typesafe API communication without writing traditional APIs.**



--------------------------------------------------







This code defines a helper function getServerSideUser that retrieves the currently authenticated user on the server side in a Next.js + PayloadCMS setup. Here's what's happening step by step:
1. Accepting Cookies
The function takes cookies from either a NextRequest object or ReadonlyRequestCookies — both are server-side cookie sources in Next.js.
2. Extracting the Auth Token
It reads the payload-token cookie, which PayloadCMS automatically sets when a user logs in. This is a JWT (JSON Web Token).
3. Calling PayloadCMS's Built-in /api/users/me Endpoint
Payload ships with this endpoint out of the box. When you hit it with a valid JWT in the Authorization header, it returns the currently logged-in user's data.
4. Passing the Token in the Header
The token is sent as Authorization: JWT <token> — this is Payload's specific auth format (not Bearer, but JWT).
5. Returning the User
The response is typed as { user: User | null } using the auto-generated User type from Payload, and returned.

In short: Given a request's cookies, this function asks PayloadCMS "who is logged in right now?" and returns that user — useful for protecting server-side routes or personalizing server-rendered pages.









---------------------------------------------------








## 📦 Products Collection — E-Commerce App

This collection manages all products submitted by sellers and controls how they are reviewed, stored, and made available to buyers.

---

## 🔹 Field Breakdown

### **user**

* Links the product to the user who created it.
* Hidden from the admin UI using `condition: () => false`.
* Prevents users from manually changing ownership.

---

### **name**

* Product title.
* Used as the display title in the admin panel.
* Configured with: `useAsTitle: 'name'`.

---

### **description**

* Optional textarea field.
* Contains additional product details.

---

### **price**

* Number field.
* Required.
* Minimum: **$0**
* Maximum: **$1000**

---

### **category**

* Dropdown select field.
* Values are pulled from your `PRODUCT_CATEGORIES` configuration.

---

### **product_files**

* Relationship field linked to the `product_files` collection.
* Stores the **actual digital file** that the buyer downloads after purchase.

---

### **approvedForSale**

* Admin-only field (create/read/update access restricted to admins).
* Controls whether a product can be sold.
* Has **three states**:

| Status     | Meaning                                  |
| ---------- | ---------------------------------------- |
| `pending`  | Default state — waiting for admin review |
| `approved` | Product is live and purchasable          |
| `denied`   | Product has been rejected                |

---

### **priceId** *(Hidden)*

* Automatically generated by **Stripe**.
* Not visible or editable by users.

---

### **stripeId** *(Hidden)*

* Automatically generated by **Stripe**.
* Used internally for payment integration.
* Completely hidden from users.

---

### **images**

* Array field allowing **1–4 product images**.
* Each image is uploaded to the `media` collection.

---

## 🔄 Overall Workflow

```
Seller creates product  →  Status = pending
Admin reviews product   →  Set to approved OR denied
Only approved products  →  Visible to buyers
```

---

## ✅ Summary

The Products collection ensures:

* Sellers can submit products.
* Admin has full control over what gets sold.
* Stripe integration is handled securely behind the scenes.
* Buyers only see approved, verified products.




---------------------------------







## 🖼️ Media Collection — Image Upload & Access Control

This collection manages all image uploads in the application, including:

* Automatic ownership assignment
* Public visibility for product images
* Strict edit/delete permissions
* Automatic image optimization
* Admin-only management visibility

---

## 🔐 Access Control Function

```ts
const isAdminOrHasAccessToImages = (): Access =>
  async ({ req }) => {
    if (!req.user) return false                          // not logged in → blocked
    if (req.user.role === 'admin') return true           // admin → full access
    return { user: { equals: req.user.id } }             // user → only their own images
  }
```

### Purpose

This reusable function ensures:

* Guests cannot modify images
* Admin can manage everything
* Users can only manage images they uploaded

---

## ⚙️ Hooks

### `beforeChange`

```ts
beforeChange: [
  ({ req, data }) => {
    return { ...data, user: req.user.id }
  }
]
```

### What It Does

Before saving any image:

* Automatically attaches the logged-in user's ID.
* Prevents manual tampering with ownership.
* Ensures every image is traceable to its uploader.

---

## 🔑 Access Rules

### **Read Access**

Logic:

* If **not logged in** → `true` (public can see product images).
* If user is **not on `/sell` page** → `true`.
* If user **is on `/sell` page** → Only admin or the image owner can see it.

### Why?

Buyers must be able to view product images publicly, but sellers should not access other users’ files while managing their own listings.

---

### **Update Access**

Only allowed if:

* Admin
* Image owner

---

### **Delete Access**

Only allowed if:

* Admin
* Image owner

---

## 🖥️ Admin Panel Visibility

```ts
admin: {
  hidden: ({ user }) => user.role !== 'admin'
}
```

### Result

* Regular users **cannot see the Media section at all**.
* Only Admin can manage the full media library.

This prevents confusion and restricts system-level access.

---

## 📁 Upload Configuration

### Allowed File Types

```ts
mimeTypes: ['image/*']
```

Only image files are accepted:

* ✅ JPG / PNG / WEBP / etc.
* ❌ No PDFs
* ❌ No videos
* ❌ No other file types

---

## 📦 Storage Settings

| Setting     | Value    | Meaning                                   |
| ----------- | -------- | ----------------------------------------- |
| `staticURL` | `/media` | Images served at `/media/filename.jpg`    |
| `staticDir` | `media`  | Files stored in `/media` folder on server |

---

## 🖼️ Automatic Image Resizing (`imageSizes`)

Payload automatically generates optimized versions of every uploaded image.

| Size Name   | Dimensions  | Used For       |
| ----------- | ----------- | -------------- |
| `thumbnail` | 400 × 300   | Small previews |
| `card`      | 768 × 1024  | Product cards  |
| `tablet`    | 1024 × auto | Tablet layouts |

### Result

Uploading **1 image** produces:

```
Original + Thumbnail + Card + Tablet = 4 files total
```

This improves performance and responsiveness across devices.

---

## 👤 The `user` Field

* Links every image to the uploader.
* Hidden from admin UI:

```ts
condition: () => false
```

* Automatically populated via `beforeChange`.
* Cannot be manually edited.

---

## 🔄 Full Workflow

```
User uploads image
        ↓
beforeChange hook attaches user ID
        ↓
Payload stores image in /media folder
        ↓
Creates 3 optimized sizes automatically
        ↓
Image becomes publicly viewable for buyers
        ↓
Only owner/admin can edit or delete it
        ↓
Media section visible only to admin in dashboard
```

---

## ✅ Summary

The Media collection ensures:

✔ Public product images remain visible to buyers
✔ Users cannot access or modify other users’ images
✔ Ownership is automatically enforced
✔ Images are optimized into multiple sizes
✔ Only admins see the Media management panel
✔ Secure, scalable image handling with zero manual work

---

**In Simple Terms**

Upload image → System auto-links it to uploader → Creates 4 optimized versions → Public can view → Only owner/admin can modify → Hidden from regular users in admin panel.






--------------------------------------------------------------





## 🧾 Orders Collection — Purchase Tracking

This collection records and manages all purchases made in the application.
Orders are created automatically after successful payments and are primarily controlled by the system and admin.

---

## 🖥️ Admin Panel Configuration

```ts
admin: {
  useAsTitle: 'Your Orders',
  description: 'A summary of all your orders on DigitalHippo.',
}
```

* Sets how the collection appears inside the admin dashboard.
* Provides a clear label and description for order management.

---

## 🔐 Access Rules

```ts
read: yourOwn,        // users can only see their own orders
update: admin only,   // only admin can update orders
delete: admin only,   // only admin can delete orders
create: admin only,   // only admin can manually create orders
```

### Meaning

* Users → Can **only view their own orders**.
* Users → Cannot create, edit, or delete orders.
* Admin → Full control over order management.
* Orders are normally created automatically after payment, not manually.

---

## 📦 Fields

### **_isPaid**

Checkbox that tracks whether the order has been paid.

Access Control:

* Read → Admin only
* Create → Disabled (`create: () => false`)
* Update → Disabled (`update: () => false`)
* Hidden from UI

✔ This field is automatically updated by the **Stripe webhook** when payment succeeds.

---

### **user**

* Relationship field linking the order to the buyer.
* Hidden from the UI.
* Automatically set by the system during order creation.

---

### **products**

* Relationship field listing purchased products.
* `hasMany: true` → An order can contain multiple products.

---

## 🔄 Order Workflow

```
User purchases product(s)
        ↓
Stripe processes payment
        ↓
Stripe webhook creates the order
        ↓
_isPaid automatically set to true
        ↓
Order linked to the purchasing user
        ↓
User can view their order history (read-only)
        ↓
Only admin can manage or modify orders
```

---

## ✅ Summary

The Orders collection ensures:

✔ Orders are generated automatically after successful payments
✔ Payment status is securely controlled by Stripe (not editable manually)
✔ Users can only view their own orders
✔ Admin has full authority over order records
✔ Supports multiple products per order
✔ Prevents tampering with purchase data

---

**In Simple Terms**

User buys → Order auto-created → Stripe marks it paid → User can view it → Only admin can manage it.






------------------------------------------------------------------------







## 📁 ProductFiles Collection — Secure Digital File Delivery

This collection manages the **actual downloadable files** that customers receive after purchasing a product.
It strictly controls who can access files to prevent unauthorized downloads.

---

## ⚙️ Hook: `addUser`

```ts
const addUser: BeforeChangeHook = ({ req, data }) => {
  return { ...data, user: req.user?.id }
}
```

### Purpose

* Runs before saving any uploaded file.
* Automatically attaches the uploader’s ID.
* Ensures every file is linked to the seller who uploaded it.

---

## 🔐 Access Control: `yourOwnAndPurchased`

This function determines **who is allowed to access a file**.

### Step 1 — Admin Access

```ts
if (user?.role === 'admin') return true
```

✔ Admin can access **all files**.

---

### Step 2 — Block Guests

```ts
if (!user) return false
```

❌ Not logged in → No access.

---

### Step 3 — Files You Uploaded (Seller Access)

Find products created by the current user:

```ts
const { docs: products } = await req.payload.find({
  collection: 'products',
  where: { user: { equals: user.id } }
})
```

Extract their file IDs:

```ts
const ownProductFileIds = products
  .map((prod) => prod.product_files)
  .flat()
```

✔ Sellers can access files they uploaded.

---

### Step 4 — Files You Purchased (Buyer Access)

Find orders made by the current user:

```ts
const { docs: orders } = await req.payload.find({
  collection: 'orders',
  depth: 2,
  where: { user: { equals: user.id } }
})
```

Extract purchased file IDs:

```ts
const purchasedProductFileIds = orders
  .map((order) =>
    order.products.map((product) => product.product_files.id)
  )
  .flat()
```

✔ Buyers can access files they paid for.

---

### Step 5 — Final Permission Check

Only allow access to those specific files:

```ts
return {
  id: {
    in: [...ownProductFileIds, ...purchasedProductFileIds]
  }
}
```

✅ Access is granted **only if the file belongs to you or you purchased it**.

---

## 🔑 Access Rules

```ts
read: yourOwnAndPurchased,                         // own OR purchased files
update: ({ req }) => req.user.role === 'admin',    // admin only
delete: ({ req }) => req.user.role === 'admin',    // admin only
```

| Action          | Who Can Do It                                        |
| --------------- | ---------------------------------------------------- |
| Read / Download | Seller (own files) + Buyer (purchased files) + Admin |
| Update          | Admin only                                           |
| Delete          | Admin only                                           |

---

## 📦 Upload Configuration

Allowed file types:

```
image/*                 → images
font/*                  → font files
application/postscript  → vector formats (.ai, .eps)
```

This allows selling:

* Design assets
* Fonts
* Illustrations
* Digital artwork

---

## 📂 Storage

Files are stored on the server inside:

```
/product_files
```

---

## 🔄 Full Workflow

```
Seller uploads digital product file
        ↓
addUser hook links file to seller
        ↓
File stored securely in /product_files
        ↓
Customer purchases product
        ↓
Order created
        ↓
Access function allows buyer to download file
        ↓
Anyone else is blocked from accessing it
```

---

## ✅ Summary

The ProductFiles collection ensures:

✔ Only sellers can access files they uploaded
✔ Only buyers can download files they purchased
✔ Admin has full system control
✔ Unauthorized users cannot access digital assets
✔ Secure delivery of paid content
✔ Supports multiple digital file types (images, fonts, vectors)

---

**In Simple Terms**

Upload file → Linked to seller → Stored securely → Buyer purchases → Buyer gets access → Everyone else is blocked.





------------------------------------------------------------------------






# 🛒 Complete Application Flow — Digital Marketplace

This document explains how the entire system works from **admin setup → seller upload → buyer purchase → secure file download**, and how all collections connect together.

---

# 1️⃣ Admin Setup

* You sign up first.
* You are assigned the role: **admin**.
* You can access the full `/admin` panel.
* You review and approve/deny products before they go live.

✔ Admin has full control over the marketplace.

---

# 2️⃣ Seller Signs Up

* John visits your website.
* He creates an account.
* He is automatically assigned role: **user**.
* John wants to sell a **UI Kit**.

---

# 3️⃣ Seller Creates a Product

John fills out the product form:

| Field    | Value            |
| -------- | ---------------- |
| Name     | "Amazing UI Kit" |
| Price    | $29              |
| Category | UI Kits          |
| Image    | Preview image    |
| File     | ZIP file         |

### What Happens Behind the Scenes

* Preview image → Saved in **Media collection**
* ZIP file → Saved in **ProductFiles collection**
* Product is created with:

```
approvedForSale: pending
```

The product is NOT visible to buyers yet.

---

# 4️⃣ Admin Reviews the Product

* You open `/admin` panel.
* You see John's product with status: `pending`.
* You change `approvedForSale` → `approved`.

✔ Now the product becomes live and visible on the website.

---

# 5️⃣ Buyer Finds the Product

* Sarah visits your website.
* She sees **Amazing UI Kit**.
* She clicks **Buy Now**.

---

# 6️⃣ Payment via Stripe

* Sarah pays **$29**.
* Stripe confirms payment.
* A new order is automatically created:

```
Order {
    user: Sarah,
    products: [Amazing UI Kit],
    _isPaid: true
}
```

✔ `_isPaid` is set automatically via Stripe webhook.
✔ Users cannot manually create or edit orders.

---

# 7️⃣ Buyer Downloads the File

* Sarah visits her **Orders page**.
* She can now download the ZIP file.

Why?

Because:

* She has a paid order.
* The `ProductFiles` access rule checks her purchases.
* It grants access only to purchased files.

✔ John (seller) can also access his own file.
❌ Nobody else can download it.

---

# 🔗 How Collections Work Together

```
Sarah (Users)
    └── places Order (Orders)
            └── contains Amazing UI Kit (Products)
                    ├── preview image (Media)
                    └── zip file (ProductFiles) ← downloadable
```

---

# 📚 Collection Responsibilities

| Collection       | Purpose                    | Who Can Access                                            |
| ---------------- | -------------------------- | --------------------------------------------------------- |
| **Users**        | Account management         | Own account only                                          |
| **Products**     | Product listings           | Everyone can view approved products, owner/admin can edit |
| **Media**        | Product preview images     | Publicly viewable                                         |
| **ProductFiles** | Downloadable digital files | Seller (owner) + Buyer (purchased) + Admin                |
| **Orders**       | Purchase records           | User can see own orders only                              |

---

# 🔄 End-to-End Summary

```
Admin sets up app
        ↓
Seller uploads product (pending)
        ↓
Admin approves product
        ↓
Buyer purchases product
        ↓
Stripe confirms payment
        ↓
Order created
        ↓
Buyer gains secure access to file
```

---

# ✅ Core Security Rules

* Products must be approved before going live.
* Orders are created automatically after payment.
* `_isPaid` cannot be manually edited.
* Files are accessible only if:

  * You uploaded them (seller), OR
  * You purchased them (buyer), OR
  * You are admin.
* Public users can view product images but cannot download files.

---

# 🧠 In Simple Words

Upload product → Admin approves → Buyer pays → Order created → Buyer downloads → Secure access enforced automatically.

---

This architecture ensures:

✔ Secure digital file delivery
✔ Clean separation of responsibilities
✔ Controlled product approval
✔ Automatic payment verification
✔ Proper access control across all collections
✔ A complete digital marketplace workflow






----------------------------------------------------------------------






# 📦 Product Fetching Flow – End-to-End Architecture

This document explains how products are fetched and rendered in the application.

---

# 🧠 Why This Architecture Exists

Instead of calling the database directly from the frontend, we use:

✅ **tRPC** → Type-safe communication
✅ **Zod** → Input validation
✅ **Payload CMS** → Database abstraction
✅ **React Query** → Data fetching + caching + pagination

This creates a **safe, scalable, and fully typed pipeline**.

---

# 🔁 Complete Data Flow (Arrow Diagram)

```
page.tsx
   ↓
<ProductReel />
   ↓
trpc.getInfiniteProducts.useInfiniteQuery()
   ↓
tRPC Client (trpc/client.ts)
   ↓
API Call → /api/trpc/getInfiniteProducts
   ↓
tRPC Server (appRouter)
   ↓
getInfiniteProducts Procedure Runs
   ↓
Zod Validates Input
   ↓
Query Filters Converted to Payload Format
   ↓
Payload CMS → payload.find()
   ↓
Database Query Runs
   ↓
Products Returned to tRPC
   ↓
tRPC Sends Response to Frontend
   ↓
React Query Stores Paginated Data
   ↓
ProductReel Receives Data
   ↓
<ProductListing /> Rendered
   ↓
✅ Products Displayed on UI
```

---

# 📁 File-by-File Responsibility

## ✅ `page.tsx`

**Role:** Entry point for UI section.

```
Calls <ProductReel />
Does NOT fetch data itself.
```

Think of it as saying:

> “Show me products here.”

---

## ✅ `ProductReel.tsx`

**Role:** Frontend Data Fetcher + Renderer

Responsibilities:

* Calls backend using tRPC
* Handles loading state
* Flattens paginated data
* Sends products to UI cards

```
Frontend asks for data here.
```

---

## ✅ `trpc/client.ts`

**Role:** Communication Bridge

Converts:

```
trpc.getInfiniteProducts()
```

Into:

```
HTTP request to backend
```

But keeps full TypeScript safety between frontend and backend.

---

## ✅ `appRouter (server side)`

**Role:** API Registry

Registers all callable backend functions.

```
appRouter = {
  auth,
  getInfiniteProducts
}
```

Defines what frontend is allowed to call.

---

## ✅ `getInfiniteProducts` Procedure

**Role:** Core Backend Logic

Steps performed:

```
1. Validate input using Zod
2. Extract filters + pagination
3. Convert filters → Payload format
4. Query Payload CMS
5. Return products + next page info
```

---

## ✅ `QueryValidator`

**Role:** Defines Allowed Filters

Ensures frontend can only send valid queries like:

```
{
  category: "shoes",
  sort: "price"
}
```

Prevents invalid or malicious data.

---

## ✅ `getPayloadClient`

**Role:** Connects to Payload CMS

```
Creates a connection to the CMS layer
Allows queries like payload.find()
```

---

## ✅ Payload CMS (`payload.find`)

**Role:** Talks to Database

Equivalent to SQL like:

```
SELECT * FROM products
WHERE approvedForSale = 'approved'
AND category = 'shoes'
LIMIT 4 OFFSET page;
```

But handled safely via CMS.

---

# 🔄 Pagination Flow (Infinite Query)

### First Request

```
cursor = null → page = 1
```

Backend returns:

```
items: [products...]
nextPage: 2
```

### Second Request

```
cursor = 2 → page = 2
```

This enables **infinite scrolling**.

---

# ⚙️ How React Query Helps

React Query automatically:

* Caches results
* Tracks loading state
* Fetches next pages
* Prevents duplicate requests
* Re-renders UI when data arrives

You don’t manually manage state.

---

# 🧩 Why We Don’t Fetch Directly From React

❌ Bad Approach:

```
React → fetch() → Database
```

Problems:

* No validation
* No type safety
* Exposes database
* Hard to scale
* Manual error handling

---

✅ Our Approach:

```
React → tRPC → Validated Backend → CMS → Database
```

Benefits:

* End-to-end Type Safety
* Centralized business logic
* Secure database access
* Built-in validation
* Scalable structure
* Cleaner frontend code

---

# 🧠 Mental Model (How to Think About This)

Think of it like a restaurant:

```
Customer (page.tsx)
   ↓
Waiter (ProductReel)
   ↓
Order System (tRPC Client)
   ↓
Kitchen Manager (tRPC Server)
   ↓
Chef (Payload CMS)
   ↓
Pantry (Database)
   ↓
Food Comes Back Same Way 🍽️
```

---

# ✅ One-Line Summary

This system is a **type-safe pipeline** that safely moves data from the database to the UI using tRPC, Zod, and Payload CMS with built-in pagination and validation.

---

# 🚀 When Debugging, Check in This Order

```
1️⃣ Is page.tsx rendering ProductReel?
2️⃣ Is ProductReel calling tRPC?
3️⃣ Is getInfiniteProducts being hit?
4️⃣ Is Payload query returning data?
5️⃣ Is nextPage correct?
6️⃣ Is UI mapping products?
```

Follow the pipeline — you’ll always find the issue.

---

✔ That’s the complete working flow.








--------------------------------------------------------------------








# 🧩 ProductListing Component – README

This document explains how the **ProductListing** component works and how it fits into the overall product flow.

---

# 📍 Purpose

`ProductListing` is responsible for rendering **a single product card** in the grid.

It smartly handles:

* Loading state (Skeleton UI)
* Entry animation (staggered fade-in)
* Data formatting (category, images, price)
* Navigation to product details page

---

# 🔁 Where It Is Used

```text
page.tsx
   ↓
ProductReel (fetches products)
   ↓
map(products)
   ↓
ProductListing (renders each card)
```

So `ProductReel` fetches → `ProductListing` displays.

---

# 📦 Props

```ts
interface ProductListingProps {
  product: Product | null
  index: number
}
```

| Prop      | Meaning                                     |
| --------- | ------------------------------------------- |
| `product` | Actual product data OR `null` while loading |
| `index`   | Position in grid (used for animation delay) |

---

# ⚙️ Internal Behavior

## 1️⃣ Visibility State (Animation Control)

```ts
const [isVisible, setIsVisible] = useState(false)
```

Each card appears with delay for smooth staggered animation.

---

## 2️⃣ Staggered Fade-In Effect

```ts
setTimeout(() => setIsVisible(true), index * 75)
```

| Index | Delay |
| ----- | ----- |
| 0     | 0ms   |
| 1     | 75ms  |
| 2     | 150ms |
| 3     | 225ms |

This prevents all cards from popping at once.

---

## 3️⃣ Loading State Handling

```ts
if (!product || !isVisible) return <ProductPlaceholder />
```

If:

* Data not loaded → show skeleton
* Animation not ready → keep skeleton

This avoids layout shift.

---

## 4️⃣ Category Label Mapping

Backend sends category value:

```text
"ui_kits"
```

We convert it using config:

```ts
PRODUCT_CATEGORIES.find(...)
```

Displayed as:

```text
UI Kits
```

---

## 5️⃣ Image URL Normalization

Payload may return image as:

```text
string OR object
```

We normalize:

```ts
const validUrls = product.images
  .map(...)
  .filter(Boolean)
```

Final result:

```text
["/img1.jpg", "/img2.jpg"]
```

Passed into `ImageSlider`.

---

## 6️⃣ Rendering the Product Card

```tsx
<Link href={`/product/${product.id}`}>
```

Clicking card navigates to product details page.

Inside the card:

* `ImageSlider` → shows product images
* Product name
* Category label
* Formatted price

---

## 7️⃣ Price Formatting

```ts
formatPrice(product.price)
```

Example:

```text
1999 → ₹1,999
```

---

# 🦴 ProductPlaceholder (Skeleton UI)

Displayed while loading.

```tsx
<Skeleton className="image" />
<Skeleton className="title" />
<Skeleton className="category" />
<Skeleton className="price" />
```

This gives users the feeling:

> “Content is coming” instead of blank space.

---

# 🔄 Full Rendering Flow

```text
ProductReel sends product OR null
            ↓
ProductListing receives it
            ↓
If null → show skeleton
If exists → format data
            ↓
Apply animation delay
            ↓
Render product card
            ↓
User clicks → goes to /product/[id]
```

---

# 🧠 Conceptual Responsibility

| Layer               | Responsibility               |
| ------------------- | ---------------------------- |
| getInfiniteProducts | Fetch products from DB       |
| ProductReel         | Manage fetching lifecycle    |
| ProductListing      | Render each product visually |

---

# 🎯 Why This Component Exists

Without `ProductListing`, ProductReel would become too complex.

This component isolates:

* UI rendering
* Animation
* Loading placeholders
* Data formatting

Making the system modular and reusable.

---

# ✅ One-Line Summary

`ProductListing` is a **presentation component** that transforms raw product data into a polished, animated, clickable product card with built-in loading state.

-------------------------------------------

State lives in memory (RAM) — every refresh completely wipes memory and starts fresh from items: []
localStorage is the only way to persist state across refreshes because it survives memory wipes.

Before mount (server) = ignore items completely
After mount (browser) = now consider items ✅

isMounted is used because, as we refresh without isMounted it counts items=0 style will apply after that when cmp render items>0 if there is in localstorage and again style will be removed so we decide whether item is there or not after mounting is done.

because style at server side static only so if we apply isMount then it will be applied only after mounting at the browser


# Server component = no mounting ❌
# Client component = mounts ✅
That's why useEffect and isMounted only work in 'use client' components — because mounting only happens in the browser, and server components never reach the browser ✅



-----------------------------------------------------




# Checkout Flow

```
1. User clicks "Checkout"
        ↓
2. Frontend sends products in cart → createCheckoutSession (backend)
        ↓
3. Backend creates Stripe session + URL
        ↓
4. URL sent back to frontend
        ↓
5. User forwarded to Stripe checkout page
        ↓
6. Payment success → /thank-you (receipt + download)
   Payment cancel  → /cart
```


------------------------------------

# STRIPE 


client.ts  = sends request  (frontend)
server.ts  = receives request (backend entry point)
index.ts   = directs request (traffic controller)
routers    = handles request (actual work)


-------------------------------------------------------------------

YOU                    STRIPE                YOUR DATABASE (Payload)
───                    ──────                ───────────────────────

Fill form         
& hit Save        
    ↓             
Hook sends        
product to ──────────→ Stripe creates        
Stripe                 product in            
                       their system          
                           ↓                 
                       Stripe returns        
                       back the IDs:         
                       {                     
                         id: "prod_abc123"   
                         price: "price_xyz"  
                       }                     
                           ↓                 
Hook receives          ←───                  
those IDs &                                  
attaches them                                
to the data                                  
    ↓                                        
                                        Data FINALLY saved:
                                        {
                                          name: "Cool Shirt"
                                          price: 29.99
                                          stripeId: "prod_abc123"  ← from Stripe
                                          priceId:  "price_xyz"    ← from Stripe
                                        }



The key point — your database never saves without Stripe IDs. Because the hook talks to Stripe BEFORE the data hits your database. So every product in Payload is guaranteed to have a matching product in Stripe.


------------------------------------------------------------------------


# createSession does ONLY 4 things:
──────────────────────────────────

1. FILTER
   → fetch products from DB
   → keep only ones with a priceId
   (can't charge for products without a Stripe price)

2. RECORD
   → create an ORDER in your DB
   → _isPaid: false (not paid yet)
   (so you have a record of the attempt)

3. BUILD
   → convert those products into line_items
   → add transaction fee on top
   (basically building the receipt)

4. GET URL
   → send line_items to Stripe
   → Stripe returns a checkout URL
   → return that URL to the frontend
   → frontend redirects user there





---------------------------------------------------------





# Stripe Payment Flow with Webhooks

This document explains how payment confirmation works using **Stripe Checkout + Webhooks + Server verification**.

The key idea is that **Stripe communicates with your server independently of the user's browser flow**.

---

# Architecture Overview

```
Payment Made
      |
      v
Stripe Checkout
      |
      v
Stripe Webhook  ----------------------->  server.ts
(_isPaid: false)                          |
                                          |
                                          v
                                  Update Order in DB
                                  (_isPaid: true)
                                          |
                                          v
                           /thank-you?orderId=abc123
```

---

# Step-by-Step Flow

## 1. Payment Made

The user pays using the **Stripe Checkout page**.

Before payment happens, your application already creates an **order in the database**.

Example order in DB:

```
orderId: abc123
_isPaid: false
userId: user456
```

At this stage the order exists but **payment is not confirmed yet**.

---

## 2. Stripe Webhook Fires

After payment is completed, **Stripe automatically sends a webhook request to your server**.

This is a **POST request** sent by Stripe to your backend endpoint.

Example webhook payload:

```
{
  metadata: {
    orderId: "abc123",
    userId: "user456"
  }
}
```

The metadata was attached earlier when creating the Stripe checkout session.

---

## 3. server.ts Receives the Webhook

Your server receives the Stripe webhook.

Inside `server.ts`, the server:

1. Reads the `orderId` from the metadata
2. Finds the order in the database
3. Updates the payment status

```
_isPaid: false  →  true
```

Now the order is **officially confirmed as paid**.

---

## 4. User Redirects to Thank You Page

After payment, the user is redirected to:

```
/thank-you?orderId=abc123
```

The page checks the database:

```
if (_isPaid === true)
    show order confirmation
else
    show pending state
```

Since the webhook has updated the database, the user sees the **successful order confirmation**.

---

# Important Concept

Stripe and your server communicate **separately from the user’s browser flow**.

There are two parallel processes happening:

### User Flow

```
User → Stripe Checkout → Redirect → /thank-you
```

### Stripe Server Flow

```
Stripe → Webhook → Your Server → Update Database
```

Both processes happen **independently but around the same time**.

---

# Why Webhooks Are Important

Webhooks ensure that:

* Payment confirmation is **secure**
* Your server **trusts Stripe instead of the browser**
* Orders cannot be **faked by client-side manipulation**

---

# Final Flow Summary

```
User pays on Stripe
        ↓
Stripe sends webhook to your server
        ↓
Server verifies payment
        ↓
Order updated (_isPaid: true)
        ↓
User sees confirmation on /thank-you page
```

---

# Key Takeaway

Never trust the client for payment confirmation.

Always rely on **Stripe Webhooks → Server Verification → Database Update**.



---------------------------------------------------------------------------------------------------








# Stripe Payment Security — Client vs Webhook

Great thinking! You've understood the security concept perfectly. Let me clarify.

---

# Why NOT rely on client side for payment confirmation

## ❌ Client side approach (INSECURE)

```
User pays → client sends "payment done" to your server
                    ↑
              ANYONE can fake this request
              even without paying
              → free products for hackers
```

## ✅ Webhook approach (SECURE)

```
User pays → Stripe sends confirmation to your server
                    ↑
              ONLY Stripe can send this
              it's signed with a secret key
              → can't be faked
```

---

# Your Question — What is Stripe doing on the client side?

Client side Stripe is **ONLY for:**

## 1. UI PURPOSE

* showing the checkout page
* collecting card details
* displaying payment form

## 2. REDIRECTING

* sending user to Stripe's hosted payment page
* bringing user back to `/thank-you` after payment

That's it.

**Client side never confirms payment.**

---

# The Full Picture

```
CLIENT SIDE (Stripe for UI only)        SERVER SIDE (Stripe for confirmation)
────────────────────────────────        ─────────────────────────────────────
Gets checkout URL from your server      Receives webhook FROM Stripe
        ↓                                       ↓
Redirects user to Stripe page           Verifies webhook signature
        ↓                                       ↓
User enters card on Stripe's UI         Updates _isPaid: true in DB
        ↓                                       ↓
Stripe redirects to /thank-you          Order is confirmed
```

---

# The Key Insight

```
Client side  → "take user to Stripe so they can pay"   
               (just navigation / UI)

Webhook      → "Stripe tells YOUR server payment is done" 
               (actual confirmation)
```

```
Client can be faked ❌
Webhook cannot be faked ✅ (signed with Stripe's secret key)
```

So you're using Stripe on client side purely to **show the payment UI and redirect** — the actual **trust and confirmation happens only through the webhook on the server side.**

---

# How Client Side Can Be Faked

Great question! Here's how a client side confirmation can be faked.

## If you relied on client side confirmation

```ts
// ❌ INSECURE approach — trusting the client

// imagine you had a route like this:
// POST /api/confirm-payment
// that sets _isPaid: true based on client request
```

A hacker could do this:

```
1. Add products to cart
2. Go to checkout
3. NEVER actually pay
4. Open terminal and run:

curl -X POST https://yoursite.com/api/confirm-payment \
  -H "Content-Type: application/json" \
  -d '{ "orderId": "abc123" }'

5. _isPaid → true ✅ (without paying a single penny)
```

---

# Or Even Simpler — Using Browser DevTools

```
1. Add products to cart
2. Open Network tab in browser
3. Watch the API calls
4. See the confirmation request
5. Copy it and resend it manually
6. Free products ✅ (without paying)
```

---

# Why Webhook CANNOT Be Faked

```ts
// Stripe signs every webhook with a SECRET KEY
// Your server verifies this signature

const event = stripe.webhooks.constructEvent(
    body,
    sig,
    process.env.STRIPE_WEBHOOK_SECRET // ← only YOU and STRIPE know this
)
```

```
Hacker tries to fake a webhook
        ↓
Sends POST to your webhook route
        ↓
Your server checks the signature
        ↓
Signature is INVALID ❌
        ↓
Request is rejected
        ↓
_isPaid stays false
```

---

# Simple Real-World Analogy

```
❌ Client side

Someone calls a shop and says
"Hey I already paid, send me the product"

→ Shop has no way to verify
→ ships it anyway
```

```
✅ Webhook

The BANK itself calls the shop and says
"We confirm payment from this customer"

→ Shop trusts the bank
→ ships the product
→ Customer cannot fake a call from the bank
```

So the **webhook is basically Stripe itself calling your server** to say:

> "Yes, this person paid."

And since **only Stripe knows the secret key used to sign that message**, nobody else can fake it.





--------------------------------------------------------------------------------------------------------





1. Data is stored in separate tables linked by IDs in the database.

2. depth tells Payload how many levels of those links to follow and fetch.

3. Payload follows those links, fetches the related data, and combines everything into one object.

4. Higher the depth = more levels combined = more complete data but more DB queries.





--------------------------------------------------------------------------



Payload CMS auto-generates a payload-types.ts file based on your collection configs. Every time you add, change, or remove fields in your collections (like products, orders, etc.), the generated types become outdated and don't match your actual schema anymore.

------------------------------------------------------------------




In TypeScript types → : means "of type"
In destructuring → : means "go inside and extract"



