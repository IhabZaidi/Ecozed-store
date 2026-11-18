"use client";

import { useState } from "react";
import { WILAYAS } from "@/lib/wilayas";
import type { ShippingTable } from "@/lib/settings";
import { savePixelSettings, saveTelegramSettings, saveShippingSettings, saveSheetsSettings, testTelegram } from "@/lib/admin-actions";
import { CheckCircle, AlertCircle, Info, Send, Download, Upload, ExternalLink } from "lucide-react";

type TabId = "pixel" | "telegram" | "shipping" | "sheets";

const TABS: { id: TabId; label: string }[] = [
  { id: "pixel", label: "📊 بكسل فيسبوك" },
  { id: "telegram", label: "📲 تلغرام" },
  { id: "shipping", label: "🚚 التوصيل" },
  { id: "sheets", label: "📗 جوجل شيت" },
];

// Toast Component
function Toast({ message, type = "success", icon }: { message: string; type?: "success" | "error" | "info"; icon?: React.ReactNode }) {
  const bgColor = type === "success" ? "bg-green-50 border-green-200 text-green-700" : type === "error" ? "bg-red-50 border-red-200 text-red-700" : "bg-blue-50 border-blue-200 text-blue-700";
  const defaultIcon = type === "success" ? <CheckCircle className="w-5 h-5 flex-shrink-0" /> : type === "error" ? <AlertCircle className="w-5 h-5 flex-shrink-0" /> : <Info className="w-5 h-5 flex-shrink-0" />;

  return (
    <div className={`rounded-xl border px-4 py-3 text-sm font-medium ${bgColor} flex items-start gap-3 animate-slide-down`} role="status" aria-live="polite">
      {icon || defaultIcon}
      <span className="flex-1">{message}</span>
    </div>
  );
}

