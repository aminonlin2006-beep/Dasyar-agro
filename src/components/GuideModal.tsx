import React from 'react';
import { X, Bot, Mic, HardHat, DollarSign, CheckSquare, Smartphone, ArrowLeft, Sparkles, CheckCircle2 } from 'lucide-react';

interface GuideModalProps {
  onClose: () => void;
  onGoToChat: () => void;
  onOpenInstall: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({
  onClose,
  onGoToChat,
  onOpenInstall,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 text-slate-100 rounded-3xl max-w-2xl w-full p-5 sm:p-7 shadow-2xl relative my-auto space-y-6">
        <button
          onClick={onClose}
          className="absolute top-4 left-4 p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-amber-300">
              از کجا باید شروع کنم؟ راهنمای کامل کارپلاس
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              شما اصلاً نیازی به نوشتن هیچ کدی ندارید! همه‌چیز آماده است.
            </p>
          </div>
        </div>

        {/* Step-by-Step Instructions */}
        <div className="space-y-4 text-xs sm:text-sm">
          {/* Step 1 */}
          <div className="bg-slate-800/80 border border-slate-700 p-4 rounded-2xl space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-400">
              <span className="w-6 h-6 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center text-xs font-black">
                ۱
              </span>
              <span>کافیست وارد بخش «چت هوشمند» شوید و به زبان فارسی بنویسید یا وویس بفرستید:</span>
            </div>
            <p className="text-slate-300 pr-8 leading-relaxed">
              سیستم به هوش مصنوعی مجهز شده و هر صحبتی که بکنید را مستقیماً تبدیل به رکورد کارکرد، ثبت مساعده، یا وظیفه روزانه می‌کند!
            </p>
            <div className="pr-8 space-y-1.5 text-xs text-slate-400">
              <div className="bg-slate-900 p-2 rounded-lg border border-slate-700/60 text-slate-200">
                🗣 <strong>«امروز علی و رضا سرکار اومدن، علی ۸ ساعت کار کرد و ۲۰۰ تومن بهش مساعده دادم»</strong>
                <p className="text-[11px] text-emerald-400 mt-0.5">👈 هوش مصنوعی کارکرد هر دو و مساعده علی را اتوماتیک در سیستم ثبت می‌کند.</p>
              </div>
              <div className="bg-slate-900 p-2 rounded-lg border border-slate-700/60 text-slate-200">
                🗣 <strong>«تسک برای فردا: خرید ۲۰ پاکت سیمان با اولویت بالا»</strong>
                <p className="text-[11px] text-purple-400 mt-0.5">👈 بلافاصله کار جدید با اولویت فوری در لیست کارها می‌نشیند.</p>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-slate-800/80 border border-slate-700 p-4 rounded-2xl space-y-2">
            <div className="flex items-center gap-2 font-bold text-blue-400">
              <span className="w-6 h-6 rounded-full bg-blue-500 text-slate-950 flex items-center justify-center text-xs font-black">
                ۲
              </span>
              <span>ثبت کارکرد روزانه (با دکمه‌های سریع یا اکسل کارگاهی):</span>
            </div>
            <p className="text-slate-300 pr-8 leading-relaxed">
              اگر خواستید دستی کار کنید، در تب <strong>«ثبت کارکرد»</strong> با یک کلیک روی دکمه «ثبت همه حاضر»، تمام کارگران برای تاریخ امروز ثبت می‌شوند و اضافه کاری‌ها را با دکمه‌های + و - تنظیم می‌کنید.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-slate-800/80 border border-slate-700 p-4 rounded-2xl space-y-2">
            <div className="flex items-center gap-2 font-bold text-emerald-400">
              <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center text-xs font-black">
                ۳
              </span>
              <span>حسابداری خودکار، مانده طلب و صدور فیش تسویه:</span>
            </div>
            <p className="text-slate-300 pr-8 leading-relaxed">
              در تب <strong>«حسابداری و مساعده»</strong> سیستم در هر لحظه کارکرد کل، منهای مساعده‌ها را حساب می‌کند و به شما نشان می‌دهد هر کارگر چقدر طلب دارد. با زدن دکمه «صدور فیش تسویه» یک فاکتور شکیل برای چاپ یا ارسال به واتساپ دریافت می‌کنید.
            </p>
          </div>

          {/* Step 4 */}
          <div className="bg-slate-800/80 border border-slate-700 p-4 rounded-2xl space-y-2">
            <div className="flex items-center gap-2 font-bold text-teal-400">
              <span className="w-6 h-6 rounded-full bg-teal-500 text-slate-950 flex items-center justify-center text-xs font-black">
                ۴
              </span>
              <span>نصب مثل اپلیکیشن روی گوشی اندروید:</span>
            </div>
            <p className="text-slate-300 pr-8 leading-relaxed">
              این برنامه یک وب‌اپلیکیشن پیشرفته (PWA) است. کافیست در گوگل کروم گوشی خود روی دکمه «نصب اندروید» یا منوی ۳ نقطه کروم بزنید و گزینه <strong>«افزودن به صفحه اصلی / Add to Home screen»</strong> را انتخاب کنید تا آیکون آن روی صفحه گوشی شما مانند برنامه‌های بازار و گوگل پلی ظاهر شود!
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          <button
            onClick={() => {
              onClose();
              onOpenInstall();
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-400 text-xs font-bold border border-slate-700 transition"
          >
            <Smartphone className="w-4 h-4" />
            <span>آموزش نصب اندروید</span>
          </button>

          <button
            onClick={() => {
              onClose();
              onGoToChat();
            }}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold shadow-lg shadow-amber-500/20 transition"
          >
            <Bot className="w-4 h-4" />
            <span>شروع چت با هوش مصنوعی</span>
          </button>
        </div>
      </div>
    </div>
  );
};
