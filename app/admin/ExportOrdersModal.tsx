"use client";

import { useState, useEffect } from "react";
import { X, Calendar, Download, Clock, TrendingUp, Sun } from "lucide-react";

type DateRangeTemplate =
  | "today"
  | "2days"
  | "3days"
  | "week"
  | "all"
  | "custom";

interface ExportOrdersModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: (from?: string, to?: string) => void;
}

const TEMPLATES: { value: DateRangeTemplate; label: string; description: string; icon: React.ReactNode }[] = [
  { value: "today", label: "اليوم", description: "طلبات اليوم فقط", icon: <Sun className="w-5 h-5" /> },
  { value: "2days", label: "آخر يومين", description: "طلبات اليوم والأمس", icon: <Clock className="w-5 h-5" /> },
  { value: "3days", label: "آخر 3 أيام", description: "طلبات آخر 3 أيام", icon: <Clock className="w-5 h-5" /> },
  { value: "week", label: "آخر أسبوع", description: "طلبات آخر 7 أيام", icon: <TrendingUp className="w-5 h-5" /> },
  { value: "all", label: "جميع الطلبات", description: "كل الطلبات بدون تصفية", icon: <Download className="w-5 h-5" /> },
];

export function ExportOrdersModal({ isOpen, onClose, onExport }: ExportOrdersModalProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<DateRangeTemplate>("today");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [loading, setLoading] = useState(false);

  // Update custom date inputs when template changes
  useEffect(() => {
    if (selectedTemplate === "custom") return;

    const now = new Date();
    let fromDate: Date;
    let toDate = new Date();
    toDate.setHours(23, 59, 59, 999);

    switch (selectedTemplate) {
      case "today":
        fromDate = new Date();
        fromDate.setHours(0, 0, 0, 0);
        break;
      case "2days":
        fromDate = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
        fromDate.setHours(0, 0, 0, 0);
        break;
      case "3days":
        fromDate = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
        fromDate.setHours(0, 0, 0, 0);
        break;
      case "week":
        fromDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        fromDate.setHours(0, 0, 0, 0);
        break;
      case "all":
        setCustomFrom("");
        setCustomTo("");
        return;
    }

    setCustomFrom(fromDate.toISOString().slice(0, 10));
    setCustomTo(toDate.toISOString().slice(0, 10));
  }, [selectedTemplate]);

  const handleExport = async () => {
    setLoading(true);
    try {
      const from = customFrom || undefined;
      const to = customTo || undefined;
      onExport(from, to);
    } finally {
      setLoading(false);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-extrabold text-gray-900">تصدير الطلبات</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mb-6 text-sm text-gray-600">
          اختر نطاق التاريخ للتصدير، أو حدد نطاقاً مخصصاً:
        </p>

        {/* Template options */}
        <div className="space-y-2 mb-6">
          {TEMPLATES.map((template) => (
            <button
              key={template.value}
              type="button"
              onClick={() => setSelectedTemplate(template.value)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition ${
                selectedTemplate === template.value
                  ? "border-black bg-gray-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                selectedTemplate === template.value
                  ? "bg-black text-white"
                  : "bg-gray-100 text-gray-600"
              }`}>
                {template.icon}
              </span>
              <div className="flex-1 text-right">
                <p className="font-medium text-gray-900">{template.label}</p>
                <p className="text-xs text-gray-500">{template.description}</p>
              </div>
              {selectedTemplate === template.value && (
                <div className="w-5 h-5 rounded-full bg-black flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Custom date range */}
        {selectedTemplate === "custom" && (
          <div className="space-y-3 mb-6 p-4 rounded-xl bg-gray-50 border border-gray-200">
            <h4 className="font-medium text-gray-900">نطاق تاريخ مخصص</h4>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs text-gray-500">من</span>
                <input
                  type="date"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  max={new Date().toISOString().slice(0, 10)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-black focus:outline-none"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs text-gray-500">إلى</span>
                <input
                  type="date"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
                  max={new Date().toISOString().slice(0, 10)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-black focus:outline-none"
                />
              </label>
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border px-4 py-3 font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={loading}
            className="flex-1 rounded-xl bg-black px-4 py-3 font-medium text-white hover:bg-gray-900 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                جاري التصدير...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                تصدير
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}