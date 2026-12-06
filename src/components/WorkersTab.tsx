import React, { useState } from 'react';
import { Users, UserPlus, Phone, Edit, Trash2, CheckCircle, HardHat, Calendar, DollarSign, Wallet } from 'lucide-react';
import { Worker, AttendanceRecord, FinancialTransaction } from '../types';
import { getTodayJalali, formatToman, toPersianDigits } from '../utils/jalali';

interface WorkersTabProps {
  workers: Worker[];
  setWorkers: React.Dispatch<React.SetStateAction<Worker[]>>;
  attendance: AttendanceRecord[];
  transactions: FinancialTransaction[];
  onOpenReceipt: (worker: Worker, earned: number, paid: number, balance: number) => void;
}

export const WorkersTab: React.FC<WorkersTabProps> = ({
  workers,
  setWorkers,
  attendance,
  transactions,
  onOpenReceipt,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [editingWorkerId, setEditingWorkerId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [role, setRole] = useState('بنا');
  const [dailyWage, setDailyWage] = useState(800000);
  const [phone, setPhone] = useState('');

  const colors = [
    'bg-amber-600',
    'bg-blue-600',
    'bg-emerald-600',
    'bg-purple-600',
    'bg-rose-600',
    'bg-teal-600',
  ];

  const handleOpenAdd = () => {
    setEditingWorkerId(null);
    setName('');
    setRole('کارگر ساده');
    setDailyWage(800000);
    setPhone('');
    setShowModal(true);
  };

  const handleOpenEdit = (w: Worker) => {
    setEditingWorkerId(w.id);
    setName(w.name);
    setRole(w.role);
    setDailyWage(w.dailyWage);
    setPhone(w.phoneNumber || '');
    setShowModal(true);
  };

  const handleSaveWorker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingWorkerId) {
      setWorkers((prev) =>
        prev.map((w) =>
          w.id === editingWorkerId
            ? {
                ...w,
                name: name.trim(),
                role: role.trim(),
                dailyWage: dailyWage,
                hourlyWage: Math.round(dailyWage / 8),
                phoneNumber: phone.trim() || undefined,
              }
            : w
        )
      );
    } else {
      const newWorker: Worker = {
        id: `w-${Date.now()}`,
        name: name.trim(),
        role: role.trim() || 'کارگر',
        dailyWage: dailyWage,
        hourlyWage: Math.round(dailyWage / 8),
        phoneNumber: phone.trim() || undefined,
        avatarColor: colors[Math.floor(Math.random() * colors.length)],
        joinedDate: getTodayJalali(),
        isActive: true,
      };
      setWorkers((prev) => [...prev, newWorker]);
    }

    setShowModal(false);
  };

  const handleDeleteWorker = (id: string, wName: string) => {
    if (confirm(`آیا از حذف اطلاعات کارگر «${wName}» مطمئن هستید؟`)) {
      setWorkers((prev) => prev.filter((w) => w.id !== id));
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-3 sm:p-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-400" />
            <span>مدیریت و پرونده کارگران کارگاه</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            تعداد کل نیروهای ثبت شده: {toPersianDigits(workers.length)} نفر
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-bold rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20 transition"
        >
          <UserPlus className="w-4 h-4" />
          <span>افزودن کارگر جدید</span>
        </button>
      </div>

      {/* Workers Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {workers.map((worker) => {
          // Calculate specific worker stats
          const workerRecords = attendance.filter((r) => r.workerId === worker.id);
          const earned = workerRecords.reduce((sum, r) => sum + r.dailyWageCalculated, 0);

          const workerTxs = transactions.filter(
            (tx) => tx.workerId === worker.id && (tx.type === 'advance' || tx.type === 'wage_payment')
          );
          const paid = workerTxs.reduce((sum, tx) => sum + tx.amount, 0);
          const balance = earned - paid;

          return (
            <div
              key={worker.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 shadow-xl transition space-y-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl ${
                      worker.avatarColor || 'bg-amber-600'
                    } flex items-center justify-center text-white text-lg font-black shadow-md`}
                  >
                    {worker.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-100">{worker.name}</h3>
                    <span className="text-xs text-amber-400 font-medium bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 inline-block mt-0.5">
                      {worker.role}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(worker)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition"
                    title="ویرایش"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteWorker(worker.id, worker.name)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
                    title="حذف"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Rates & Contact */}
              <div className="bg-slate-950/70 rounded-xl p-3 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">دستمزد روزانه پایه:</span>
                  <strong className="text-amber-400 font-bold">{formatToman(worker.dailyWage)}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">نرخ هر ساعت اضافه کار:</span>
                  <strong className="text-slate-200 font-bold">
                    {formatToman(Math.round((worker.dailyWage / 8) * 1.4))}
                  </strong>
                </div>
                {worker.phoneNumber && (
                  <div className="col-span-2 pt-1 border-t border-slate-800 flex items-center justify-between text-slate-300">
                    <span className="flex items-center gap-1 text-[11px]">
                      <Phone className="w-3.5 h-3.5 text-emerald-400" />
                      <span>شماره تماس:</span>
                    </span>
                    <a
                      href={`tel:${worker.phoneNumber}`}
                      className="text-emerald-400 font-medium dir-ltr"
                    >
                      {toPersianDigits(worker.phoneNumber)}
                    </a>
                  </div>
                )}
              </div>

              {/* Summary Balance & Action */}
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[11px] text-slate-400 block">مانده حساب:</span>
                  <strong
                    className={`font-black ${
                      balance > 0 ? 'text-rose-400' : balance < 0 ? 'text-amber-400' : 'text-emerald-400'
                    }`}
                  >
                    {balance > 0
                      ? `${formatToman(balance)} طلبکار`
                      : balance < 0
                      ? `${formatToman(Math.abs(balance))} بدهکار`
                      : 'تسویه کامل'}
                  </strong>
                </div>

                <button
                  onClick={() => onOpenReceipt(worker, earned, paid, balance)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition flex items-center gap-1"
                >
                  <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                  <span>فیش تسویه</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Worker Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-5 shadow-2xl">
            <h3 className="font-bold text-base text-slate-100 mb-4">
              {editingWorkerId ? 'ویرایش اطلاعات کارگر' : 'افزودن کارگر جدید به کارگاه'}
            </h3>
            <form onSubmit={handleSaveWorker} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">نام و نام خانوادگی:</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثلا: علی مرادی"
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-2.5 text-sm font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">سمت / تخصص:</label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="بنا، جوشکار، گچ‌کار، کارگر ساده..."
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-2.5 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">شماره تماس (اختیاری):</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0912..."
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">دستمزد روزانه پایه (تومان):</label>
                <input
                  type="number"
                  value={dailyWage}
                  onChange={(e) => setDailyWage(parseFloat(e.target.value) || 0)}
                  step="50000"
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-2.5 text-sm font-bold text-amber-400"
                  required
                />
                <span className="text-[11px] text-amber-400 mt-1 block">
                  معادل: {formatToman(dailyWage)}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
                >
                  {editingWorkerId ? 'ذخیره تغییرات' : 'افزودن کارگر'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
