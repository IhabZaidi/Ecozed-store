"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingBag,
  Package,
  Settings,
  ChevronLeft,
  ChevronRight,
  BarChart2,
  Plus,
  LogOut,
  X,
  Menu,
} from "lucide-react";

// Declare global DOM types that are not exported from 'react' but available globally with "dom" in tsconfig lib
declare global {
  interface HTMLHeaderElement extends HTMLElement {}
  interface HTMLAsideElement extends HTMLElement {}
}

interface AdminSidebarProps {
  isOpen?: boolean;
  onToggle?: () => void;
  headerRef?: React.RefObject<HTMLHeaderElement | null>;
}

const navigationItems = [
  {
    icon: BarChart2,
    label: "الإحصائيات",
    href: "/admin?tab=stats",
    badge: null,
  },
  {
    icon: ShoppingBag,
    label: "الطلبات",
    href: "/admin/orders",
    badge: null,
  },
  {
    icon: Package,
    label: "المنتجات",
    href: "/admin/products",
    badge: null,
  },
  {
    icon: Settings,
    label: "الإعدادات",
    href: "/admin/settings",
    badge: null,
  },
];

export default function AdminSidebar({
  isOpen: controlledIsOpen,
  onToggle: controlledOnToggle,
  headerRef
}: AdminSidebarProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(0);
  const pathname = usePathname();
  const sidebarRef = useRef<HTMLAsideElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Check mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Measure header height using the passed headerRef
  useEffect(() => {
    if (!headerRef) return;
    const headerElement = headerRef.current;

    // Initial measurement
    if (headerElement) {
      setHeaderHeight(headerElement.offsetHeight);
    }

    // Watch for changes
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === headerRef.current) {
          setHeaderHeight(entry.contentRect.height);
        }
      }
    });
    if (headerRef.current) {
      observer.observe(headerRef.current);
    }
    return () => observer.disconnect();
  }, [headerRef]);

  const isOpenValue = true;
  const setIsOpenValue = (prev: boolean | ((prev: boolean) => boolean)) => {
    if (typeof prev === "function") {
      setIsOpen((prev: boolean) => !prev);
    } else {
      setIsOpen(prev);
    }
  };

  // SSR-safe isActive function using pathname from usePathname
  const isActive = useCallback((href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  }, [pathname]);

  // Handle keyboard navigation and Escape key
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;

      if (event.key === "Escape") {
        event.preventDefault();
        handleClose();
      }

      // Trap focus in sidebar on mobile
      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        if (event.key === "Tab") {
          const sidebar = document.querySelector('aside[aria-label="لوحة التنقل الجانبية"]');
          if (!sidebar) return;

          const focusableElements = sidebar.querySelectorAll(
            'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
          );
          const firstElement = sidebar.querySelector('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
          const lastElement = sidebar.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
          const lastFocusable = lastElement[lastElement.length - 1] as HTMLElement;

          if (event.shiftKey && document.activeElement === firstElement) {
            event.preventDefault();
            (lastElement[lastElement.length - 1] as HTMLElement)?.focus();
          } else if (!event.shiftKey && document.activeElement === lastFocusable) {
            event.preventDefault();
            (firstElement as HTMLElement)?.focus();
          }
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && typeof window !== "undefined" && window.innerWidth < 1024) {
      // Store previous focus
      previousFocusRef.current = document.activeElement as HTMLElement;
      // Focus the sidebar
      setTimeout(() => {
        const sidebar = document.querySelector('aside[aria-label="لوحة التنقل الجانبية"]');
        const firstFocusable = sidebar?.querySelector('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])') as HTMLElement;
        firstFocusable?.focus();
      }, 100);
    } else {
      // Restore focus when closing
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
    }
  }, [isOpen]);

  // Event handlers
  const handleClose = () => {
    setIsOpen(false);
  };

  const handleToggle = () => {
    setIsOpen((prev: boolean) => !prev);
  };

  const handleNavClick = () => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      // On mobile, close sidebar after navigation
      setTimeout(() => setIsOpen(false), 100);
    }
  };

  // Check if reduced motion is preferred
  const prefersReducedMotion = typeof window !== "undefined"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

  const sidebarTransition = prefersReducedMotion
    ? "transition-none"
    : "transition-transform duration-300 ease-in-out";

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={handleClose}
          aria-hidden="true"
          role="presentation"
        />
      )}

      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        className={`
          lg:sticky lg:self-start lg:top-[var(--header-height)] z-50
          w-72 bg-white border-l border-l-gray-200 shadow
          ${sidebarTransition}
          ${isOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"}
          flex flex-col
          lg:h-full
          min-h-full
          fixed inset-y-0 right-0 lg:static lg:inset-auto
        `}
        style={{
          '--header-height': `${headerHeight}px`
        } as React.CSSProperties}
        aria-label="لوحة التنقل الجانبية"
        role="navigation"
      >
        {/* Sidebar Header - Sticky on mobile */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50 sticky top-0 z-10 bg-white/95 backdrop-blur-sm">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-black flex items-center justify-center">
              <span className="text-white text-sm font-bold">E</span>
            </span>
            لوحة التحكم
          </h2>
          <button
            onClick={handleClose}
            className="lg:hidden p-2 rounded-xl hover:bg-gray-100 transition-colors"
            aria-label="إغلاق القائمة"
            type="button"
          >
            <X className="w-5 h-5 text-gray-600" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1 overflow-y-auto flex-1" aria-label="التنقل الرئيسي">
          {navigationItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200
                  ${active
                    ? "bg-black text-white shadow-lg"
                    : "text-gray-700 hover:bg-gray-100 hover:text-black"}
                  group
                `}
                onClick={() => {
                  if (typeof window !== "undefined" && window.innerWidth < 1024) {
                    // Close sidebar on mobile after navigation
                    setTimeout(() => setIsOpen(false), 100);
                  }
                }}
                aria-current={active ? "page" : undefined}
              >
                <span
                  className={`
                    w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200
                    ${active
                      ? "bg-white/20 text-white"
                      : "bg-gray-100 text-gray-600 group-hover:bg-gray-200 group-hover:text-black"}
                  `}
                  aria-hidden="true"
                >
                  <item.icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{item.label}</p>
                  {item.badge && (
                    <span className="text-xs text-gray-500 group-hover:text-gray-400">
                      {item.badge}
                    </span>
                  )}
                </div>
                {item.badge && !active && (
                  <span className="w-5 h-5 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center" aria-label={`${item.badge} تنبيهات`}>
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50 mt-auto flex-shrink-0">
          <Link
            href="/admin/logout"
            className="flex items-center gap-3 px-3 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-colors w-full"
          >
            <span className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center" aria-hidden="true">
              <LogOut className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-medium">تسجيل الخروج</span>
          </Link>
        </div>
      </aside>

      {/* Toggle Button for Mobile */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 lg:hidden w-14 h-14 rounded-2xl bg-black text-white shadow-xl flex items-center justify-center hover:bg-gray-900 transition-all"
          aria-label="فتح القائمة"
          aria-expanded="false"
          type="button"
        >
          <Menu className="w-7 h-7" aria-hidden="true" />
        </button>
      )}

      {/* Keyboard hint for screen readers */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {isOpen && "القائمة الجانبية مفتوحة. اضغط Escape للإغلاق."}
      </div>
    </>
  );
}