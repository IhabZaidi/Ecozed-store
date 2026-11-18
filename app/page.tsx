import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { products } from "@/lib/schema";
import { eq, and, desc } from "drizzle-orm";
import Image from "next/image";
import type { Product } from "@/lib/schema";
import { Search, Menu, ChevronDown, Eye } from "lucide-react";
import InfiniteScrollProducts from "@/components/InfiniteScrollProductsWrapper";

const PAGE_SIZE = 12;

async function getHomeProducts(page = 1): Promise<{ products: Product[]; total: number; totalPages: number; hasMore: boolean }> {
  const offset = (page - 1) * PAGE_SIZE;

  const results = await db
    .select()
    .from(products)
    .where(and(eq(products.active, true), eq(products.showOnHome, true)))
    .orderBy(desc(products.id))
    .limit(PAGE_SIZE)
    .offset(offset);

  const totalCount = await db
    .select({ count: products.id })
    .from(products)
    .where(and(eq(products.active, true), eq(products.showOnHome, true)));

  const total = totalCount.length;
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const hasMore = page < totalPages;

  return { products: results, total, totalPages, hasMore };
}

function getUniqueCategories(products: Product[]) {
  const categories = products
    .map((p) => p.category?.trim())
    .filter((c): c is string => Boolean(c && c.trim().length > 0));
  return [...new Set(categories)].sort((a, b) => a.localeCompare(b, "ar"));
}

const STORE_NAME = process.env.STORE_NAME || "Ecozed Store";
const STORE_CAPTION = process.env.STORE_CAPTION || "طباعة ثلاثية الأبعاد - إلكترونيك - آلات";

