"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Search, Menu, ChevronDown, ShoppingBag, Heart, Eye, X, Menu as MenuIcon, Plus, LogOut, Plus as PlusIcon, Trash2, Edit, Eye as EyeIcon } from "lucide-react";
import AdminSidebar from "./AdminSidebar";
import { ProductList } from "./ProductList";
import { OrdersList } from "./ProductList";
import { ExportOrdersModal } from "./ExportOrdersModal";

// Declare global DOM types that are not exported from 'react' but available globally with "dom" in tsconfig lib
declare global {
  interface HTMLHeaderElement extends HTMLElement {}
  interface HTMLAsideElement extends HTMLElement {}
}

interface AdminDashboardClientProps {
  tab?: string;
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
  productCounts?: Record<string, number>;
  dailyOrders?: Array<{
    date: string;
    total: number;
    revenue: number;
    delivered: number;
    cancelled: number;
    new: number;
  }>;
}

export default function AdminDashboardClient({
  tab,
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
  productCounts,
  dailyOrders,
}: AdminDashboardClientProps) {
  const [loading, setLoading] = useState(false);
  const headerRef = useRef<HTMLHeaderElement>(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  const handleExport = (from?: string, to?: string) => {
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    window.location.href = `/api/admin/orders/export?${params.toString()}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Main Content */}
      <main className="flex-1 min-h-screen bg-gray-50 lg:ml-0 flex flex-col">

        {/* Stats Cards */}
        <StatsCards stats={stats} />

        {/* Quick Actions - hidden on stats tab */}
        {tab !== 'stats' && (
          <QuickActions onExportClick={() => setExportModalOpen(true)} />
        )}

        {/* Products Grid - hidden on stats tab */}
        {tab !== 'stats' && (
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
        )}

        {/* Stats Dashboard - only on stats tab */}
        {tab === 'stats' && (
          <StatsDashboard dailyOrders={dailyOrders || []} stats={stats} />
        )}

        {/* Recent Orders - hidden on stats tab */}
        {tab !== 'stats' && (
          <section aria-label="أحدث الطلبات">
            <h2 className="text-xl font-black text-gray-900 mb-4">أحدث الطلبات</h2>
            <OrdersList orders={recentOrders} products={allProducts} productCounts={productCounts} />
          </section>
        )}
      </main>

      {/* Export Orders Modal */}
      <ExportOrdersModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        onExport={handleExport}
      />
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

function QuickActions({ onExportClick }: { onExportClick: () => void }) {
  const actions = [
    { label: "منتج جديد", href: "/admin/products/new", icon: "➕", color: "bg-black text-white" },
    { label: "الطلبات", href: "/admin/orders", icon: "📋", color: "bg-blue-50 text-blue-700 hover:bg-blue-100" },
    { label: "الإعدادات", href: "/admin/settings", icon: "⚙️", color: "bg-gray-50 text-gray-700 hover:bg-gray-100" },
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
        <button
          type="button"
          onClick={onExportClick}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-green-50 text-green-700 hover:bg-green-100 transition"
        >
          <span>⬇️</span>
          <span>تصدير الطلبات</span>
        </button>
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

// Stats Dashboard Component - shown on stats tab
function StatsDashboard({
  dailyOrders,
  stats,
}: {
  dailyOrders: Array<{
    date: string;
    total: number;
    revenue: number;
    delivered: number;
    cancelled: number;
    new: number;
  }>;
  stats: any;
}) {
  const o = stats.orders;
  const orders = dailyOrders || [];

  // Calculate metrics
  const daysWithData = orders.length;
  const totalOrdersInPeriod = orders.reduce((sum, d) => sum + d.total, 0);
  const avgDailyOrders = daysWithData > 0 ? (totalOrdersInPeriod / daysWithData).toFixed(1) : "0";
  const totalRevenue = orders.reduce((sum, d) => sum + d.revenue, 0);
  const avgDailyRevenue = daysWithData > 0 ? (totalRevenue / daysWithData).toFixed(0) : "0";
  const totalDelivered = orders.reduce((sum, d) => sum + d.delivered, 0);
  const totalCancelled = orders.reduce((sum, d) => sum + d.cancelled, 0);
  const avgDailyNew = daysWithData > 0 ? (orders.reduce((sum, d) => sum + d.new, 0) / daysWithData).toFixed(1) : "0";

  // Prepare chart data - last 30 days max for display
  const chartData = orders.slice(-30);
  const maxOrders = Math.max(...chartData.map((d) => d.total), 1);
  const maxRevenue = Math.max(...chartData.map((d) => d.revenue), 1);

  const chartWidth = "100%";
  const chartHeight = 200;
  const padding = 40;

  return (
    <section className="space-y-6" aria-label="لوحة إحصائيات الأعمال">
      {/* Summary Metrics Row */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <MetricCard
          label="متوسط الطلبات اليومية"
          value={avgDailyOrders}
          subtitle={`${daysWithData} يوم من البيانات`}
          icon="📈"
          color="text-blue-600"
          bg="bg-blue-50"
        />
        <MetricCard
          label="متوسط الإيرادات اليومية"
          value={`${Number(avgDailyRevenue).toLocaleString("ar-DZ")} دج`}
          subtitle={`إجمالي ${totalRevenue.toLocaleString("ar-DZ")} دج`}
          icon="💰"
          color="text-amber-600"
          bg="bg-amber-50"
        />
        <MetricCard
          label="إجمالي الطلبات المكتملة"
          value={totalDelivered.toLocaleString("ar-DZ")}
          subtitle={`معدل ${daysWithData > 0 ? ((totalDelivered / totalOrdersInPeriod) * 100).toFixed(1) : "0"}%`}
          icon="✅"
          color="text-emerald-600"
          bg="bg-emerald-50"
        />
        <MetricCard
          label="متوسط الطلبات الجديدة يومياً"
          value={avgDailyNew}
          subtitle={`${totalCancelled.toLocaleString("ar-DZ")} ملغية إجمالاً`}
          icon="🆕"
          color="text-blue-600"
          bg="bg-blue-50"
        />
      </div>

      {/* Orders Flow Chart */}
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900 mb-4">تدفق الطلبات - آخر 30 يوماً</h3>
        <div className="h-64 relative">
          {/* Orders Line Chart */}
          <OrdersFlowChart data={chartData} maxValue={maxOrders} color="#3b82f6" label="إجمالي الطلبات" />
          {/* Revenue Line Chart */}
          <RevenueFlowChart data={chartData} maxValue={maxRevenue} color="#f59e0b" label="الإيرادات (دج)" />
        </div>
        <div className="flex items-center justify-center gap-6 mt-4 text-sm text-gray-500">
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-blue-500" /> إجمالي الطلبات</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-amber-500" /> الإيرادات</span>
        </div>
      </div>

      {/* Status Distribution */}
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900 mb-4">توزيع حالة الطلبات</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatusStatCard label="جديد" value={o.new} total={o.total} color="bg-blue-50 text-blue-700" icon="🆕" />
          <StatusStatCard label="مؤكد" value={o.confirmed} total={o.total} color="bg-green-50 text-green-700" icon="✅" />
          <StatusStatCard label="تم الشحن" value={o.shipped} total={o.total} color="bg-amber-50 text-amber-700" icon="🚚" />
          <StatusStatCard label="تم التوصيل" value={o.delivered} total={o.total} color="bg-emerald-50 text-emerald-700" icon="📦" />
          <StatusStatCard label="ملغي" value={o.cancelled} total={o.total} color="bg-red-50 text-red-700" icon="❌" />
          <StatusStatCard label="مسودة" value={o.draft} total={o.total} color="bg-gray-50 text-gray-700" icon="📝" />
        </div>
      </div>

      {/* Conversion Funnel */}
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900 mb-4">قمع التحويل</h3>
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <FunnelStep label="جديد" value={o.new} total={o.total} color="bg-blue-500" />
          <span className="text-gray-400">→</span>
          <FunnelStep label="مؤكد" value={o.confirmed} total={o.new || 1} color="bg-green-500" />
          <span className="text-gray-400">→</span>
          <FunnelStep label="تم الشحن" value={o.shipped} total={o.confirmed || 1} color="bg-amber-500" />
          <span className="text-gray-400">→</span>
          <FunnelStep label="تم التوصيل" value={o.delivered} total={o.shipped || 1} color="bg-emerald-500" />
        </div>
      </div>
    </section>
  );
}

// Helper Components
function MetricCard({
  label,
  value,
  subtitle,
  icon,
  color,
  bg,
}: {
  label: string;
  value: string;
  subtitle: string;
  icon: string;
  color: string;
  bg: string;
}) {
  return (
    <article className="rounded-2xl border bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
          <p className="mt-1 text-3xl font-black tracking-tight">{value}</p>
          <p className="mt-1 text-xs text-gray-400">{subtitle}</p>
        </div>
        <span className={`${bg} ${color} rounded-xl p-3 text-2xl`}>{icon}</span>
      </div>
    </article>
  );
}

function StatusStatCard({
  label,
  value,
  total,
  color,
  icon,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
  icon: string;
}) {
  const v = value ?? 0;
  const t = total ?? 0;
  const percentage = t > 0 ? ((v / t) * 100).toFixed(1) : "0";
  return (
    <div className={`rounded-xl ${color} p-4`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xl">{icon}</span>
        <span className="font-bold text-gray-900">{label}</span>
      </div>
      <div className="text-2xl font-black text-gray-900">{v.toLocaleString("ar-DZ")}</div>
      <div className="text-xs text-gray-500 mt-1">{percentage}% من الإجمالي</div>
    </div>
  );
}

function FunnelStep({
  label,
  value,
  total,
  color,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
}) {
  const v = value ?? 0;
  const t = total ?? 0;
  const percentage = t > 0 ? ((v / t) * 100).toFixed(1) : "0";
  return (
    <div className="flex-1 min-w-[120px] text-center p-4 rounded-xl bg-gray-50">
      <div className="w-16 h-16 rounded-full mx-auto mb-2 flex items-center justify-center" style={{ backgroundColor: color }}>
        <span className="text-2xl font-black text-white">{percentage}%</span>
      </div>
      <div className="text-lg font-bold text-gray-900">{v.toLocaleString("ar-DZ")}</div>
      <div className="text-xs text-gray-500">{label}</div>
    </div>
  );
}

// Orders Flow Chart - SVG based
function OrdersFlowChart({
  data,
  maxValue,
  color,
  label,
}: {
  data: Array<{ date: string; total: number }>;
  maxValue: number;
  color: string;
  label: string;
}) {
  if (data.length === 0) return <div className="text-center text-gray-500 py-8">لا توجد بيانات</div>;

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - (d.total / maxValue) * 80; // 80% height, 10% top padding
    return `${x}%,${y}%`;
  }).join(" ");

  return (
    <svg className="absolute inset-0" viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <linearGradient id="ordersGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Area */}
      <path
        d={`M${points} L100%,100% L0%,100% Z`}
        fill="url(#ordersGradient)"
      />
      {/* Line */}
      <path
        d={`M${points}`}
        stroke={color}
        strokeWidth="0.8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Points */}
      {data.map((d, i) => {
        const x = (i / (data.length - 1)) * 100;
        const y = 100 - (d.total / maxValue) * 80;
        return (
          <circle
            key={i}
            cx={`${x}%`}
            cy={`${y}%`}
            r="2"
            fill={color}
            stroke="white"
            strokeWidth="0.5"
          />
        );
      })}
    </svg>
  );
}

// Revenue Flow Chart - SVG based
function RevenueFlowChart({
  data,
  maxValue,
  color,
  label,
}: {
  data: Array<{ date: string; revenue: number }>;
  maxValue: number;
  color: string;
  label: string;
}) {
  if (data.length === 0) return <div className="text-center text-gray-500 py-8">لا توجد بيانات</div>;

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - (d.revenue / maxValue) * 80;
    return `${x}%,${y}%`;
  }).join(" ");

  return (
    <svg className="absolute inset-0" viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Area */}
      <path
        d={`M${points} L100%,100% L0%,100% Z`}
        fill="url(#revenueGradient)"
      />
      {/* Line */}
      <path
        d={`M${points}`}
        stroke={color}
        strokeWidth="0.8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Points */}
      {data.map((d, i) => {
        const x = (i / (data.length - 1)) * 100;
        const y = 100 - (d.revenue / maxValue) * 80;
        return (
          <circle
            key={i}
            cx={`${x}%`}
            cy={`${y}%`}
            r="2"
            fill={color}
            stroke="white"
            strokeWidth="0.5"
          />
        );
      })}
    </svg>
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