// Section Card Component
function SectionCard({ title, description, children, icon, variant = "default" }: {
  title: string;
  description?: string;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  variant?: "default" | "info" | "highlight";
}) {
  const variantStyles = {
    default: "border-gray-200 bg-white",
    info: "border-blue-200 bg-blue-50",
    highlight: "border-amber-200 bg-amber-50",
  };

  return (
    <fieldset className={`rounded-2xl border ${variantStyles[variant]} p-5 sm:p-6 space-y-5 transition-shadow hover:shadow-md`}>
      {(title || icon) && (
        <div className="flex items-start gap-3">
          {icon && <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">{icon}</div>}
          <div className="flex-1 min-w-0">
            <legend className="text-base font-extrabold text-gray-900">{title}</legend>
            {description && <p className="mt-1 text-sm text-gray-600">{description}</p>}
          </div>
        </div>
      )}
      <div className={title ? "mt-2" : ""}>{children}</div>
    </fieldset>
  );
}

// Form Field Wrapper
function FormField({ label, children, hint, required = false, error }: {
  label: string;
  children: React.ReactNode;
  hint?: string;
  required?: boolean;
  error?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block">
        <span className="text-sm font-medium text-gray-700 flex items-center gap-1">
          {label}
          {required && <span className="text-red-500" aria-hidden="true">*</span>}
        </span>
      </label>
      <div>{children}</div>
      {error && <p className="text-xs text-red-600 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{error}</p>}
      {hint && !error && <p className="text-xs text-gray-500 flex items-center gap-1"><Info className="w-3 h-3" />{hint}</p>}
    </div>
  );
}

export function SettingsTabs({
  initialTab,
  saved,
  tgtest,
  imported,
  importFail,
  s,
  ship,
}: {
  initialTab: string;
  saved: boolean;
  tgtest: string;
  imported: string;
  importFail: boolean;
  s: Record<string, string>;
  ship: ShippingTable;
}) {
  const [tab, setTab] = useState<TabId>(
    initialTab === "telegram" || initialTab === "shipping" || initialTab === "sheets"
      ? initialTab
      : "pixel"
  );

  return (
    <div className="space-y-6">
      {/* Toast notifications */}
      <div className="space-y-2" role="status" aria-live="polite">
        {saved && <Toast message="تم الحفظ — يُطبَّق خلال دقيقة على الأكثر" />}
        {tgtest === "ok" && <Toast message="وصلت رسالة التجربة — تحقق من تلغرام" icon={<Send className="w-5 h-5 flex-shrink-0" />} />}
        {tgtest === "fail" && <Toast message="فشل الإرسال — تحقق من التوكن والـ Chat ID ثم احفظ وحاول مجددًا" type="error" />}
        {imported && <Toast message={`تم استيراد أسعار ${imported} ولاية`} icon={<CheckCircle className="w-5 h-5 flex-shrink-0" />} />}
        {importFail && <Toast message="ملف غير صالح — استعمل ملف النسخة المصدرة من هنا" type="error" />}
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1.5 bg-gray-100 p-1.5 rounded-xl" role="tablist" aria-label="أقسام الإعدادات">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            onClick={() => setTab(t.id)}
            aria-selected={tab === t.id}
            className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
              tab === t.id
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "pixel" && (
        <div className="space-y-5 animate-fade-in">
          <SectionCard
            title="الأحداث المجمعة عبر البكسل"
            description="يتم جمع الأحداث التالية تلقائيًا عبر Conversions API والمتصفح مع إزالة التكرار"
            icon={<span className="text-2xl">📊</span>}
            variant="info"
          >
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-start gap-2 p-3 rounded-lg bg-white border border-gray-100">
                <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-green-100 text-green-600 flex items-center justify-center text-xs font-bold">PV</span>
                <div>
                  <b>PageView</b> (المتصفح + السيرفر) — كل زيارة لصفحة منتج، تُحتسب مرة واحدة بفضل المطابقة (deduplication).
                </div>
              </li>
              <li className="flex items-start gap-2 p-3 rounded-lg bg-white border border-gray-100">
                <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">VC</span>
                <div>
                  <b>ViewContent</b> (السيرفر) — مشاهدة منتج: الاسم + السعر + العملة (دج).
                </div>
              </li>
              <li className="flex items-start gap-2 p-3 rounded-lg bg-white border border-gray-100">
                <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center text-xs font-bold">IC</span>
                <div>
                  <b>InitiateCheckout</b> (السيرفر) — عند تأكيد حفظ طلب مكتمل البيانات فقط.
                </div>
              </li>
              <li className="flex items-start gap-2 p-3 rounded-lg bg-white border border-gray-100">
                <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold">PU</span>
                <div>
                  <b>Purchase</b> (السيرفر) — طلب جديد ناجح مع القيمة الإجمالية.
                </div>
              </li>
            </ul>
          </SectionCard>

          <form action={savePixelSettings} className="space-y-5">
            <SectionCard title="الإعدادات المطلوبة" icon={<span className="text-2xl">🔑</span>}>
              <div className="space-y-4">
                <FormField
                  label="Pixel ID"
                  required
                  hint="تجده في Events Manager ← Data Sources ← رقم الـ Dataset"
                >
                  <input
                    name="fb_pixel_id"
                    dir="ltr"
                    inputMode="numeric"
                    defaultValue={s["fb_pixel_id"]}
                    placeholder="1234567890"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 font-mono focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10 transition"
                  />
                </FormField>

                <FormField
                  label="Conversions API Access Token"
                  required
                  hint="Events Manager ← نفس الـ Dataset ← Settings ← Generate Access Token"
                >
                  <input
                    type="password"
                    name="fb_capi_token"
                    dir="ltr"
                    defaultValue={s["fb_capi_token"]}
                    placeholder="EAA…"
                    autoComplete="off"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 font-mono text-sm focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10 transition"
                  />
                </FormField>

                <FormField
                  label="Test Event Code (للتجربة فقط)"
                  hint="من Test Events في Events Manager — اتركه فارغًا في الإنتاج"
                >
                  <input
                    name="fb_test_code"
                    dir="ltr"
                    defaultValue={s["fb_test_code"]}
                    placeholder="TEST12345"
                    autoComplete="off"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 font-mono focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10 transition"
                  />
                </FormField>
              </div>
            </SectionCard>

            <SectionCard
              title="Microsoft Clarity ID (اختياري)"
              description="يُحمّل بعد LCP فقط، صفر تأثير على السرعة. فارغ = لا يتحمّل شيء."
              icon={<span className="text-2xl">🔍</span>}
              variant="highlight"
            >
              <FormField
                label="Clarity ID"
                hint="من clarity.microsoft.com ← مشروعك ← Setup"
              >
                <input
                  name="clarity_id"
                  dir="ltr"
                  defaultValue={s["clarity_id"]}
                  placeholder="مثال: t1v9x8y7z6"
                  autoComplete="off"
                  className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 font-mono focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/10 transition"
                />
              </FormField>
            </SectionCard>

            <button className="w-full rounded-2xl bg-black px-6 py-3.5 font-bold text-white hover:bg-gray-900 transition-all duration-200 focus:ring-2 focus:ring-black/20 focus:ring-offset-2">
              حفظ الإعدادات 💾
            </button>
          </form>
        </div>
      )}

      {tab === "telegram" && (
        <div className="space-y-5 animate-fade-in">
          <SectionCard
            title="إشعارات الطلبات عبر تلغرام"
            description="كل طلب جديد يرسل رسالة فورية إلى بوتك. أنشئ البوت من BotFather ثم الصق التوكن هنا."
            icon={<span className="text-2xl">📲</span>}
            variant="info"
          />

          <form action={saveTelegramSettings} className="space-y-5">
            <SectionCard title="إعدادات البوت" icon={<span className="text-2xl">⚙️</span>}>
              <div className="space-y-4">
                <FormField label="Bot Token" required>
                  <input
                    type="password"
                    name="tg_bot_token"
                    dir="ltr"
                    defaultValue={s["tg_bot_token"]}
                    placeholder="123456:ABC-DEF…"
                    autoComplete="off"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 font-mono text-sm focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10 transition"
                  />
                </FormField>

                <FormField
                  label="Chat ID"
                  required
                  hint="أرسل أي رسالة للبوت ثم احصل على رقمك من @userinfobot"
                >
                  <input
                    name="tg_chat_id"
                    dir="ltr"
                    inputMode="numeric"
                    defaultValue={s["tg_chat_id"]}
                    placeholder="123456789"
                    autoComplete="off"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 font-mono focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10 transition"
                  />
                </FormField>
              </div>
            </SectionCard>

            <button className="w-full rounded-2xl bg-black px-6 py-3.5 font-bold text-white hover:bg-gray-900 transition-all duration-200 focus:ring-2 focus:ring-black/20 focus:ring-offset-2">
              حفظ الإعدادات 💾
            </button>
          </form>

          <form action={testTelegram} className="space-y-2">
            <button className="w-full rounded-2xl border-2 border-green-600 bg-green-50 px-6 py-3.5 font-bold text-green-700 hover:bg-green-100 transition-all duration-200 flex items-center justify-center gap-2 focus:ring-2 focus:ring-green-500/20 focus:ring-offset-2">
              <Send className="w-5 h-5" />
              إرسال رسالة تجربة
            </button>
          </form>
        </div>
      )}

      {tab === "shipping" && (
        <div className="space-y-5 animate-fade-in">
          <SectionCard
            title="إعدادات التوصيل"
            description="الزبون يرى المجموع = السعر + التوصيل حسب ولايته وطريقة الاستلام."
            icon={<span className="text-2xl">🚚</span>}
            variant="info"
          />

          <form action={saveShippingSettings} className="space-y-5">
            <SectionCard title="إعدادات عامة" icon={<span className="text-2xl">⚙️</span>}>
              <div className="space-y-4 sm:grid sm:grid-cols-2 sm:gap-4">
                <FormField
                  label="اسم شركة التوصيل (يظهر بجانب المكتب)"
                  hint="مثال: Yalidine"
                >
                  <input
                    name="shipping_company"
                    dir="ltr"
                    defaultValue={ship.company}
                    placeholder="Yalidine"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 font-mono focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10 transition"
                  />
                </FormField>

                <div className="rounded-xl bg-gray-50 px-4 py-3 text-xs text-gray-500 self-center flex items-center gap-1.5">
                  <Info className="w-4 h-4 flex-shrink-0" />
                  <span>الولاية الفارغة = توصيل مجاني (0 دج). خيار المكتب يظهر للزبون فقط إذا كان هناك سعر توصيل للمكتب أكبر من 0.</span>
                </div>
              </div>
            </SectionCard>

            <SectionCard title="أسعار التوصيل حسب الولاية" icon={<span className="text-2xl">📍</span>}>
              <div className="space-y-1.5">
                {WILAYAS.map((w) => (
                  <div
                    key={w.code}
                    className="flex items-center gap-3 rounded-lg border border-gray-100 px-3 py-2.5 text-sm hover:bg-gray-50 transition-colors"
                  >
                    <span className="min-w-[80px] flex-1 font-medium text-gray-700 text-nowrap">
                      {w.code} — {w.ar}
                    </span>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 shrink-0">
                        <span className="text-base" title="توصيل للمنزل">🏠</span>
                        <input
                          name={`home_${w.code}`}
                          type="number"
                          min={0}
                          dir="ltr"
                          defaultValue={ship.home[w.code] ?? ""}
                          placeholder={String(ship.homeDef || 0)}
                          className="w-24 rounded-lg border border-gray-200 px-2 py-1.5 font-mono text-center focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10 transition"
                        />
                      </label>
                      <label className="flex items-center gap-2 shrink-0">
                        <span className="text-base" title="استلام من المكتب">🏢</span>
                        <input
                          name={`stop_${w.code}`}
                          type="number"
                          min={0}
                          dir="ltr"
                          defaultValue={ship.stop[w.code] ?? ""}
                          placeholder={String(ship.stopDef || 0)}
                          className="w-24 rounded-lg border border-gray-200 px-2 py-1.5 font-mono text-center focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10 transition"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>

            <button className="w-full rounded-2xl bg-black px-6 py-3.5 font-bold text-white hover:bg-gray-900 transition-all duration-200 focus:ring-2 focus:ring-black/20 focus:ring-offset-2">
              حفظ الإعدادات 💾
            </button>
          </form>

          <SectionCard title="نسخة احتياطية / استيراد" description="ملف JSON قابل للنقل، لا حاجة لإعادة الكتابة على خادم جديد" icon={<span className="text-2xl">💾</span>} variant="highlight">
            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href="/api/admin/shipping/export"
                download
                className="flex-1 rounded-xl border border-gray-200 bg-white px-5 py-3.5 text-center text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 flex items-center justify-center gap-2 focus:ring-2 focus:ring-gray-400/20 focus:ring-offset-2"
              >
                <Download className="w-5 h-5" />
                تصدير نسخة JSON
              </a>
              <form
                action="/api/admin/shipping/import"
                method="post"
                encType="multipart/form-data"
                className="flex flex-1 items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5"
              >
                <input
                  type="file"
                  name="file"
                  accept="application/json,.json"
                  required
                  className="w-full text-xs text-gray-600"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-gray-900 transition-all duration-200 flex items-center gap-1.5 focus:ring-2 focus:ring-black/20 focus:ring-offset-2"
                >
                  <Upload className="w-4 h-4" />
                  استيراد
                </button>
              </form>
            </div>
          </SectionCard>
        </div>
      )}

      {tab === "sheets" && (
        <div className="space-y-5 animate-fade-in">
          <SectionCard
            title="ربط Google Sheets"
            description="كل طلب جديد يُضاف كصف في الجدول. شارك الجدول مع بريد حساب الخدمة أولًا (Editor)."
            icon={<span className="text-2xl">📗</span>}
            variant="info"
          />

          <form action={saveSheetsSettings} className="space-y-5">
            <SectionCard title="إعدادات Google Sheets" icon={<span className="text-2xl">🔗</span>}>
              <div className="space-y-5">
                <FormField
                  label="Spreadsheet ID"
                  required
                  hint="من رابط الجدول بين /d/ و /edit"
                >
                  <input
                    name="gs_spreadsheet_id"
                    dir="ltr"
                    defaultValue={s["gs_spreadsheet_id"]}
                    placeholder="1BxiMVs0XRA5n…"
                    autoComplete="off"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 font-mono text-sm focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10 transition"
                  />
                </FormField>

                <FormField label="Service Account Email" required>
                  <input
                    name="gs_client_email"
                    dir="ltr"
                    defaultValue={s["gs_client_email"]}
                    placeholder="…@….iam.gserviceaccount.com"
                    autoComplete="off"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 font-mono text-sm focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10 transition"
                  />
                </FormField>

                <FormField label="Private Key" required>
                  <textarea
                    name="gs_private_key"
                    dir="ltr"
                    rows={5}
                    defaultValue={s["gs_private_key"]}
                    placeholder="-----BEGIN PRIVATE KEY-----…"
                    autoComplete="off"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 font-mono text-xs focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10 transition resize-none"
                  />
                </FormField>

                <FormField label="اسم الورقة" hint="افتراضي: Orders">
                  <input
                    name="gs_tab"
                    dir="ltr"
                    defaultValue={s["gs_tab"] || "Orders"}
                    placeholder="Orders"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 font-mono focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10 transition"
                  />
                </FormField>
              </div>
            </SectionCard>

            <button className="w-full rounded-2xl bg-black px-6 py-3.5 font-bold text-white hover:bg-gray-900 transition-all duration-200 focus:ring-2 focus:ring-black/20 focus:ring-offset-2">
              حفظ الإعدادات 💾
            </button>
          </form>
        </div>
      )}

      <style jsx>{`
        @keyframes slide-down {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-down { animation: slide-down 0.3s ease-out; }
        .animate-fade-in { animation: fade-in 0.2s ease-out; }
      `}</style>
    </div>
  );
}