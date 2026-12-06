import React, { useState } from 'react';
import { X, Smartphone, Download, Share2, Copy, Check, ExternalLink } from 'lucide-react';

interface InstallModalProps {
  onClose: () => void;
}

export const InstallModal: React.FC<InstallModalProps> = ({ onClose }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 text-slate-100 rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl relative my-auto space-y-6">
        <button
          onClick={onClose}
          className="absolute top-4 left-4 p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Smartphone className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-emerald-400">
              نصب برنامه روی گوشی اندروید
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              تبدیل این برنامه به یک اپلیکیشن مستقل موبایل بدون نیاز به دانلود از بازار یا گوگل‌پلی
            </p>
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-800/80 border border-slate-700 p-3.5 rounded-2xl flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
              ۱
            </span>
            <div>
              <strong className="text-slate-100 block mb-0.5">باز کردن در مرورگر کروم گوشی:</strong>
              <p className="text-slate-400 text-xs">
                لینک برنامه را در مرورگر <strong>Google Chrome</strong> گوشی اندرویدی خود باز کنید.
              </p>
            </div>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 p-3.5 rounded-2xl flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
              ۲
            </span>
            <div>
              <strong className="text-slate-100 block mb-0.5">لمس منوی ۳ نقطه:</strong>
              <p className="text-slate-400 text-xs">
                روی منوی سه‌نقطه (⋮) در گوشه بالای مرورگر کروم ضربه بزنید.
              </p>
            </div>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 p-3.5 rounded-2xl flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
              ۳
            </span>
            <div>
              <strong className="text-slate-100 block mb-0.5">افزودن به صفحه اصلی (Install App):</strong>
              <p className="text-slate-400 text-xs">
                گزینه <strong>«افزودن به صفحه اصلی» (Add to Home screen)</strong> یا <strong>«نصب برنامه» (Install app)</strong> را بزنید.
              </p>
            </div>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 p-3.5 rounded-2xl flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
              ۴
            </span>
            <div>
              <strong className="text-slate-100 block mb-0.5">آماده استفاده مانند یک اپلیکیشن بومی:</strong>
              <p className="text-slate-400 text-xs">
                آیکون کارپلاس به صفحه برنامه‌های گوشی شما اضافه شده و تمام‌صفحه و با سرعت بالا اجرا خواهد شد!
              </p>
            </div>
          </div>
        </div>

        {/* Copy Link to Open on Mobile */}
        <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800 space-y-2">
          <span className="text-[11px] text-slate-400 block">لینک مستقیم جهت ارسال به گوشی خود:</span>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={window.location.href}
              className="flex-1 bg-slate-900 border border-slate-700 text-slate-300 text-xs p-2 rounded-xl dir-ltr select-all"
            />
            <button
              onClick={handleCopyUrl}
              className="flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shrink-0"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'کپی شد' : 'کپی لینک'}</span>
            </button>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-bold border border-slate-700 transition"
        >
          متوجه شدم
        </button>
      </div>
    </div>
  );
};
