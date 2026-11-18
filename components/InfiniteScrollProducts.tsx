"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, Heart, Eye, Loader2 } from "lucide-react";

interface Product {
  id: number;
  slug: string;
  title: string;
  subtitle: string | null;
  price: number;
  oldPrice: number | null;
  images: Array<string | { url: string; w?: number; h?: number; b?: string; g?: string }>;
  category: string | null;
  features: string[];
}

interface InfiniteScrollProductsProps {
  initialProducts: Product[];
  hasMore: boolean;
  totalPages: number;
}

export default function InfiniteScrollProducts({
  initialProducts,
  hasMore: initialHasMore,
  totalPages,
}: InfiniteScrollProductsProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [page, setPage] = useState(2);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const fetchMoreProducts = useCallback(async () => {
    if (isLoading || !hasMore) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/products?page=${page}`);
      if (!response.ok) throw new Error("Failed to fetch products");

      const data = await response.json();

      if (data.products && data.products.length > 0) {
        setProducts((prev) => [...prev, ...data.products]);
        setPage((prev) => prev + 1);
        setHasMore(data.hasMore);
      } else {
        setHasMore(false);
      }
    } catch (err) {
      setError("فشل في تحميل المزيد من المنتجات");
      setHasMore(false);
    } finally {
      setIsLoading(false);
    }
  }, [page, hasMore, isLoading]);

  // Set up IntersectionObserver for infinite scroll
  useEffect(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          fetchMoreProducts();
        }
      },
      { rootMargin: "200px" }
    );

    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [hasMore, isLoading, fetchMoreProducts]);

  const renderProduct = (product: Product) => {
    const hasDiscount = product.oldPrice && product.oldPrice > product.price;
    const discountPercent = hasDiscount
      ? Math.round(((product.oldPrice! - product.price) / product.oldPrice!) * 100)
      : 0;

    return (
      <article
        key={product.id}
        className="group block rounded-xl bg-white overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-300 border border-gray-100"
      >
        {/* Product Image */}
        <div className="aspect-square relative overflow-hidden bg-gray-100">
          {product.images && product.images.length > 0 ? (
            <Image
              src={typeof product.images[0] === "string" ? product.images[0] : product.images[0]?.url || ""}
              alt={product.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gray-100">
              <svg className="w-12 h-12 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}

          {/* Discount Badge */}
          {hasDiscount && (
            <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black text-white text-xs font-bold">
              -{discountPercent}%
            </span>
          )}

          {/* Quick Actions on Hover */}
          <div className="absolute inset-0 bg-transparent group-hover:bg-black/10 transition-colors duration-300 flex items-end p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="w-full flex gap-2">
              <Link
                href={`/${product.slug}`}
                className="flex-1 bg-white text-gray-900 py-2.5 rounded-xl font-medium text-sm text-center hover:bg-gray-100 transition shadow-sm"
              >
                عرض التفاصيل
              </Link>
              <button className="w-11 bg-white text-gray-500 py-2.5 rounded-xl hover:bg-gray-100 hover:text-gray-900 transition shadow-sm flex items-center justify-center" aria-label="أضف للمفضلة">
                <Heart className="w-5 h-5" />
              </button>
              <button className="w-11 bg-white text-gray-500 py-2.5 rounded-xl hover:bg-gray-100 hover:text-gray-900 transition shadow-sm flex items-center justify-center" aria-label="عرض سريع">
                <Eye className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Product Info */}
        <div className="p-3 sm:p-4 space-y-2">
          <h3 className="font-semibold text-gray-900 line-clamp-2 text-sm sm:text-base leading-snug">
            <Link href={`/${product.slug}`} className="hover:text-gray-500 transition">
              {product.title}
            </Link>
          </h3>

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="font-black text-lg text-gray-900">
              {product.price.toLocaleString("ar-DZ")} <span className="text-sm font-medium text-gray-500">دج</span>
            </span>
            {hasDiscount && (
              <span className="text-sm text-gray-500 line-through">
                {product.oldPrice!.toLocaleString("ar-DZ")} دج
              </span>
            )}
          </div>

          {/* Add to Cart Button */}
          <Link
            href={`/${product.slug}`}
            className="w-full block py-2.5 rounded-xl bg-black text-white text-sm font-bold text-center hover:bg-gray-800 transition"
          >
            أضف للسلة
          </Link>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map(renderProduct)}
      </div>

      {/* Load More Trigger */}
      <div ref={loadMoreRef} className="h-20 flex items-center justify-center">
        {hasMore && (
          <div className="flex items-center gap-3 text-gray-500">
            {isLoading && <Loader2 className="w-5 h-5 animate-spin text-gray-900" />}
            <span>{isLoading ? "جاري التحميل..." : "اسحب للأسفل لتحميل المزيد"}</span>
          </div>
        )}
        {!hasMore && products.length > 0 && (
          <p className="text-gray-500 text-sm">لقد وصلت إلى نهاية المنتجات</p>
        )}
        {error && (
          <p className="text-red-500 text-sm">{error}</p>
        )}
      </div>

      {/* Manual Load More Button (fallback) */}
      {hasMore && !isLoading && (
        <div className="text-center py-4">
          <button
            onClick={fetchMoreProducts}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border-2 border-gray-100 text-gray-500 font-medium hover:border-black hover:text-gray-900 hover:bg-gray-100 transition"
          >
            تحميل المزيد
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}