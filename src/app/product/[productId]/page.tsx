import AddToCartButton from "@/app/components/AddToCart"
import ImageSlider from "@/app/components/ImageSlider"
import MaxWidthWrapper from "@/app/components/MaxWidthWrapper"
import ProductReel from "@/app/components/ProductReel"
import { PRODUCT_CATEGORIES } from "@/app/config"
import { getPayloadClient } from "@/get-payload"
import { formatPrice } from "@/lib/utils"
import { Product } from "@/payload-types"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/app/components/ui/separator"
import {
  Check,
  Shield,
  Package,
  ArrowLeft,
  Zap,
  Star,
  Download,
  Clock,
  Lock,
} from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"

interface PageProps {
  params: {
    productId: string
  }
}

const BREADCRUMBS = [
  { id: 1, name: "Home", href: "/" },
  { id: 2, name: "Products", href: "/products" },
]

const Page = async ({ params }: PageProps) => {
  const { productId } = params

  const payload = await getPayloadClient()

  const { docs: products } = await payload.find({
    collection: "products",
    limit: 1,
    where: {
      id: { equals: productId },
      approvedForSale: { equals: "approved" },
    },
  })

  const product = products[0] as unknown as Product

  if (!product) return notFound()

  const label = PRODUCT_CATEGORIES.find(
    ({ value }) => value === product.category
  )?.label

  const validUrls = product.images
    .map(({ image }) => (typeof image === "string" ? image : image.url))
    .filter(Boolean) as string[]

  return (
    <div className="min-h-screen bg-[#f8f7f4]">
      <MaxWidthWrapper>
        <div className="py-8 px-4 sm:px-6 lg:px-8">

          {/* Back link */}
          <Link
            href="/products"
            className="group mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-all hover:text-slate-900"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white shadow-sm transition-all group-hover:-translate-x-0.5 group-hover:border-slate-300">
              <ArrowLeft className="h-3.5 w-3.5" />
            </span>
            Back to products
          </Link>

          {/* ── MAIN LAYOUT: flex row on large screens ── */}
          <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-14">

            {/* ── LEFT: Image + trust strip ── */}
            <div className="w-full lg:w-1/2 lg:sticky lg:top-8 space-y-4 flex-shrink-0">
              <div className="relative overflow-hidden rounded-3xl bg-white shadow-[0_2px_40px_rgba(0,0,0,0.09)] ring-1 ring-black/[0.04]">
                <div className="absolute left-4 top-4 z-10">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-slate-700 shadow-sm backdrop-blur-sm ring-1 ring-black/[0.06]">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    In Stock
                  </span>
                </div>
                <div className="aspect-square w-full">
                  <ImageSlider urls={validUrls} />
                </div>
              </div>

              {/* Trust strip */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { icon: Download, label: "Instant Download", sub: "After purchase" },
                  { icon: Clock, label: "Lifetime Access", sub: "No expiry" },
                  { icon: Lock, label: "Secure Payment", sub: "256-bit SSL" },
                ].map(({ icon: Icon, label: trustLabel, sub }) => (
                  <div
                    key={trustLabel}
                    className="flex flex-col items-center gap-1.5 rounded-2xl border border-slate-100 bg-white px-2 py-3.5 text-center shadow-sm"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50">
                      <Icon className="h-4 w-4 text-slate-400" />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-700 leading-tight">{trustLabel}</span>
                    <span className="text-[10px] text-slate-400">{sub}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* ── RIGHT: Product Info ── */}
            <div className="w-full lg:w-1/2 flex flex-col gap-6">

              {/* Breadcrumbs */}
              <ol className="flex items-center gap-1.5 text-xs text-slate-400">
                {BREADCRUMBS.map((crumb, i) => (
                  <li key={crumb.href} className="flex items-center gap-1.5">
                    <Link href={crumb.href} className="font-medium transition-colors hover:text-slate-700">
                      {crumb.name}
                    </Link>
                    {i !== BREADCRUMBS.length - 1 && <span className="text-slate-300">/</span>}
                  </li>
                ))}
              </ol>

              {/* Category badge + Title + Stars */}
              <div className="space-y-3">
                <Badge
                  variant="secondary"
                  className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-blue-600 hover:bg-blue-50"
                >
                  {label}
                </Badge>

                <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-900 capitalize">
                  {product.name}
                </h1>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${i < 4 ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"}`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-medium text-slate-500">4.0 · 128 reviews</span>
                </div>
              </div>

              {/* Description */}
              {product.description && (
                <p className="text-[14.5px] leading-relaxed text-slate-500">
                  {product.description}
                </p>
              )}

              <Separator className="bg-slate-100" />

              {/* Feature pills */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 px-4 py-3.5">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-emerald-100">
                    <Check className="h-4 w-4 text-emerald-600" strokeWidth={2.5} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-emerald-800">Eligible for instant delivery</p>
                    <p className="text-xs text-emerald-600/70">Available in your downloads immediately</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 px-4 py-3.5">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-100">
                    <Package className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-blue-800">Digital product</p>
                    <p className="text-xs text-blue-600/70">Download immediately after purchase</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-violet-100 bg-violet-50/60 px-4 py-3.5">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-violet-100">
                    <Zap className="h-4 w-4 text-violet-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-violet-800">Premium quality asset</p>
                    <p className="text-xs text-violet-600/70">Crafted by verified creators</p>
                  </div>
                </div>
              </div>

              {/* Purchase card */}
              <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-[0_4px_24px_rgba(0,0,0,0.07)]">
                <div className="h-1 w-full bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-500" />
                <div className="p-6 space-y-5">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                        Total Price
                      </p>
                      <p className="mt-1 text-4xl font-extrabold tracking-tight text-slate-900">
                        {formatPrice(product.price)}
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-600 ring-1 ring-emerald-200">
                      One-time
                    </span>
                  </div>

                  <AddToCartButton product={product} />

                  <div className="flex items-center justify-center gap-2 pt-1">
                    <Shield className="h-3.5 w-3.5 text-slate-300" />
                    <span className="text-xs text-slate-400">
                      30-Day Return Guarantee &nbsp;·&nbsp; Secure Payment
                    </span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </MaxWidthWrapper>

      {/* Similar Products */}
      <div className="mt-16 border-t border-slate-100 bg-white py-20">
        <MaxWidthWrapper>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-1 w-8 rounded-full bg-gradient-to-r from-blue-500 to-violet-500" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              You may also like
            </span>
          </div>
          <ProductReel
            href="/products"
            query={{ category: product.category, limit: 4 }}
            title={`Similar ${label}`}
            subtitle={`Browse similar high-quality ${label} just like '${product.name}'`}
          />
        </MaxWidthWrapper>
      </div>
    </div>
  )
}

export default Page