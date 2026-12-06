import React, { useState } from 'react';
import { HardHat, Calendar, Clock, Check, Plus, Edit2, Trash2, Printer, CheckCircle2, UserCheck, AlertTriangle } from 'lucide-react';
import { Worker, AttendanceRecord, AttendanceStatus } from '../types';
import { getTodayJalali, formatToman, toPersianDigits, formatJalaliReadable } from '../utils/jalali';

interface AttendanceTabProps {
  workers: Worker[];
  attendance: AttendanceRecord[];
  setAttendance: React.Dispatch<React.SetStateAction<AttendanceRecord[]>>;
}

export const AttendanceTab: React.FC<AttendanceTabProps> = ({
  workers,
  attendance,
  setAttendance,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(getTodayJalali());
  const [filterWorkerId, setFilterWorkerId] = useState<string>('all');
  const [showManualModal, setShowManualModal] = useState(false);

  // Manual record form
  const [modalWorkerId, setModalWorkerId] = useState<string>(workers[0]?.id || '');
  const [modalStatus, setModalStatus] = useState<AttendanceStatus>('present');
  const [modalHours, setModalHours] = useState<number>(8);
  const [modalOvertime, setModalOvertime] = useState<number>(0);
  const [modalNote, setModalNote] = useState<string>('');

  // Records for currently selected date
  const selectedDateRecords = attendance.filter((r) => r.date === selectedDate);

  // Quick mark all present
  const handleMarkAllPresent = () => {
    const existingWorkerIds = new Set(selectedDateRecords.map((r) => r.workerId));
    const newRecords: AttendanceRecord[] = [];

    workers.filter((w) => w.isActive && !existingWorkerIds.has(w.id)).forEach((w) => {
      newRecords.push({
        id: `att-${Date.now()}-${w.id}`,
        workerId: w.id,
        workerName: w.name,
        date: selectedDate,
        status: 'present',
        hoursWorked: 8,
        overtimeHours: 0,
        dailyWageCalculated: w.dailyWage,
        note: 'ثبت سریع دسته جمعی',
        createdAt: Date.now(),
      });
    });

    if (newRecords.length === 0) {
      alert('کارکرد تمامی کارگران برای این تاریخ قبلاً ثبت شده است.');
      return;
    }

    setAttendance((prev) => [...newRecords, ...prev]);
  };

  const handleUpdateRecordStatus = (
    worker: Worker,
    status: AttendanceStatus,
    hours: number,
    overtime: number
  ) => {
    const hourlyRate = worker.hourlyWage || Math.round(worker.dailyWage / 8);
    const wage = Math.round(hours * hourlyRate + overtime * hourlyRate * 1.4);

    const existingIndex = attendance.findIndex(
      (r) => r.workerId === worker.id && r.date === selectedDate
    );

    if (existingIndex >= 0) {
      // Update
      const updated = [...attendance];
      updated[existingIndex] = {
        ...updated[existingIndex],
        status,
        hoursWorked: hours,
        overtimeHours: overtime,
        dailyWageCalculated: wage,
      };
      setAttendance(updated);
    } else {
      // Add new
      const newRec: AttendanceRecord = {
        id: `att-${Date.now()}-${worker.id}`,
        workerId: worker.id,
        workerName: worker.name,
        date: selectedDate,
        status,
        hoursWorked: hours,
        overtimeHours: overtime,
        dailyWageCalculated: wage,
        note: '',
        createdAt: Date.now(),
      };
      setAttendance((prev) => [newRec, ...prev]);
    }
  };

  const handleDeleteRecord = (id: string) => {
    if (confirm('آیا از حذف این ردیف کارکرد مطمئن هستید؟')) {
      setAttendance((prev) => prev.filter((r) => r.id !== id));
    }
  };

  const handleSaveModalRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const worker = workers.find((w) => w.id === modalWorkerId);
    if (!worker) return;

    const hourlyRate = worker.hourlyWage || Math.round(worker.dailyWage / 8);
    const wage = Math.round(modalHours * hourlyRate + modalOvertime * hourlyRate * 1.4);

    const newRec: AttendanceRecord = {
      id: `att-${Date.now()}-${worker.id}`,
      workerId: worker.id,
      workerName: worker.name,
      date: selectedDate,
      status: modalStatus,
      hoursWorked: modalHours,
      overtimeHours: modalOvertime,
      dailyWageCalculated: wage,
      note: modalNote,
      createdAt: Date.now(),
    };

    setAttendance((prev) => [newRec, ...prev]);
    setShowManualModal(false);
    setModalNote('');
  };

  // Filtered total records for table view
  const filteredHistory = attendance.filter((r) => {
    if (filterWorkerId !== 'all' && r.workerId !== filterWorkerId) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto p-3 sm:p-6 space-y-6">
      {/* Top Controls Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Date Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 bg-slate-800 px-3 py-2 rounded-xl border border-slate-700">
            <Calendar className="w-4 h-4 text-amber-400" />
            <span className="text-xs text-slate-300">تاریخ کارکرد:</span>
            <input
              type="text"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              placeholder="۱۴۰۵/۰۱/۲۵"
              className="w-28 bg-slate-900 px-2 py-1 rounded text-center text-sm font-bold text-amber-300 border border-slate-700 focus:outline-none focus:border-amber-500"
            />
          </div>

          <button
            onClick={() => setSelectedDate(getTodayJalali())}
            className="px-3 py-2 text-xs font-bold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
          >
            امروز
          </button>

          <span className="text-xs text-slate-400 hidden sm:inline-block">
            ({formatJalaliReadable(selectedDate)})
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleMarkAllPresent}
            className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-900/30 transition"
            title="ثبت حاضر (۸ ساعت) برای تمام کارگران در این تاریخ"
          >
            <UserCheck className="w-4 h-4" />
            <span>ثبت همه حاضر (۸ ساعت)</span>
          </button>

          <button
            onClick={() => setShowManualModal(true)}
            className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-bold rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-900/30 transition"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت اختصاصی</span>
          </button>

          <button
            onClick={() => window.print()}
            className="no-print p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
            title="چپ / پرینت برگه کارکرد"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Daily Quick Sheet: All Active Workers for the Selected Date */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-bold text-slate-200 flex items-center gap-2">
            <HardHat className="w-5 h-5 text-amber-400" />
            <span>وضعیت کارگران در تاریخ {toPersianDigits(selectedDate)}</span>
          </h3>
          <span className="text-xs text-slate-400">
            {toPersianDigits(selectedDateRecords.length)} نفر ثبت شده
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {workers.map((worker) => {
            const record = selectedDateRecords.find((r) => r.workerId === worker.id);
            const isRecorded = !!record;
            const currentHours = record ? record.hoursWorked : 8;
            const currentOvertime = record ? record.overtimeHours : 0;
            const currentStatus = record ? record.status : 'present';

            return (
              <div
                key={worker.id}
                className={`p-4 rounded-2xl border transition-all ${
                  isRecorded
                    ? 'bg-slate-900/90 border-slate-700 shadow-lg'
                    : 'bg-slate-900/40 border-slate-800/80 opacity-80'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl ${
                        worker.avatarColor || 'bg-amber-600'
                      } flex items-center justify-center font-bold text-white text-base shadow`}
                    >
                      {worker.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-100 text-sm">{worker.name}</h4>
                      <p className="text-xs text-slate-400">{worker.role}</p>
                    </div>
                  </div>

                  <div className="text-left">
                    <span className="text-xs font-bold text-amber-400 block">
                      {formatToman(worker.dailyWage)}
                    </span>
                    <span className="text-[10px] text-slate-400">روزمزد پایه</span>
                  </div>
                </div>

                {/* Status Toggle Buttons */}
                <div className="mt-4 grid grid-cols-4 gap-1 bg-slate-950 p-1 rounded-xl text-xs">
                  <button
                    onClick={() => handleUpdateRecordStatus(worker, 'present', 8, currentOvertime)}
                    className={`py-1.5 rounded-lg font-bold transition ${
                      record?.status === 'present'
                        ? 'bg-emerald-600 text-white shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    حاضر (۸س)
                  </button>
                  <button
                    onClick={() => handleUpdateRecordStatus(worker, 'half_day', 4, currentOvertime)}
                    className={`py-1.5 rounded-lg font-bold transition ${
                      record?.status === 'half_day'
                        ? 'bg-amber-600 text-white shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    نیمه‌وقت (۴س)
                  </button>
                  <button
                    onClick={() => handleUpdateRecordStatus(worker, 'leave', 0, 0)}
                    className={`py-1.5 rounded-lg font-bold transition ${
                      record?.status === 'leave'
                        ? 'bg-blue-600 text-white shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    مرخصی
                  </button>
                  <button
                    onClick={() => handleUpdateRecordStatus(worker, 'absent', 0, 0)}
                    className={`py-1.5 rounded-lg font-bold transition ${
                      record?.status === 'absent'
                        ? 'bg-rose-600 text-white shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    غایب
                  </button>
                </div>

                {/* Overtime and Wage Calculated */}
                {isRecorded && record.status !== 'absent' && record.status !== 'leave' && (
                  <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      <span className="text-slate-400">اضافه‌کار:</span>
                      <div className="flex items-center gap-1 bg-slate-800 rounded px-1">
                        <button
                          onClick={() =>
                            handleUpdateRecordStatus(
                              worker,
                              record.status,
                              record.hoursWorked,
                              Math.max(0, currentOvertime - 1)
                            )
                          }
                          className="px-1.5 text-slate-300 hover:text-white"
                        >
                          -
                        </button>
                        <span className="font-bold text-amber-400 px-1">
                          {toPersianDigits(currentOvertime)} س
                        </span>
                        <button
                          onClick={() =>
                            handleUpdateRecordStatus(
                              worker,
                              record.status,
                              record.hoursWorked,
                              currentOvertime + 1
                            )
                          }
                          className="px-1.5 text-slate-300 hover:text-white"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="text-left">
                      <span className="text-slate-400 text-[11px]">دستمزد امروز: </span>
                      <span className="font-bold text-emerald-400">
                        {formatToman(record.dailyWageCalculated)}
                      </span>
                    </div>
                  </div>
                )}

                {record?.note && (
                  <p className="mt-2 text-[11px] text-slate-400 bg-slate-950/50 p-1.5 rounded">
                    📌 {record.note}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Attendance History Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <h3 className="font-bold text-base text-slate-100 flex items-center gap-2">
            <span>دفترچه سوابق کارکرد کارگران</span>
            <span className="text-xs font-normal text-slate-400">
              ({toPersianDigits(filteredHistory.length)} ردیف)
            </span>
          </h3>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={filterWorkerId}
              onChange={(e) => setFilterWorkerId(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2 focus:outline-none w-full sm:w-auto"
            >
              <option value="all">همه کارگران</option>
              {workers.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.role})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800">
              <tr>
                <th className="p-3">تاریخ</th>
                <th className="p-3">نام کارگر</th>
                <th className="p-3">وضعیت</th>
                <th className="p-3">ساعت کار</th>
                <th className="p-3">اضافه‌کار</th>
                <th className="p-3">دستمزد روزانه</th>
                <th className="p-3">توضیحات</th>
                <th className="p-3 text-center no-print">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-500">
                    هیچ سابقه‌ای برای فیلتر انتخابی یافت نشد.
                  </td>
                </tr>
              ) : (
                filteredHistory.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-800/40 transition">
                    <td className="p-3 font-medium text-amber-300">{toPersianDigits(rec.date)}</td>
                    <td className="p-3 font-bold text-slate-100">{rec.workerName}</td>
                    <td className="p-3">
                      {rec.status === 'present' && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[11px] font-bold">
                          حاضر
                        </span>
                      )}
                      {rec.status === 'half_day' && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-[11px] font-bold">
                          نیمه‌وقت
                        </span>
                      )}
                      {rec.status === 'leave' && (
                        <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 text-[11px] font-bold">
                          مرخصی
                        </span>
                      )}
                      {rec.status === 'absent' && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-[11px] font-bold">
                          غایب
                        </span>
                      )}
                    </td>
                    <td className="p-3">{toPersianDigits(rec.hoursWorked)} ساعت</td>
                    <td className="p-3">
                      {rec.overtimeHours > 0 ? (
                        <span className="text-amber-400 font-bold">
                          +{toPersianDigits(rec.overtimeHours)} ساعت
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="p-3 font-bold text-emerald-400">
                      {formatToman(rec.dailyWageCalculated)}
                    </td>
                    <td className="p-3 text-slate-400 truncate max-w-xs">{rec.note || '-'}</td>
                    <td className="p-3 text-center no-print">
                      <button
                        onClick={() => handleDeleteRecord(rec.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Entry Modal */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-5 shadow-2xl">
            <h3 className="font-bold text-base text-slate-100 mb-4">ثبت کارکرد اختصاصی</h3>
            <form onSubmit={handleSaveModalRecord} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">انتخاب کارگر:</label>
                <select
                  value={modalWorkerId}
                  onChange={(e) => setModalWorkerId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-2.5 text-sm"
                >
                  {workers.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.role} - روزمزد {formatToman(w.dailyWage)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">ساعت کارکرد:</label>
                  <input
                    type="number"
                    value={modalHours}
                    onChange={(e) => setModalHours(parseFloat(e.target.value) || 0)}
                    min="0"
                    max="24"
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">ساعت اضافه‌کار:</label>
                  <input
                    type="number"
                    value={modalOvertime}
                    onChange={(e) => setModalOvertime(parseFloat(e.target.value) || 0)}
                    min="0"
                    max="24"
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">توضیحات کار:</label>
                <textarea
                  value={modalNote}
                  onChange={(e) => setModalNote(e.target.value)}
                  placeholder="مثلا: سیم‌کشی طبقه ۳ و نصب کلید پریزها"
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-2.5 text-sm h-20"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowManualModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
                >
                  ثبت کارکرد
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
