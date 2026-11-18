import { redirect } from "next/navigation";
import Link from "next/link";
import { desc, count, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { products } from "@/lib/schema";
import { isAdmin } from "@/lib/auth";
import { deleteProduct } from "@/lib/admin-actions";
import { ProductList } from "../ProductList";

const PRODUCTS_PER_PAGE = 20;

export default async function AdminProducts({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string; type?: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin/login");

  const { page: pageParam, status: statusParam, type: typeParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam || "1", 10));
  const statusFilter = statusParam || "all";
  const typeFilter = typeParam || "all";

  // Build where conditions
  const whereConditions = [];
  if (statusFilter === "active") {
    whereConditions.push(sql`${products.active} = true`);
  } else if (statusFilter === "inactive") {
    whereConditions.push(sql`${products.active} = false`);
  }
  if (typeFilter === "landing") {
    whereConditions.push(sql`${products.pageType} = 'landing'`);
  } else if (typeFilter === "product") {
    whereConditions.push(sql`${products.pageType} = 'product'`);
  }

  const whereClause = whereConditions.length > 0 ? sql`${sql.join(whereConditions, sql` AND `)}` : undefined;

  // Fetch total count for pagination
  const [{ total: totalProducts }] = await db
    .select({ total: count() })
    .from(products)
    .where(whereClause);

  // Fetch paginated products
  const productsList = await db
    .select()
    .from(products)
    .where(whereClause)
    .orderBy(desc(products.id))
    .limit(PRODUCTS_PER_PAGE)
    .offset((page - 1) * PRODUCTS_PER_PAGE);

  const totalPages = Math.ceil(totalProducts / PRODUCTS_PER_PAGE);

  const STATUS_AR: Record<string, string> = {
    all: "الكل",
    active: "نشط",
    inactive: "غير نشط",
  };

  const TYPE_AR: Record<string, string> = {
    all: "الكل",
    landing: "صفحات هبوط",
    product: "صفحات منتج",
  };

  const STATUS_COLOR: Record<string, string> = {
    all: "bg-gray-100 text-gray-700",
    active: "bg-green-50 text-green-700",
    inactive: "bg-red-50 text-red-700",
  };

  const TYPE_COLOR: Record<string, string> = {
    all: "bg-gray-100 text-gray-700",
    landing: "bg-blue-50 text-blue-700",
    product: "bg-purple-50 text-purple-700",
  };

  return (
    <main className="mx-auto max-w-6xl p-4 pb-16">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 pb-4 border-b">
        <div>
          <h1 className="text-2xl font-black tracking-tight">المنتجات</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            إدارة وعرض جميع المنتجات ({totalProducts} منتج)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/products/new" className="rounded-xl bg-black px-4 py-2 font-medium text-white text-sm hover:bg-gray-900 transition">
            + منتج جديد
          </Link>
          <Link href="/admin" className="rounded-xl border px-4 py-2 font-medium text-sm hover:bg-gray-50 transition">
            ← العودة للوحة
          </Link>
        </div>
      </header>

      {/* Status Filter */}
      <div className="mb-4 flex flex-wrap gap-1.5" role="group" aria-label="تصفية حسب الحالة">
        <Link
          href={`/admin/products?status=all&type=${typeFilter}`}
          className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
            statusFilter === "all"
              ? "bg-black text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          الكل ({totalProducts})
        </Link>
        {Object.entries(STATUS_AR).map(([key, label]) => {
          if (key === "all") return null;
          return (
            <Link
              key={key}
              href={`/admin/products?status=${key}&type=${typeFilter}`}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                statusFilter === key
                  ? "bg-black text-white"
                  : STATUS_COLOR[key] + " hover:opacity-80"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </div>

      {/* Type Filter */}
      <div className="mb-4 flex flex-wrap gap-1.5" role="group" aria-label="تصفية حسب النوع">
        <Link
          href={`/admin/products?status=${statusFilter}&type=all`}
          className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
            typeFilter === "all"
              ? "bg-black text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          الكل
        </Link>
        {Object.entries(TYPE_AR).map(([key, label]) => {
          if (key === "all") return null;
          return (
            <Link
              key={key}
              href={`/admin/products?status=${statusFilter}&type=${key}`}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                typeFilter === key
                  ? "bg-black text-white"
                  : TYPE_COLOR[key] + " hover:opacity-80"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </div>

      {/* Products List */}
      <section>
        <ProductList products={productsList as any} siteUrl={process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"} />

        {/* Pagination */}
        {totalPages > 1 && (
          <nav className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3" aria-label="تنقل الصفحات">
            <p className="text-sm text-gray-500">
              صفحة {page} من {totalPages} — إجمالي {totalProducts} منتج
            </p>
            <div className="flex items-center gap-1.5">
              {page > 1 && (
                <Link
                  href={`/admin/products?page=${page - 1}${statusFilter !== "all" ? `&status=${statusFilter}` : ""}${typeFilter !== "all" ? `&type=${typeFilter}` : ""}`}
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
                      href={`/admin/products?page=${pageNum}${statusFilter !== "all" ? `&status=${statusFilter}` : ""}${typeFilter !== "all" ? `&type=${typeFilter}` : ""}`}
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
                  href={`/admin/products?page=${page + 1}${statusFilter !== "all" ? `&status=${statusFilter}` : ""}${typeFilter !== "all" ? `&type=${typeFilter}` : ""}`}
                  className="rounded-xl border px-3 py-2 text-sm font-medium hover:bg-gray-50 transition"
                >
                  التالي →
                </Link>
              )}
            </div>
          </nav>
        )}
      </section>
    </main>
  );
}