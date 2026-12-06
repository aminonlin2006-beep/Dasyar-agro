import React from 'react';
import { X, Printer, Share2, CheckCircle2, Building2, User, Calendar } from 'lucide-react';
import { Worker, AttendanceRecord, FinancialTransaction } from '../types';
import { getTodayJalali, formatToman, toPersianDigits, formatJalaliReadable } from '../utils/jalali';

interface ReceiptModalProps {
  worker: Worker | null;
  earned: number;
  paid: number;
  balance: number;
  attendance: AttendanceRecord[];
  transactions: FinancialTransaction[];
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  worker,
  earned,
  paid,
  balance,
  attendance,
  transactions,
  onClose,
}) => {
  if (!worker) return null;

  const today = getTodayJalali();
  const workerAttendance = attendance.filter((r) => r.workerId === worker.id);
  const workerTxs = transactions.filter(
    (t) => t.workerId === worker.id && (t.type === 'advance' || t.type === 'wage_payment')
  );

  const handlePrint = () => {
    window.print();
  };

  const handleShareWhatsApp = () => {
    const text = `فیش تسویه حساب کارپلاس\nنام کارگر: ${worker.name} (${worker.role})\nتاریخ: ${today}\nکل کارکرد: ${formatToman(earned)}\nکل مساعده‌ها: ${formatToman(paid)}\nمانده طلب نهایی: ${formatToman(Math.abs(balance))}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white text-slate-900 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative my-auto">
        {/* Close Button (Hidden on Print) */}
        <button
          onClick={onClose}
          className="no-print absolute top-4 left-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Action Bar (Hidden on Print) */}
        <div className="no-print flex items-center gap-2 mb-6 border-b border-slate-200 pb-4">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs sm:text-sm shadow transition"
          >
            <Printer className="w-4 h-4" />
            <span>چاپ / ذخیره PDF</span>
          </button>

          <button
            onClick={handleShareWhatsApp}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs sm:text-sm shadow transition"
          >
            <Share2 className="w-4 h-4" />
            <span>ارسال به واتساپ</span>
          </button>
        </div>

        {/* Printable Receipt Canvas */}
        <div className="border-2 border-slate-900 rounded-2xl p-6 sm:p-8 text-right space-y-6">
          {/* Header */}
          <div className="border-b-2 border-slate-800 pb-4 flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                برگه رسمی تسویه حساب کارگری
              </h2>
              <p className="text-xs text-slate-600 mt-1">کارپلاس - سامانه مدیریت هوشمند کارگاه</p>
            </div>
            <div className="text-left text-xs text-slate-600 space-y-1">
              <div>
                <span className="font-bold">شماره سند: </span>
                <span>{toPersianDigits(Date.now().toString().slice(-6))}</span>
              </div>
              <div>
                <span className="font-bold">تاریخ صدور: </span>
                <span>{toPersianDigits(today)}</span>
              </div>
            </div>
          </div>

          {/* Worker Info */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-slate-500 block">نام و نام خانوادگی:</span>
              <strong className="text-slate-900 text-sm font-bold">{worker.name}</strong>
            </div>
            <div>
              <span className="text-slate-500 block">سمت / شغل:</span>
              <strong className="text-slate-900 text-sm font-bold">{worker.role}</strong>
            </div>
            <div>
              <span className="text-slate-500 block">نرخ دستمزد روزانه:</span>
              <strong className="text-slate-900 text-sm font-bold">{formatToman(worker.dailyWage)}</strong>
            </div>
            {worker.phoneNumber && (
              <div>
                <span className="text-slate-500 block">شماره تماس:</span>
                <strong className="text-slate-900 text-sm font-bold dir-ltr">{toPersianDigits(worker.phoneNumber)}</strong>
              </div>
            )}
            <div>
              <span className="text-slate-500 block">تعداد روزهای حضور ثبت شده:</span>
              <strong className="text-slate-900 text-sm font-bold">{toPersianDigits(workerAttendance.length)} روز</strong>
            </div>
          </div>

          {/* Financial Breakdown Table */}
          <table className="w-full text-right text-xs border border-slate-300">
            <thead className="bg-slate-100 font-bold border-b border-slate-300">
              <tr>
                <th className="p-2.5">شرح ردیف مالی</th>
                <th className="p-2.5 text-center">جزئیات / تعداد</th>
                <th className="p-2.5 text-left">مبلغ (تومان)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="p-2.5 font-bold">مجموع دستمزدهای کارکرد و اضافه کاری</td>
                <td className="p-2.5 text-center">{toPersianDigits(workerAttendance.length)} ردیف کارکرد</td>
                <td className="p-2.5 text-left font-bold text-slate-900">{formatToman(earned)}</td>
              </tr>
              <tr>
                <td className="p-2.5 font-bold text-rose-700">کسر: مجموع مساعده‌ها و پیش‌پرداخت‌های قبلی</td>
                <td className="p-2.5 text-center">{toPersianDigits(workerTxs.length)} فقره پرداخت</td>
                <td className="p-2.5 text-left font-bold text-rose-700">({formatToman(paid)})</td>
              </tr>
            </tbody>
            <tfoot className="bg-slate-100 border-t-2 border-slate-900 font-bold">
              <tr>
                <td colSpan={2} className="p-3 text-sm">
                  مبلغ خالص قابل پرداخت نهایی (مانده طلب):
                </td>
                <td className="p-3 text-left text-base font-black text-slate-950">
                  {formatToman(Math.max(0, balance))}
                </td>
              </tr>
            </tfoot>
          </table>

          {/* Statement */}
          <p className="text-[11px] text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
            اینجانب <strong>{worker.name}</strong> صحت اطلاعات فوق و مبالغ کارکرد و مساعده‌های دریافتی را تأیید نموده و با دریافت مبلغ نهایی فوق، کلیه مطالبات خود را تسویه اعلام می‌نمایم.
          </p>

          {/* Signatures */}
          <div className="pt-6 grid grid-cols-2 gap-8 text-center text-xs">
            <div className="space-y-12">
              <span className="font-bold text-slate-700">امضا و اثر انگشت کارگر</span>
              <div className="border-b border-slate-400 w-3/4 mx-auto"></div>
            </div>
            <div className="space-y-12">
              <span className="font-bold text-slate-700">امضا و تأیید کارفرما / پیمانکار</span>
              <div className="border-b border-slate-400 w-3/4 mx-auto"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
