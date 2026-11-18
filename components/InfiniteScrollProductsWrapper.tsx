"use client";

import dynamic from "next/dynamic";
import type { Product as SchemaProduct, ProductImage, ProductOffer } from "@/lib/schema";

// Define a product type that matches what the component expects (non-nullable arrays)
type Product = Omit<SchemaProduct, "images" | "features" | "offers"> & {
  images: ProductImage[];
  features: string[];
  offers: ProductOffer[];
};

const InfiniteScrollProducts = dynamic(
  () => import("@/components/InfiniteScrollProducts").then((mod) => mod.default),
  {
    loading: () => (
      <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[...Array(12)].map((_, i) => (
          <article key={i} className="rounded-xl bg-white overflow-hidden shadow-sm border border-gray-100 animate-pulse">
            <div className="aspect-square bg-gray-100" />
            <div className="p-3 sm:p-4 space-y-2">
              <div className="h-4 bg-gray-100 rounded w-3/4" />
              <div className="h-3 bg-gray-100 rounded w-1/2" />
              <div className="h-6 bg-gray-100 rounded w-1/3" />
            </div>
          </article>
        ))}
      </div>
    ),
    ssr: false,
  }
);

interface InfiniteScrollProductsWrapperProps {
  initialProducts: Product[];
  hasMore: boolean;
  totalPages: number;
}

export default function InfiniteScrollProductsWrapper({
  initialProducts,
  hasMore,
  totalPages,
}: InfiniteScrollProductsWrapperProps) {
  return <InfiniteScrollProducts initialProducts={initialProducts} hasMore={hasMore} totalPages={totalPages} />;
}