export default async function Home() {
  const { products: initialProducts, total, totalPages, hasMore } = await getHomeProducts(1);

  // Cast to the expected Product type with non-nullable arrays
  const typedInitialProducts = initialProducts.map((p) => ({
    ...p,
    images: (p.images as Array<string | { url: string; w?: number; h?: number; b?: string; g?: string }>) || [],
    features: (p.features as string[]) || [],
    offers: (p.offers as Array<{ qty: number; price: number; label?: string; perPiece?: boolean }>) || [],
  }));

  const categories = getUniqueCategories(initialProducts);

  if (initialProducts.length === 0) {
    return (
      <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center gap-6 p-6 text-center">
        <h1 className="text-2xl font-black">{STORE_NAME}</h1>
        <p className="text-gray-500 max-w-md">
          لا توجد منتجات معروضة حالياً. تواصل مع الإدارة لإضافة منتجات للصفحة الرئيسية.
        </p>
        <Link
          href="/admin"
          className="rounded-xl bg-black px-6 py-3 font-bold text-white hover:bg-gray-800 transition"
        >
          دخول الإدارة
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl pb-20 px-3 sm:px-4 pt-4">
      {/* Header - Ecommerce style with search and actions */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="mx-auto max-w-7xl px-3 sm:px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            {/* Logo / Brand */}
            <Link href="/" className="flex items-center gap-2" aria-label={STORE_NAME}>
              <div className="w-9 h-9 rounded-xl bg-black flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a2 2 0 00-2-2H6a2 2 0 00-2 2v7m0 0l-3 3m0 0h18M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2v8m0 0l3-3m0 0h18" />
                </svg>
              </div>
              <div className="hidden sm:flex flex-col items-start">
                <span className="text-xl font-black text-gray-900">{STORE_NAME}</span>
                <span className="text-xs text-gray-500 font-medium">{STORE_CAPTION}</span>
              </div>
            </Link>

            {/* Search - Hidden on mobile, show on desktop */}
            <div className="hidden lg:flex-1 max-w-md mx-4">
              <form className="relative" action="/search" method="GET">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="search"
                  name="q"
                  placeholder="ابحث عن منتجات..."
                  className="w-full bg-gray-100 border border-gray-100 rounded-xl pr-10 pl-4 py-2 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition"
                />
              </form>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <a
                href="/admin"
                className="hidden sm:w-10 sm:h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 hover:text-gray-900 transition"
                aria-label="إدارة"
              >
                <Menu className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Mobile Search - show on mobile below header */}
          <form className="lg:hidden mt-3" action="/search" method="GET">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="search"
                name="q"
                placeholder="ابحث عن منتجات..."
                className="w-full bg-gray-100 border border-gray-100 rounded-xl pr-10 pl-4 py-2.5 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition"
              />
            </div>
          </form>
        </div>
      </header>

      {/* Category Navigation */}
      <nav className="bg-white border-b border-gray-100 sticky top-16 z-30" aria-label="تصنيفات المنتجات">
        <div className="mx-auto max-w-7xl px-3 sm:px-4 py-3">
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-3 sm:-mx-4 px-3 sm:px-4" role="tablist">
            <button
              data-category="all"
              className="whitespace-nowrap px-4 py-2 text-sm font-semibold text-white bg-black rounded-xl shadow-sm transition hover:bg-gray-800"
              role="tab"
              aria-selected="true"
            >
              الكل
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                data-category={cat}
                className="whitespace-nowrap px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-100 rounded-xl hover:bg-gray-100 hover:border-gray-100 hover:text-gray-900 transition"
                role="tab"
                aria-selected="false"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Products Grid - Infinite Scroll */}
      <section id="products" aria-label="المنتجات">
        <div className="mx-auto max-w-7xl px-3 sm:px-4 py-6 sm:py-8">
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 mb-6">منتجاتنا</h2>

          <InfiniteScrollProducts
            initialProducts={typedInitialProducts}
            hasMore={hasMore}
            totalPages={totalPages}
          />
        </div>
      </section>

      {/* Footer - Full Ecommerce */}
      <footer className="bg-gray-800 text-white py-10 sm:py-16" role="contentinfo">
        <div className="mx-auto max-w-7xl px-3 sm:px-4">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <Link href="/" className="flex items-center gap-2 mb-4" aria-label={STORE_NAME}>
                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center">
                  <svg className="w-6 h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a2 2 0 00-2-2H6a2 2 0 00-2 2v7m0 0l-3 3m0 0h18M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2v8m0 0l3-3m0 0h18" />
                  </svg>
                </div>
                <span className="text-xl font-black">{STORE_NAME}</span>
              </Link>
              <p className="text-gray-500 text-sm max-w-xs mb-6">منتجات مختارة بعناية — اطلب الآن وادفع عند الاستلام</p>
              <div className="flex gap-4">
                <a href="#" className="text-gray-500 hover:text-white transition-colors" aria-label="فيسبوك">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.046V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385H12c-6.627 0-12-5.373-12-12z" /></svg>
                </a>
                <a href="#" className="text-gray-500 hover:text-white transition-colors" aria-label="تويتر">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" /></svg>
                </a>
                <a href="#" className="text-gray-500 hover:text-white transition-colors" aria-label="انستغرام">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.07 4.85-.07zm0 2.163c-2.036 0-2.718.11-3.375.29-.613.18-1.158.417-1.564.722-.405.305-.75.705-1.04 1.187-.334.54-.524 1.15-.54 1.827 0 .672.02 1.305.099 1.994.08.74.216 1.38.433 1.897.26.61.597 1.166 1.07 1.667.468.5.98.935 1.6 1.303.552.336 1.17.565 1.83.64.699.077 1.44.1 2.18.1 1.028 0 2.06-.05 2.82-.14.76-.09 1.4-.23 1.91-.432.6-.23 1.1-.5 1.5-.87.42-.4.76-.88.99-1.43.26-.56.4-.82.4-1.37 0-.46-.05-.9-.13-1.32-.09-.43-.22-.82-.41-1.18-.2-.37-.44-.71-.7-.99-.28-.28-.62-.52-.98-.75-.4-.25-.83-.47-1.28-.65-.47-.2-1.01-.34-1.6-.38-.6-.04-1.18-.07-1.76-.07-.65 0-1.28.03-1.89.1-.72.07-1.34.21-1.84.42-.53.21-.96.49-1.24.83-.3.36-.5.8-.58 1.3-.08.5-.1 1.07-.11 1.58 0 .88-.02 1.8-.06 2.62-.04 1.14.04 2.3.2 3.3.5.96.3 1.7.75 2.35 1.32.66.58 1.15 1.29 1.46 2.09.2.52.3 1.08.3 1.66 0 .65-.08 1.26-.22 1.82-.13.6-.3 1.1-.56 1.51-.3.5-.67.9-1.1 1.2-.4.3-.9.5-1.4.5-.76 0-1.4-.2-1.9-.5-.5-.4-1-.9-1.3-1.5-.35-.62-.55-1.26-.6-1.88-.02-.66-.03-1.3-.03-1.92 0-1.36.02-2.6.12-3.8.03-1.7.08-3.5.26-5.12.18-1.32.12-2.6.2-3.9.2-1.8 0-3.6-.12-5.3-.48-1.1-.2-2.2-.54-3.2-1.02-.56-.26-1.08-.58-1.56-.94-.47-.36-.86-.82-1.1-1.3-.23-.46-.37-.9-.37-1.35 0-.82.1-1.56.33-2.18.26-.68.56-1.3 1-1.8.5-.62 1.1-1.1 1.8-1.5.7-.4 1.4-.7 2.2-.8.8-.1 1.5-.1 2.3-.1h.02c1.3 0 2.5.1 3.6.3 1.1.2 2.2.5 3.1 1 .9.5 1.6 1.1 2.1 1.8.6.7 1 1.5 1.3 2.4.2.9.3 1.8.3 2.7 0 1.5-.1 2.8-.3 4-.2 1.3-.5 2.5-1 3.6-1.5 1.1-1 1.9-2.2 2.5-3.5.6-1.2 1-2.5 1.1-3.8.1-1.3 0-2.5-.2-3.7-.1-.7-.02-1.3-.03-1.8-.03-.5 0-1 .02-1.5.05-.5.03-1 .07-1.5.13-.5.06-1 .14-1.4.23-.4.09-.9.14-1.3.2-.4.1-.8.17-1.1.3-.3.1-.7.17-1.1.4-.3.06-.7.1-1 .2-.2.04-.5.08-.7.12-.2.04-.5.07-.8.12-.3.05-.6.08-.9.12-.2.04-.6.06-.9.1-.3.04-.6.06-.9.1-.3.04-.6.06-.9.1z" /></svg>
                </a>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">روابط سريعة</h4>
              <nav className="space-y-3">
                <Link href="/products" className="text-sm text-gray-500 hover:text-white transition-colors block">كل المنتجات</Link>
                <Link href="/about" className="text-sm text-gray-500 hover:text-white transition-colors block">من نحن</Link>
                <Link href="/contact" className="text-sm text-gray-500 hover:text-white transition-colors block">اتصل بنا</Link>
                <Link href="/faq" className="text-sm text-gray-500 hover:text-white transition-colors block">الأسئلة الشائعة</Link>
              </nav>
            </div>
            <div>
              <h4 className="font-semibold mb-4">خدمة العملاء</h4>
              <nav className="space-y-3">
                <Link href="/shipping" className="text-sm text-gray-500 hover:text-white transition-colors block">الشحن والتوصيل</Link>
                <Link href="/returns" className="text-sm text-gray-500 hover:text-white transition-colors block">الاستبدال والإرجاع</Link>
                <Link href="/privacy" className="text-sm text-gray-500 hover:text-white transition-colors block">سياسة الخصوصية</Link>
                <Link href="/terms" className="text-sm text-gray-500 hover:text-white transition-colors block">الشروط والأحكام</Link>
              </nav>
            </div>
            <div>
              <h4 className="font-semibold mb-4">تواصل معنا</h4>
              <address className="text-sm text-gray-500 space-y-2 not-italic">
                <p>الجزائر، الجزائر العاصمة</p>
                <p>+213796332534 واتساب</p>
                <p>ihabeddinezaidi@gmail.com</p>
              </address>
            </div>
          </div>
          <div className="mt-10 pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-500">© 2026 Ecozed store. جميع الحقوق محفوظة.</p>
            <div className="flex gap-6 text-sm text-gray-500">
              <span>الدفع عند الاستلام</span>
              <span>توصيل لجميع الولايات</span>
              <span>ضمان 14 يوم</span>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}