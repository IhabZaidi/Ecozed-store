"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Search, Menu, ChevronDown, ShoppingBag, Heart, Eye, X, Menu as MenuIcon, Plus, LogOut, Plus as PlusIcon, Trash2, Edit, Eye as EyeIcon } from "lucide-react";
import AdminSidebar from "./AdminSidebar";
import { ProductList } from "./ProductList";
import { OrdersList } from "./ProductList";

// Declare global DOM types that are not exported from 'react' but available globally with "dom" in tsconfig lib
declare global {
  interface HTMLHeaderElement extends HTMLElement {}
  interface HTMLAsideElement extends HTMLElement {}
}

interface AdminDashboardClientProps {
  initialFrom?: string;
  initialTo?: string;
  initialProductId?: number;
  allProducts: any[];
  allProductsForDropdown: Array<{ id: number; title: string }>;
  recentOrders: any[];
  stats: any;
  categories: string[];
  lowStockProducts: any[];
  outOfStockProducts: any[];
  pendingOrders: any[];
  inactiveProducts: any[];
  STORE_NAME: string;
}

export default function AdminDashboardClient({
  initialFrom,
  initialTo,
  initialProductId,
  allProducts,
  allProductsForDropdown,
  recentOrders,
  stats,
  categories,
  lowStockProducts,
  outOfStockProducts,
  pendingOrders,
  inactiveProducts,
  STORE_NAME,
}: AdminDashboardClientProps) {
  const [from, setFrom] = useState(initialFrom || "");
  const [to, setTo] = useState(initialTo || "");
  const [productId, setProductId] = useState<string>(initialProductId ? String(initialProductId) : "");
  const [loading, setLoading] = useState(false);
  const headerRef = useRef<HTMLHeaderElement>(null);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleDateChange = () => {
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (productId) params.set("productId", productId);
    window.location.search = params.toString();
  };

  const handleReset = () => {
    setFrom("");
    setTo("");
    setProductId("");
    window.location.search = "";
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Main Content */}
      <main className="flex-1 min-h-screen bg-gray-50 lg:ml-0 flex flex-col">

        {/* Date Range Filter */}
        <form className="mb-6 flex flex-col sm:flex-row gap-3 items-end" method="GET">
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto flex-1">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <span>من:</span>
              <input
                type="date"
                name="from"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-black focus:outline-none"
                required
              />
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <span>إلى:</span>
              <input
                type="date"
                name="to"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-black focus:outline-none"
                required
              />
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <span>المنتج:</span>
              <select
                name="productId"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-black focus:outline-none"
              >
                <option value="">جميع المنتجات</option>
                {allProductsForDropdown.map((p) => (
                  <option key={p.id} value={String(p.id)}>
                    {p.title}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button
            type="submit"
            className="whitespace-nowrap rounded-xl bg-black px-6 py-3 font-bold text-white hover:bg-gray-900 transition-colors"
          >
            تصفية
          </button>
        </form>

        {/* Stats Cards */}
        <StatsCards stats={stats} />

        {/* Products Grid */}
        <section aria-label="المنتجات">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <h2 className="text-xl font-black text-gray-900">منتجاتنا</h2>
            <Link
              href="/admin/products/new"
              className="self-center whitespace-nowrap rounded-xl bg-black px-6 py-3 font-bold text-white hover:bg-gray-900 transition-colors"
            >
              + منتج جديد
            </Link>
          </div>
          <ProductList products={allProducts} siteUrl={process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"} />
        </section>

        {/* Recent Orders */}
        <section aria-label="أحدث الطلبات">
          <h2 className="text-xl font-black text-gray-900 mb-4">أحدث الطلبات</h2>
          <OrdersList orders={recentOrders} products={allProducts} />
        </section>
      </main>
    </div>
  );
}

// Stats Cards Component
function StatsCards({ stats }: { stats: any }) {
  const o = stats.orders;
  const cards = [
    {
      label: "إجمالي الطلبات",
      value: o.total,
      subtitle: `${o.today} اليوم • ${o.pending} قيد الانتظار`,
      icon: "📋",
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      label: "الإيرادات (دج)",
      value: o.revenue.toLocaleString("ar-DZ"),
      subtitle: `${o.revenueDelivered.toLocaleString("ar-DZ")} دج تم توصيلها`,
      icon: "💰",
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "معدل التوصيل",
      value: `${o.deliveryRate}%`,
      subtitle: `${o.deliveredCount} تم توصيلها من ${o.total}`,
      icon: "🚚",
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "معدل الإلغاء",
      value: `${o.cancellationRate}%`,
      subtitle: `${o.cancelledCount} ملغية من ${o.total}`,
      icon: "❌",
      color: "text-red-600",
      bg: "bg-red-50",
    },
    {
      label: "متوسط قيمة الطلب",
      value: `${o.avgOrderValue.toLocaleString("ar-DZ")} دج`,
      subtitle: "باستثناء الملغاة والمسودات",
      icon: "📊",
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "إجمالي المنتجات",
      value: stats.products.total,
      subtitle: `${stats.products.active} نشط • ${stats.products.landing} هبوط • ${stats.products.product} منتج`,
      icon: "📦",
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 mb-6" role="region" aria-label="إحصائيات سريعة">
      {cards.map((card, i) => (
        <article
          key={i}
          className="rounded-2xl border bg-white p-4 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{card.label}</p>
              <p className="mt-1 text-3xl font-black tracking-tight">{card.value}</p>
              <p className="mt-1 text-xs text-gray-400">{card.subtitle}</p>
            </div>
            <span className={`${card.bg} ${card.color} rounded-xl p-3 text-2xl`}>{card.icon}</span>
          </div>
        </article>
      ))}
    </div>
  );
}

function QuickActions() {
  const actions = [
    { label: "منتج جديد", href: "/admin/products/new", icon: "➕", color: "bg-black text-white" },
    { label: "الطلبات", href: "/admin/orders", icon: "📋", color: "bg-blue-50 text-blue-700 hover:bg-blue-100" },
    { label: "الإعدادات", href: "/admin/settings", icon: "⚙️", color: "bg-gray-50 text-gray-700 hover:bg-gray-100" },
    { label: "تصدير الطلبات", href: "/api/admin/orders/export", icon: "⬇️", color: "bg-green-50 text-green-700 hover:bg-green-100" },
  ];

  return (
    <div className="mb-6" role="region" aria-label="إجراءات سريعة">
      <h3 className="text-sm font-bold text-gray-900 mb-3">إجراءات سريعة</h3>
      <div className="flex flex-wrap gap-2">
        {actions.map((action, i) => (
          <Link
            key={i}
            href={action.href}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium ${action.color} transition`}
          >
            <span>{action.icon}</span>
            <span>{action.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function SectionHeader({
  title,
  count,
  action,
}: {
  title: string;
  count: number;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
      <div>
        <h2 className="text-lg font-extrabold flex items-center gap-2">
          {title}
          <span className="text-sm font-normal text-gray-500">({count})</span>
        </h2>
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}

function LogoutBtn() {
  return (
    <form action="/admin/logout">
      <button className="rounded-xl border px-4 py-2 font-medium text-sm hover:bg-gray-50 transition">
        خروج
      </button>
    </form>
  );
}