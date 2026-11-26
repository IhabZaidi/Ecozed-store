"use client";

import { useState } from "react";
import Link from "next/link";
import { OrdersList } from "@/app/admin/ProductList";
import { ExportOrdersModal } from "@/app/admin/ExportOrdersModal";

const STATUS_AR: Record<string, string> = {
  all: "الكل",
  draft: "📝 مسودة",
  new: "🆕 جديد",
  confirmed: "✅ مؤكد",
  shipped: "🚚 تم الشحن",
  delivered: "📦 تم التوصيل",
  cancelled: "❌ ملغي",
};

const STATUS_COLOR: Record<string, string> = {
  all: "bg-gray-100 text-gray-700",
  draft: "bg-gray-100 text-gray-700",
  new: "bg-blue-50 text-blue-700",
  confirmed: "bg-green-50 text-green-700",
  shipped: "bg-amber-50 text-amber-700",
  delivered: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-700",
};

interface OrdersPageClientProps {
  initialOrders: any[];
  allProducts: any[];
  statusFilter: string;
  totalOrders: number;
  totalPages: number;
  page: number;
  productCounts: Record<string, number>;
  statusCountsMap: Record<string, number>;
}

export function OrdersPageClient({
  initialOrders,
  allProducts,
  statusFilter,
  totalOrders,
  totalPages,
  page,
  productCounts,
  statusCountsMap,
}: OrdersPageClientProps) {
  const [exportModalOpen, setExportModalOpen] = useState(false);

  const handleExport = (from?: string, to?: string) => {
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (page > 1) params.set("page", String(page));
    window.location.href = `/api/admin/orders/export?${params.toString()}`;
  };

  return (
    <>
      {/* Status Filter with Export Button */}
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="تصفية حسب الحالة">
          <Link
            href={`/admin/orders?status=all`}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
              statusFilter === "all"
                ? "bg-black text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            الكل ({totalOrders})
          </Link>
          {Object.entries(STATUS_AR).map(([key, label]) => {
            if (key === "all" || key === "draft") return null;
            const count = statusCountsMap[key] ?? 0;
            return (
              <Link
                key={key}
                href={`/admin/orders?status=${key}`}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                  statusFilter === key
                    ? "bg-black text-white"
                    : STATUS_COLOR[key] + " hover:opacity-80"
                }`}
              >
                {label} ({count})
              </Link>
            );
          })}
          {(() => {
            const draftCount = statusCountsMap.draft ?? 0;
            if (draftCount === 0) return null;
            return (
              <Link
                key="draft"
                href={`/admin/orders?status=draft`}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                  statusFilter === "draft"
                    ? "bg-orange-600 text-white"
                    : "bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100"
                }`}
                aria-label={`عرض المسودات (${draftCount})`}
              >
                📝 مسودة ({draftCount})
              </Link>
            );
          })()}
        </div>
        {/* Export Button */}
        <button
          type="button"
          onClick={() => setExportModalOpen(true)}
          className="whitespace-nowrap rounded-xl bg-green-600 px-4 py-2 font-bold text-white hover:bg-green-700 transition-colors flex items-center gap-2"
        >
          <span>⬇️</span>
          <span>تصدير الطلبات</span>
        </button>
      </div>

      {/* Orders List */}
      <section>
        <OrdersList orders={initialOrders} products={allProducts} hideStatusFilter={true} showExport={false} productCounts={productCounts} />

        {/* Pagination */}
        {totalPages > 1 && (
          <nav className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3" aria-label="تنقل الصفحات">
            <p className="text-sm text-gray-500">
              صفحة {page} من {totalPages} — إجمالي {totalOrders} طلب
            </p>
            <div className="flex items-center gap-1.5">
              {page > 1 && (
                <Link
                  href={`/admin/orders?page=${page - 1}${statusFilter !== "all" ? `&status=${statusFilter}` : ""}`}
                  className="rounded-xl border px-3 py-2 text-sm font-medium hover:bg-gray-50 transition"
                >
                  ← السابق
                </Link>
              )}
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (page <= 3) {
                    pageNum = i + 1;
                  } else if (page >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = page - 2 + i;
                  }
                  return (
                    <Link
                      key={pageNum}
                      href={`/admin/orders?page=${pageNum}${statusFilter !== "all" ? `&status=${statusFilter}` : ""}`}
                      className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition ${
                        pageNum === page
                          ? "bg-black text-white"
                          : "border text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {pageNum}
                    </Link>
                  );
                })}
              </div>
              {page < totalPages && (
                <Link
                  href={`/admin/orders?page=${page + 1}${statusFilter !== "all" ? `&status=${statusFilter}` : ""}`}
                  className="rounded-xl border px-3 py-2 text-sm font-medium hover:bg-gray-50 transition"
                >
                  التالي →
                </Link>
              )}
            </div>
          </nav>
        )}
      </section>

      {/* Export Orders Modal */}
      <ExportOrdersModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        onExport={handleExport}
      />
    </>
  );
}