"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Menu, ChevronDown, ShoppingBag, Heart, Eye, X, Menu as MenuIcon, Plus, LogOut, Plus as PlusIcon, Trash2, Edit, Eye as EyeIcon } from "lucide-react";
import AdminSidebar from "./AdminSidebar";

interface AdminLayoutClientProps {
  children: React.ReactNode;
}

export default function AdminLayoutClient({
  children,
}: AdminLayoutClientProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(0);
  const headerRef = useRef<HTMLHeaderElement>(null);
  const pathname = usePathname();

  // Check mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Measure header height
  useEffect(() => {
    if (headerRef.current) {
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.target === headerRef.current) {
            setHeaderHeight(entry.contentRect.height);
          }
        }
      });
      observer.observe(headerRef.current);
      return () => observer.disconnect();
    }
  }, []);

  const handleClose = useCallback(() => {
    setIsSidebarOpen(false);
  }, []);

  const handleToggle = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  const handleNavClick = useCallback(() => {
    if (window.innerWidth < 1024) {
      setTimeout(() => setIsSidebarOpen(false), 100);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-row">
      <AdminSidebar
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(prev => !prev)}
        headerRef={headerRef}
      />

      <div className="lg:ml-72 min-h-screen bg-gray-50 flex-1">
        <div className="p-4 pb-16 w-full">
          {children}
        </div>
      </div>
    </div>
  );
}