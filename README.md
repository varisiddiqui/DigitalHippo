# 🦛 DigitalHippo

A full-stack **digital marketplace** inspired by Josh tried coding's DigitalHippo. This platform allows users to browse, purchase, and manage digital products with a modern and scalable architecture.

---

## 🚀 Features

* 🛠️ Complete marketplace built from scratch in Next.js 14
* 💻 Beautiful landing page & product pages
* 🎨 Custom artwork included
* 💳 Full admin dashboard
* 🛍️ Users can buy & sell digital products
* 🛒 Locally persisted shopping cart
* 🔑 Authentication using Payload
* 🖥️ Self-hostable Next.js setup
* 🌟 Clean UI with shadcn-ui
* ✉️ Email system (signup & purchase confirmations)
* ✅ Admin product verification system
* ⌨️ Fully written in TypeScript

---

## 🛠️ Tech Stack

* **Framework:** Next.js (App Router)
* **Language:** TypeScript
* **Styling:** Tailwind CSS
* **Authentication:** NextAuth / Auth.js
* **Database & CMS:** Payload CMS
* **Payments:** Stripe
* **Storage:** UploadThing / Cloud storage

---

## 📂 Project Structure

```
src/            # Application source code
public/         # Static assets
node_modules/   # Dependencies
```

---

## ⚙️ Installation & Setup

### 1. Clone the repository

```
git clone https://github.com/varisiddiqui/DigitalHippo.git
cd DigitalHippo
```

### 2. Install dependencies

```
yarn install
```

### 3. Setup environment variables

Create a `.env` file and configure:

```
NEXT_PUBLIC_APP_URL=http://localhost:3000
DATABASE_URL=
STRIPE_SECRET_KEY=
NEXTAUTH_SECRET=
```

### 4. Run development server

```
yarn dev
```

---

## 💳 Payment Flow

* User adds product to cart
* Proceeds to checkout
* Stripe handles payment
* On success → product becomes accessible

---

## 🚀 Deployment

Recommended: **Vercel**

* Connect GitHub repo
* Add environment variables
* Deploy

---

## 📸 Screenshots

*Add your screenshots here*

---

## 👨‍💻 Author

**Mohammad Varis Siddiqui**

* GitHub: [https://github.com/varisiddiqui](https://github.com/varisiddiqui)
* Email: [warismohammad147@gmail.com](mailto:warismohammad147@gmail.com)

---

⭐ Star this repo if you found it useful!
