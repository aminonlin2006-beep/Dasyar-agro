import React, { useState } from 'react';
import { DollarSign, ArrowUpRight, ArrowDownLeft, FileText, Plus, Filter, Trash2, Printer, CheckCircle, Wallet, AlertCircle } from 'lucide-react';
import { Worker, AttendanceRecord, FinancialTransaction, TransactionType } from '../types';
import { getTodayJalali, formatToman, toPersianDigits, formatJalaliReadable } from '../utils/jalali';

interface AccountingTabProps {
  workers: Worker[];
  attendance: AttendanceRecord[];
  transactions: FinancialTransaction[];
  setTransactions: React.Dispatch<React.SetStateAction<FinancialTransaction[]>>;
  onOpenReceipt: (worker: Worker, earned: number, paid: number, balance: number) => void;
}

export const AccountingTab: React.FC<AccountingTabProps> = ({
  workers,
  attendance,
  transactions,
  setTransactions,
  onOpenReceipt,
}) => {
  const [filterType, setFilterType] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // New Transaction form state
  const [modalType, setModalType] = useState<TransactionType>('advance');
  const [modalWorkerId, setModalWorkerId] = useState<string>(workers[0]?.id || '');
  const [modalTitle, setModalTitle] = useState<string>('');
  const [modalAmount, setModalAmount] = useState<number>(500000);
  const [modalDate, setModalDate] = useState<string>(getTodayJalali());
  const [modalPaymentMethod, setModalPaymentMethod] = useState<'کارت به کارت' | 'نقدی' | 'چک' | 'حواله'>('کارت به کارت');
  const [modalNote, setModalNote] = useState<string>('');

  // 1. Calculate Per-Worker Financials
  const workerBalances = workers.map((worker) => {
    // Total gross earned from attendance
    const workerRecords = attendance.filter((r) => r.workerId === worker.id);
    const grossEarned = workerRecords.reduce((sum, r) => sum + r.dailyWageCalculated, 0);

    // Total payments & advances received
    const workerTxs = transactions.filter(
      (tx) => tx.workerId === worker.id && (tx.type === 'advance' || tx.type === 'wage_payment')
    );
    const totalPaid = workerTxs.reduce((sum, tx) => sum + tx.amount, 0);

    const balance = grossEarned - totalPaid; // positive = worker is owed money (طلبکار), negative = worker owes money (بدهکار)
    const daysWorked = workerRecords.filter((r) => r.status === 'present' || r.status === 'half_day').length;

    return {
      worker,
      grossEarned,
      totalPaid,
      balance,
      daysWorked,
    };
  });

  // Overall Totals
  const totalWagesEarned = workerBalances.reduce((sum, b) => sum + b.grossEarned, 0);
  const totalAdvancesAndWagesPaid = workerBalances.reduce((sum, b) => sum + b.totalPaid, 0);
  const totalNetDueToWorkers = totalWagesEarned - totalAdvancesAndWagesPaid;

  const totalOtherExpenses = transactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const handleOpenAddForWorker = (workerId: string, defaultType: TransactionType = 'advance') => {
    setModalWorkerId(workerId);
    setModalType(defaultType);
    const w = workers.find((x) => x.id === workerId);
    setModalTitle(defaultType === 'advance' ? `مساعده به ${w?.name || 'کارگر'}` : `تسویه دستمزد ${w?.name || 'کارگر'}`);
    setShowAddModal(true);
  };

  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const targetWorker = workers.find((w) => w.id === modalWorkerId);

    const newTx: FinancialTransaction = {
      id: `tx-${Date.now()}`,
      type: modalType,
      title: modalTitle || (modalType === 'advance' ? `مساعده به ${targetWorker?.name}` : 'هزینه کارگاهی'),
      amount: modalAmount,
      date: modalDate || getTodayJalali(),
      workerId: modalType !== 'expense' ? modalWorkerId : undefined,
      workerName: modalType !== 'expense' ? targetWorker?.name : undefined,
      category: modalType === 'advance' ? 'مساعده' : modalType === 'wage_payment' ? 'دستمزد' : 'هزینه مصالح و کارگاه',
      paymentMethod: modalPaymentMethod,
      note: modalNote,
      createdAt: Date.now(),
    };

    setTransactions((prev) => [newTx, ...prev]);
    setShowAddModal(false);
    setModalTitle('');
    setModalNote('');
  };

  const handleDeleteTransaction = (id: string) => {
    if (confirm('آیا از حذف این تراکنش مالی مطمئن هستید؟')) {
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    }
  };

  const filteredTransactions = transactions.filter((tx) => {
    if (filterType === 'all') return true;
    return tx.type === filterType;
  });

  return (
    <div className="max-w-7xl mx-auto p-3 sm:p-6 space-y-6">
      {/* 4 Financial Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Earned */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 p-4 rounded-2xl border border-slate-800 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>کل کارکرد کارگران</span>
            <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
              <DollarSign className="w-4 h-4" />
            </span>
          </div>
          <div className="text-base sm:text-xl font-black text-blue-400">
            {formatToman(totalWagesEarned)}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">مجموع دستمزدهای محاسبه شده</p>
        </div>

        {/* Total Paid / Advances */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 p-4 rounded-2xl border border-slate-800 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>پرداختی‌ها و مساعده‌ها</span>
            <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
              <ArrowDownLeft className="w-4 h-4" />
            </span>
          </div>
          <div className="text-base sm:text-xl font-black text-amber-400">
            {formatToman(totalAdvancesAndWagesPaid)}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">مجموع وجوه داده شده به کارگران</p>
        </div>

        {/* Net Due to Workers */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 p-4 rounded-2xl border border-slate-800 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>مانده طلب کارگران</span>
            <span className={`p-1.5 rounded-lg ${totalNetDueToWorkers > 0 ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <div className={`text-base sm:text-xl font-black ${totalNetDueToWorkers > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
            {formatToman(Math.abs(totalNetDueToWorkers))}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {totalNetDueToWorkers > 0 ? 'مبلغی که باید پرداخت شود' : 'حساب‌ها کاملاً تسویه است'}
          </p>
        </div>

        {/* Workshop Expenses */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 p-4 rounded-2xl border border-slate-800 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>هزینه‌ها و مصالح</span>
            <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <div className="text-base sm:text-xl font-black text-purple-400">
            {formatToman(totalOtherExpenses)}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">خرید مصالح، ابزار و مخارج</p>
        </div>
      </div>

      {/* Worker Accounts & Settlement Ledger */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-bold text-base text-slate-100 flex items-center gap-2">
              <Wallet className="w-5 h-5 text-emerald-400" />
              <span>صورت‌حساب و مانده طلب کارگران</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              مشاهده وضعیت طلبکاری و تسویه حساب هر کارگر به تفکیک
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setModalType('advance');
                setShowAddModal(true);
              }}
              className="flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-bold rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20 transition"
            >
              <Plus className="w-4 h-4" />
              <span>ثبت مساعده / پرداخت</span>
            </button>
            <button
              onClick={() => {
                setModalType('expense');
                setModalTitle('خرید مصالح کارگاهی');
                setShowAddModal(true);
              }}
              className="flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-bold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
            >
              <Plus className="w-4 h-4" />
              <span>ثبت هزینه متفرقه</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800">
              <tr>
                <th className="p-3">نام و سمت کارگر</th>
                <th className="p-3">تعداد روز حضور</th>
                <th className="p-3">کل کارکرد (ناخالص)</th>
                <th className="p-3">کل دریافتی (مساعده‌ها)</th>
                <th className="p-3">مانده حساب (طلب/بدهی)</th>
                <th className="p-3">وضعیت</th>
                <th className="p-3 text-center no-print">عملیات مالی</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {workerBalances.map(({ worker, grossEarned, totalPaid, balance, daysWorked }) => (
                <tr key={worker.id} className="hover:bg-slate-800/40 transition">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-lg ${worker.avatarColor || 'bg-amber-600'} flex items-center justify-center font-bold text-white text-xs`}>
                        {worker.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-slate-100">{worker.name}</div>
                        <div className="text-[11px] text-slate-400">{worker.role}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 font-medium">{toPersianDigits(daysWorked)} روز</td>
                  <td className="p-3 font-bold text-blue-400">{formatToman(grossEarned)}</td>
                  <td className="p-3 font-bold text-amber-400">{formatToman(totalPaid)}</td>
                  <td className="p-3 font-black text-sm">
                    {balance > 0 ? (
                      <span className="text-rose-400">+{formatToman(balance)} طلبکار</span>
                    ) : balance < 0 ? (
                      <span className="text-amber-400">{formatToman(Math.abs(balance))} بدهکار</span>
                    ) : (
                      <span className="text-emerald-400">صفر (تسویه کامل)</span>
                    )}
                  </td>
                  <td className="p-3">
                    {balance === 0 ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[11px] font-bold">
                        تسویه شده
                      </span>
                    ) : balance > 0 ? (
                      <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-[11px] font-bold">
                        طلبکار
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-[11px] font-bold">
                        اضافه دریافت
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-center no-print">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => handleOpenAddForWorker(worker.id, 'advance')}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-[11px] border border-amber-500/30 transition"
                      >
                        + مساعده
                      </button>
                      <button
                        onClick={() => onOpenReceipt(worker, grossEarned, totalPaid, balance)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold text-[11px] border border-emerald-500/30 transition flex items-center gap-1"
                      >
                        <FileText className="w-3 h-3" />
                        <span>صدور فیش تسویه</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction History Ledger */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <h3 className="font-bold text-base text-slate-100 flex items-center gap-2">
            <span>ریز تراکنش‌های مالی و پرداخت‌ها</span>
            <span className="text-xs font-normal text-slate-400">
              ({toPersianDigits(filteredTransactions.length)} ردیف)
            </span>
          </h3>

          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-1.5 focus:outline-none"
            >
              <option value="all">همه تراکنش‌ها</option>
              <option value="advance">مساعده‌ها</option>
              <option value="wage_payment">پرداخت دستمزد / تسویه</option>
              <option value="expense">هزینه‌های کارگاهی و خرید</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800">
              <tr>
                <th className="p-3">تاریخ</th>
                <th className="p-3">شرح تراکنش</th>
                <th className="p-3">طرف حساب / کارگر</th>
                <th className="p-3">نوع</th>
                <th className="p-3">روش پرداخت</th>
                <th className="p-3">مبلغ</th>
                <th className="p-3 text-center no-print">حذف</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-800/40 transition">
                  <td className="p-3 font-medium text-amber-300">{toPersianDigits(tx.date)}</td>
                  <td className="p-3 font-bold text-slate-100">
                    {tx.title}
                    {tx.note && <span className="block text-[11px] font-normal text-slate-400">{tx.note}</span>}
                  </td>
                  <td className="p-3">{tx.workerName || 'مخارج عمومی'}</td>
                  <td className="p-3">
                    {tx.type === 'advance' && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-[11px] font-bold">
                        مساعده
                      </span>
                    )}
                    {tx.type === 'wage_payment' && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[11px] font-bold">
                        دستمزد
                      </span>
                    )}
                    {tx.type === 'expense' && (
                      <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400 text-[11px] font-bold">
                        هزینه کارگاه
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-slate-400">{tx.paymentMethod || 'کارت به کارت'}</td>
                  <td className="p-3 font-bold text-slate-100 text-sm">
                    {formatToman(tx.amount)}
                  </td>
                  <td className="p-3 text-center no-print">
                    <button
                      onClick={() => handleDeleteTransaction(tx.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                      title="حذف تراکنش"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Payment / Expense Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-5 shadow-2xl">
            <h3 className="font-bold text-base text-slate-100 mb-4">ثبت سند مالی جدید</h3>
            <form onSubmit={handleCreateTransaction} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">نوع سند:</label>
                <div className="grid grid-cols-3 gap-2 bg-slate-950 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setModalType('advance')}
                    className={`py-2 rounded-lg font-bold transition ${
                      modalType === 'advance' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400'
                    }`}
                  >
                    مساعده
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalType('wage_payment')}
                    className={`py-2 rounded-lg font-bold transition ${
                      modalType === 'wage_payment' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400'
                    }`}
                  >
                    تسویه دستمزد
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalType('expense')}
                    className={`py-2 rounded-lg font-bold transition ${
                      modalType === 'expense' ? 'bg-purple-600 text-white shadow' : 'text-slate-400'
                    }`}
                  >
                    هزینه مصالح
                  </button>
                </div>
              </div>

              {modalType !== 'expense' && (
                <div>
                  <label className="block text-slate-300 font-medium mb-1">انتخاب کارگر دریافت‌کننده:</label>
                  <select
                    value={modalWorkerId}
                    onChange={(e) => setModalWorkerId(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-2.5 text-sm"
                  >
                    {workers.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({w.role})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-slate-300 font-medium mb-1">مبلغ پرداختی (تومان):</label>
                <input
                  type="number"
                  value={modalAmount}
                  onChange={(e) => setModalAmount(parseFloat(e.target.value) || 0)}
                  step="50000"
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-2.5 text-sm font-bold"
                />
                <span className="text-[11px] text-amber-400 mt-1 block">
                  معادل: {formatToman(modalAmount)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">تاریخ پرداخت:</label>
                  <input
                    type="text"
                    value={modalDate}
                    onChange={(e) => setModalDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">روش پرداخت:</label>
                  <select
                    value={modalPaymentMethod}
                    onChange={(e: any) => setModalPaymentMethod(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-2.5 text-sm"
                  >
                    <option value="کارت به کارت">کارت به کارت</option>
                    <option value="نقدی">نقدی</option>
                    <option value="چک">چک</option>
                    <option value="حواله">حواله پایا/ساتنا</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">شرح یا توضیحات:</label>
                <input
                  type="text"
                  value={modalTitle}
                  onChange={(e) => setModalTitle(e.target.value)}
                  placeholder="مثلا: مساعده هفتگی نقدی یا خرید سیمان"
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-2.5 text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  ثبت سند
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
