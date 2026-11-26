"use client";

import { useState } from "react";
import type { ProductOffer } from "@/lib/schema";

type Row = { qty: string; price: string; label: string; perPiece: boolean };

function toRows(offers: ProductOffer[] | null | undefined): Row[] {
  if (!offers || offers.length === 0) return [{ qty: "1", price: "", label: "", perPiece: false }];
  return offers
    .slice(0, 10)
    .map((o) => ({ qty: String(o.qty), price: String(o.price), label: o.label ?? "", perPiece: o.perPiece ?? false }));
}

export function PricingFields({
  initialMode,
  initialOffers,
  basePriceHint,
}: {
  initialMode?: string | null;
  initialOffers?: ProductOffer[] | null;
  basePriceHint?: string;
}) {
  const [mode, setMode] = useState(initialMode === "offers" ? "offers" : "qty");
  const [rows, setRows] = useState<Row[]>(() => toRows(initialOffers));

  function setRow(i: number, patch: Partial<Row>) {
    setRows((prev) => prev.map((r, x) => (x === i ? { ...r, ...patch } : r)));
  }

  const offersJson = JSON.stringify(
    rows
      .map((r) => ({
        qty: Math.round(Number(r.qty)),
        price: Math.round(Number(r.price)),
        ...(r.label.trim() ? { label: r.label.trim().slice(0, 40) } : {}),
        ...(r.perPiece ? { perPiece: true } : {}),
      }))
      .filter((o) => o.qty >= 1 && o.qty <= 1000 && o.price >= 10)
  );

  return (
    <div className="space-y-4">
      <fieldset className="rounded-2xl border border-gray-200 bg-white p-4 space-y-3">
        <legend className="text-sm font-bold text-gray-900">طريقة البيع *</legend>

        <label className="flex items-center gap-2 py-2">
          <input
            type="radio"
            name="pricingMode"
            value="qty"
            checked={mode === "qty"}
            onChange={() => setMode("qty")}
            className="h-5 w-5 accent-black"
          />
          <span className="font-medium">📦 بالكمية</span>
          <span className="text-sm text-gray-500">— الزبون يختار العدد × سعر الوحدة</span>
        </label>

        <label className="flex items-center gap-2 py-2">
          <input
            type="radio"
            name="pricingMode"
            value="offers"
            checked={mode === "offers"}
            onChange={() => setMode("offers")}
            className="h-5 w-5 accent-black"
          />
          <span className="font-medium">🎁 عروض</span>
          <span className="text-sm text-gray-500">— الزبون يختار من باقات بأسعار ثابتة</span>
        </label>
      </fieldset>

      {mode === "offers" && (
        <fieldset className="rounded-2xl border border-gray-200 bg-white p-4 space-y-3">
          <legend className="text-sm font-bold text-gray-900">الباقات (حتى 10)</legend>

          <input type="hidden" name="offersJson" value={offersJson} />

          {/* Validation warning for incomplete rows */}
          {rows.some((r) => !r.qty || !r.price || Number(r.qty) < 1 || Number(r.price) < 10) && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-center gap-2">
              <span className="text-xl">⚠️</span>
              <div>
                <p className="font-medium">بعض العروض ناقصة</p>
                <p className="text-xs mt-0.5">كل عرض يجب أن يحتوي على كمية (1-1000) وسعر (10 دج على الأقل). الصفوف الفارغة لن تُحفظ.</p>
              </div>
            </div>
          )}

          {basePriceHint && (
            <p className="text-xs text-gray-500">{basePriceHint}</p>
          )}

          <div className="space-y-3">
            {rows.map((r, i) => (
              <div key={i} className="space-y-2">
                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="flex-1 block space-y-1">
                    <span className="text-xs text-gray-500">الكمية</span>
                    <input
                      value={r.qty}
                      onChange={(e) => setRow(i, { qty: e.target.value })}
                      inputMode="numeric"
                      placeholder="الكمية"
                      aria-label="الكمية"
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 font-mono focus:border-black focus:outline-none"
                    />
                  </label>

                  <label className="flex-1 block space-y-1">
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      السعر (دج)
                      {r.perPiece && <span className="text-green-600 font-medium">(للقطعة)</span>}
                    </span>
                    <input
                      value={r.price}
                      onChange={(e) => setRow(i, { price: e.target.value })}
                      inputMode="numeric"
                      placeholder="السعر (دج)"
                      aria-label="السعر"
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 font-mono focus:border-black focus:outline-none"
                    />
                  </label>

                  {rows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setRows((prev) => {
                          const next = [...prev];
                          next.splice(i, 1);
                          return next;
                        });
                      }}
                      aria-label="حذف العرض"
                      className="self-end rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100 transition"
                    >
                      حذف
                    </button>
                  )}
                </div>

                <label className="block space-y-1">
                  <span className="text-xs text-gray-500">نص العرض (اختياري)</span>
                  <input
                    value={r.label}
                    onChange={(e) => setRow(i, { label: e.target.value })}
                    maxLength={40}
                    placeholder="نص يظهر على العرض: عرض محدود، خصم 60%…"
                    aria-label="نص العرض"
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-black focus:outline-none"
                  />
                </label>

                <label className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm">
                  <input
                    type="checkbox"
                    checked={r.perPiece}
                    onChange={(e) => setRow(i, { perPiece: e.target.checked })}
                    className="h-4 w-4 accent-black"
                  />
                  <span className="text-gray-700">السعر للقطعة الواحدة (يُضرب في الكمية)</span>
                </label>
              </div>
            ))}
          </div>

          {rows.length < 10 && (
            <button
              type="button"
              onClick={() => setRows((prev) => [...prev, { qty: "1", price: "", label: "", perPiece: false }])}
              className="mt-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-50 transition"
            >
              + إضافة عرض
            </button>
          )}
        </fieldset>
      )}
    </div>
  );
}
