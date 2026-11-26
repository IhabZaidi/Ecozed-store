import { redirect } from "next/navigation";
import Link from "next/link";
import { desc, count, sql, and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { products, orders } from "@/lib/schema";
import { isAdmin } from "@/lib/auth";
import { setOrderStatus, deleteOrder } from "@/lib/admin-actions";
import { OrdersPageClient } from "./OrdersPageClient";

const ORDERS_PER_PAGE = 20;

export default async function AdminOrders({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin/login");

  const { page: pageParam, status: statusParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam || "1", 10));
  const statusFilter = statusParam || "all";

  // Fetch total count for pagination
  const [{ total: totalOrders }] = await db
    .select({ total: count() })
    .from(orders)
    .where(
      statusFilter === "all"
        ? undefined
        : sql`${orders.status} = ${statusFilter}`
    );

  // Fetch paginated orders
  const recentOrders = await db
    .select()
    .from(orders)
    .where(
      statusFilter === "all"
        ? undefined
        : sql`${orders.status} = ${statusFilter}`
    )
    .orderBy(desc(orders.id))
    .limit(ORDERS_PER_PAGE)
    .offset((page - 1) * ORDERS_PER_PAGE);

  const totalPages = Math.ceil(totalOrders / ORDERS_PER_PAGE);

  // Fetch order counts per status for filter badges
  const statusCounts = await db
    .select({
      status: orders.status,
      count: count(),
    })
    .from(orders)
    .groupBy(orders.status);

  const statusCountsMap = Object.fromEntries(statusCounts.map((s) => [s.status ?? "new", s.count]));

  // Fetch total order counts per product with same status filter
  const statusFilterWhere = statusFilter === "all"
    ? undefined
    : eq(orders.status, statusFilter);

  const productCounts = await db
    .select({
      productTitle: orders.productTitle,
      count: count(),
    })
    .from(orders)
    .where(statusFilterWhere)
    .groupBy(orders.productTitle);

  const productCountsMap = Object.fromEntries(productCounts.map((p) => [p.productTitle, p.count]));

  // Fetch products for filter
  const allProducts = await db.select().from(products).orderBy(desc(products.id)).limit(100);

  return (
    <main className="mx-auto max-w-6xl p-4 pb-16">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 pb-4 border-b">
        <div>
          <h1 className="text-2xl font-black tracking-tight">الطلبات</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            إدارة وعرض جميع الطلبات ({totalOrders} طلب)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin" className="rounded-xl border px-4 py-2 font-medium text-sm hover:bg-gray-50 transition">
            ← العودة للوحة
          </Link>
        </div>
      </header>

      {/* Orders Page Client Component with Export Modal */}
      <OrdersPageClient
        initialOrders={recentOrders}
        allProducts={allProducts}
        statusFilter={statusFilter}
        totalOrders={totalOrders}
        totalPages={totalPages}
        page={page}
        productCounts={productCountsMap}
        statusCountsMap={statusCountsMap}
      />
    </main>
  );
}