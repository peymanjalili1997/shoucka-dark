import React, { useState } from 'react';
import { Instagram, Phone, X } from 'lucide-react';
import { STORE_INFO } from '../data/storeInfo';

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.438-.531.078-1.203.109-1.938-.125-.453-.141-1.031-.328-1.766-.656-3.109-1.344-5.141-4.5-5.297-4.703-.156-.203-1.266-1.688-1.266-3.219s.797-2.281 1.078-2.594c.281-.313.609-.391.813-.391.203 0 .406 0 .578.016.188.016.438-.078.688.531.25.609.859 2.109.938 2.266.078.156.125.344.016.547-.109.203-.156.344-.313.516-.156.188-.328.406-.469.547-.156.156-.328.328-.141.641.188.313.844 1.391 1.813 2.25 1.25 1.109 2.297 1.453 2.609 1.609.313.156.5.125.688-.078.188-.203.797-.922 1.016-1.234.219-.313.422-.266.719-.156.297.109 1.875.891 2.188 1.047.313.156.516.234.594.375.078.141.078.813-.172 1.516z" />
  </svg>
);

export const FloatingContact: React.FC = () => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="fixed bottom-[74px] left-4 md:bottom-6 md:left-6 z-30">
      <div className="relative">
        {expanded && (
          <div
            className="animate-sheet-up absolute bottom-full left-0 mb-3 w-64 rounded-2xl bg-[#161411] border border-[#3D3529] shadow-[0_18px_44px_-12px_rgba(0,0,0,0.65)] p-4 space-y-2.5"
            role="dialog"
            aria-label="راه‌های ارتباط سریع شوکا"
          >
            <div className="flex items-center justify-between border-b border-[#2E2921] pb-2">
              <span className="text-xs font-semibold text-[#F4F0E8]">ارتباط فوری با کارشناسان</span>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="بستن پنجره تماس"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#A8A092] hover:text-[#F4F0E8] hover:bg-[#26221C] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <a
              href={STORE_INFO.whatsappWithMessageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-700/50 text-emerald-100 hover:bg-emerald-900/50 transition-colors"
            >
              <span className="w-9 h-9 rounded-lg bg-[#25D366] text-white flex items-center justify-center shrink-0">
                <WhatsAppIcon className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-semibold">گفتگو در واتساپ</p>
                <p className="text-[11px] text-emerald-300 mt-0.5 tabular-nums" dir="ltr">
                  {STORE_INFO.phoneMobilePrimaryDisplay}
                </p>
              </div>
            </a>

            <a
              href={`tel:${STORE_INFO.phoneLandlineRaw}`}
              className="flex items-center gap-3 p-2.5 rounded-xl bg-[#1D1A16] border border-[#3D3529] text-[#F4F0E8] hover:border-[#CFA649] transition-colors"
            >
              <span className="w-9 h-9 rounded-lg bg-[#B88928] text-[#0E0D0B] flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </span>
              <div>
                <p className="text-xs font-semibold">تماس مستقیم فروشگاه</p>
                <p className="text-[11px] text-[#C9C1B2] mt-0.5 tabular-nums" dir="ltr">
                  {STORE_INFO.phoneLandlineDisplay}
                </p>
              </div>
            </a>

            <a
              href={STORE_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-2.5 rounded-xl bg-[#1D1A16] border border-[#3D3529] text-[#F4F0E8] hover:border-[#CFA649] transition-colors"
            >
              <span className="w-9 h-9 rounded-lg bg-[#26221C] border border-[#3D3529] text-[#DFC27D] flex items-center justify-center shrink-0">
                <Instagram className="w-4 h-4" />
              </span>
              <div>
                <p className="text-xs font-semibold">صفحه اینستاگرام</p>
                <p className="text-[11px] text-[#DFC27D] font-medium mt-0.5" dir="ltr">
                  {STORE_INFO.instagramHandle}
                </p>
              </div>
            </a>
          </div>
        )}

        <div className="flex items-center gap-2">
          <a
            href={STORE_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="ارتباط مستقیم در واتساپ"
            title="گفتگو در واتساپ"
            className="w-11 h-11 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-lg shadow-black/40 flex items-center justify-center transition-transform hover:-translate-y-0.5 active:scale-95 focus-visible:outline-2 focus-visible:outline-emerald-400"
          >
            <WhatsAppIcon className="w-5 h-5" />
          </a>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-label="تماس و پشتیبانی تلفنی"
            aria-expanded={expanded}
            title="مشاوره و تماس"
            className="w-11 h-11 rounded-full bg-[#1D1A16] border border-[#CFA649]/70 text-[#DFC27D] shadow-lg shadow-black/40 hover:bg-[#26221C] flex items-center justify-center transition-transform hover:-translate-y-0.5 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#CFA649]"
          >
            <Phone className="w-4 h-4 text-[#DFC27D]" strokeWidth={2.1} />
          </button>
        </div>
      </div>
    </div>
  );
};
