import { redirect } from "next/navigation";
import Link from "next/link";
import { desc, count, sql, gte, lte, and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { products, orders } from "@/lib/schema";
import { isAdmin } from "@/lib/auth";
import { setOrderStatus, deleteOrder } from "@/lib/admin-actions";
import { ProductList } from "./ProductList";
import { OrdersList } from "./ProductList";
import AdminDashboardClient from "./AdminDashboardClient";

const STATUS_AR: Record<string, string> = {
  draft: "📝 مسودة",
  new: "🆕 جديد",
  confirmed: "✅ مؤكد",
  shipped: "🚚 تم الشحن",
  delivered: "📦 تم التوصيل",
  cancelled: "❌ ملغي",
};

const STATUS_COLOR: Record<string, string> = {
  draft: "bg-gray-100 text-gray-700",
  new: "bg-blue-50 text-blue-700",
  confirmed: "bg-green-50 text-green-700",
  shipped: "bg-amber-50 text-amber-700",
  delivered: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-700",
};

async function getDashboardStats(from: Date, to: Date, productId?: number) {
  const dateFilter = and(gte(orders.createdAt, from), lte(orders.createdAt, to));
  const productFilter = productId ? eq(orders.productId, productId) : undefined;
  const combinedFilter = productFilter ? and(dateFilter, productFilter) : dateFilter;

  const [productStats, orderStats] = await Promise.all([
    db
      .select({
        total: count(),
        active: sql<number>`count(*) filter (where ${products.active} = true)`,
        landing: sql<number>`count(*) filter (where ${products.pageType} = 'landing')`,
        product: sql<number>`count(*) filter (where ${products.pageType} = 'product')`,
      })
      .from(products),
    db
      .select({
        total: count(),
        today: sql<number>`count(*) filter (where date(${orders.createdAt}) = date(now()))`,
        revenue: sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.status} not in ('cancelled', 'draft')), 0)`,
        pending: sql<number>`count(*) filter (where ${orders.status} = 'new')`,
        confirmed: sql<number>`count(*) filter (where ${orders.status} = 'confirmed')`,
        shipped: sql<number>`count(*) filter (where ${orders.status} = 'shipped')`,
        delivered: sql<number>`count(*) filter (where ${orders.status} = 'delivered')`,
        cancelled: sql<number>`count(*) filter (where ${orders.status} = 'cancelled')`,
        draft: sql<number>`count(*) filter (where ${orders.status} = 'draft')`,
        revenueTotal: sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.status} not in ('cancelled', 'draft')), 0)`,
        revenueDelivered: sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.status} = 'delivered'), 0)`,
        avgOrderValue: sql<number>`coalesce(avg(${orders.total}) filter (where ${orders.status} not in ('cancelled', 'draft')), 0)`,
      })
      .from(orders)
      .where(combinedFilter),
  ]);

  const ordersData = orderStats[0];
  const totalOrders = ordersData.total || 0;
  const deliveredOrders = ordersData.delivered || 0;
  const cancelledOrders = ordersData.cancelled || 0;
  const confirmedOrders = ordersData.confirmed || 0;
  const shippedOrders = ordersData.shipped || 0;
  const revenueTotal = ordersData.revenueTotal || 0;
  const revenueDelivered = ordersData.revenueDelivered || 0;
  const avgOrderValue = ordersData.avgOrderValue || 0;

  // Calculate rates
  const fulfilledOrders = deliveredOrders + shippedOrders;
  const deliveryRate = totalOrders > 0 ? (deliveredOrders / totalOrders) * 100 : 0;
  const fulfillmentRate = totalOrders > 0 ? (fulfilledOrders / totalOrders) * 100 : 0;
  const cancellationRate = totalOrders > 0 ? (cancelledOrders / totalOrders) * 100 : 0;
  const confirmationRate = totalOrders > 0 ? (confirmedOrders / totalOrders) * 100 : 0;

  return {
    products: productStats[0],
    orders: {
      ...ordersData,
      revenue: revenueTotal,
      deliveryRate: Math.round(deliveryRate * 10) / 10,
      fulfillmentRate: Math.round(fulfillmentRate * 10) / 10,
      cancellationRate: Math.round(cancellationRate * 10) / 10,
      confirmationRate: Math.round(confirmationRate * 10) / 10,
      confirmedCount: confirmedOrders,
      shippedCount: shippedOrders,
      deliveredCount: deliveredOrders,
      cancelledCount: cancelledOrders,
      revenueDelivered,
      avgOrderValue: Math.round(avgOrderValue),
    },
  };
}

interface Stats {
  products: {
    total: number;
    active: number;
    landing: number;
    product: number;
  };
  orders: {
    total: number;
    today: number;
    revenue: number;
    pending: number;
    confirmed: number;
    shipped: number;
    delivered: number;
    cancelled: number;
    draft: number;
    revenueTotal: number;
    revenueDelivered: number;
    avgOrderValue: number;
    deliveryRate: number;
    fulfillmentRate: number;
    cancellationRate: number;
    confirmationRate: number;
    confirmedCount: number;
    shippedCount: number;
    deliveredCount: number;
    cancelledCount: number;
  };
}

async function getHomeProducts(): Promise<any[]> {
  return db
    .select()
    .from(products)
    .where(and(eq(products.active, true), eq(products.showOnHome, true)))
    .orderBy(products.id);
}

function getUniqueCategories(products: any[]) {
  const categories = products
    .map((p) => p.category?.trim())
    .filter((c): c is string => Boolean(c && c.trim().length > 0));
  return [...new Set(categories)].sort((a, b) => a.localeCompare(b, "ar"));
}

const STORE_NAME = process.env.STORE_NAME || "Ecozed Store";

async function getAllProductsForDropdown(): Promise<Array<{ id: number; title: string }>> {
  return db
    .select({ id: products.id, title: products.title })
    .from(products)
    .orderBy(products.title);
}

export default async function AdminHome({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string; tab?: string; productId?: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { from, to, tab, productId: productIdParam } = await searchParams;

  // Redirect to stats tab if no tab parameter is provided
  if (!tab) {
    redirect("/admin?tab=stats");
  }

  const productId = productIdParam ? parseInt(productIdParam, 10) : undefined;

  // Parse date range - default to last 30 days
  const defaultTo = new Date();
  const defaultFrom = new Date();
  defaultFrom.setDate(defaultFrom.getDate() - 30);

  const dateFrom = from ? new Date(from) : defaultFrom;
  const dateTo = to ? new Date(to) : defaultTo;
  dateTo.setHours(23, 59, 59, 999); // End of day

  // Build date filter for product counts
  const dateFilter = and(gte(orders.createdAt, dateFrom), lte(orders.createdAt, dateTo));
  const productFilter = productId ? eq(orders.productId, productId) : undefined;
  const combinedFilter = productFilter ? and(dateFilter, productFilter) : dateFilter;

  // Fetch data in parallel
  const [allProducts, allProductsForDropdown, recentOrders, stats, productCounts, dailyOrders] = await Promise.all([
    getHomeProducts(),
    getAllProductsForDropdown(),
    db.select().from(orders).orderBy(desc(orders.id)).limit(50),
    getDashboardStats(dateFrom, dateTo, productId),
    db
      .select({
        productTitle: orders.productTitle,
        count: count(),
      })
      .from(orders)
      .where(combinedFilter)
      .groupBy(orders.productTitle),
    db
      .select({
        date: sql<string>`date(${orders.createdAt})`,
        total: count(),
        revenue: sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.status} not in ('cancelled', 'draft')), 0)`,
        delivered: sql<number>`count(*) filter (where ${orders.status} = 'delivered')`,
        cancelled: sql<number>`count(*) filter (where ${orders.status} = 'cancelled')`,
        new: sql<number>`count(*) filter (where ${orders.status} = 'new')`,
      })
      .from(orders)
      .where(combinedFilter)
      .groupBy(sql`date(${orders.createdAt})`)
      .orderBy(sql`date(${orders.createdAt})`),
  ]);

  const productCountsMap = Object.fromEntries(productCounts.map((p) => [p.productTitle, p.count]));

  // Process daily orders for charts
  const dailyOrdersData = dailyOrders.map((d) => ({
    date: d.date,
    total: Number(d.total),
    revenue: Number(d.revenue),
    delivered: Number(d.delivered),
    cancelled: Number(d.cancelled),
    new: Number(d.new),
  }));

  const categories = getUniqueCategories(allProducts);

  // Compute alerts
  const lowStockProducts = allProducts.filter((p) => (p.stock ?? 100) > 0 && (p.stock ?? 100) < 10);
  const outOfStockProducts = allProducts.filter((p) => (p.stock ?? 100) <= 0);
  const pendingOrders = recentOrders.filter((o) => (o.status ?? "new") === "new");
  const inactiveProducts = allProducts.filter((p) => !p.active);

  return (
    <AdminDashboardClient
      tab={tab}
      allProducts={allProducts}
      allProductsForDropdown={allProductsForDropdown}
      recentOrders={recentOrders}
      stats={stats}
      categories={categories}
      lowStockProducts={lowStockProducts}
      outOfStockProducts={outOfStockProducts}
      pendingOrders={pendingOrders}
      inactiveProducts={inactiveProducts}
      STORE_NAME={STORE_NAME}
      productCounts={productCountsMap}
      dailyOrders={dailyOrdersData}
    />
  );
}