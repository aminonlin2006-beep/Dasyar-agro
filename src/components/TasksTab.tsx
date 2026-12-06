import React, { useState } from 'react';
import { CheckSquare, Square, Plus, Trash2, Calendar, User, Clock, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';
import { TaskItem, TaskPriority, TaskStatus, Worker } from '../types';
import { getTodayJalali, toPersianDigits, formatJalaliReadable } from '../utils/jalali';

interface TasksTabProps {
  tasks: TaskItem[];
  setTasks: React.Dispatch<React.SetStateAction<TaskItem[]>>;
  workers: Worker[];
}

export const TasksTab: React.FC<TasksTabProps> = ({
  tasks,
  setTasks,
  workers,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // New task form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newWorkerId, setNewWorkerId] = useState('');
  const [newPriority, setNewPriority] = useState<TaskPriority>('high');
  const [newDueDate, setNewDueDate] = useState(getTodayJalali());

  const handleToggleTaskStatus = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const isDone = t.status === 'completed';
          return {
            ...t,
            status: isDone ? 'pending' : 'completed',
            completedAt: isDone ? undefined : Date.now(),
          };
        }
        return t;
      })
    );
  };

  const handleDeleteTask = (id: string) => {
    if (confirm('آیا این کار حذف شود؟')) {
      setTasks((prev) => prev.filter((t) => t.id !== id));
    }
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const assignedWorker = workers.find((w) => w.id === newWorkerId);

    const created: TaskItem = {
      id: `tsk-${Date.now()}`,
      title: newTitle.trim(),
      description: newDesc.trim() || undefined,
      assignedWorkerId: newWorkerId || undefined,
      assignedWorkerName: assignedWorker?.name || undefined,
      priority: newPriority,
      status: 'pending',
      dueDate: newDueDate || getTodayJalali(),
      createdAt: Date.now(),
    };

    setTasks((prev) => [created, ...prev]);
    setShowAddModal(false);
    setNewTitle('');
    setNewDesc('');
  };

  const filteredTasks = tasks.filter((t) => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'pending') return t.status !== 'completed';
    if (filterStatus === 'completed') return t.status === 'completed';
    if (filterStatus === 'urgent') return t.priority === 'urgent';
    return true;
  });

  const pendingCount = tasks.filter((t) => t.status !== 'completed').length;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  return (
    <div className="max-w-5xl mx-auto p-3 sm:p-6 space-y-6">
      {/* Top Banner & Quick Add */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-purple-400" />
            <span>لیست کارها و وظایف کارگاهی</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {toPersianDigits(pendingCount)} کار در حال انتظار | {toPersianDigits(completedCount)} کار تکمیل شده
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-bold rounded-xl bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-900/30 transition"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن کار جدید</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <button
          onClick={() => setFilterStatus('all')}
          className={`px-3 py-1.5 rounded-xl font-bold transition ${
            filterStatus === 'all'
              ? 'bg-purple-600 text-white shadow'
              : 'bg-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          همه کارها ({toPersianDigits(tasks.length)})
        </button>
        <button
          onClick={() => setFilterStatus('pending')}
          className={`px-3 py-1.5 rounded-xl font-bold transition ${
            filterStatus === 'pending'
              ? 'bg-amber-600 text-white shadow'
              : 'bg-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          در انتظار انجام ({toPersianDigits(pendingCount)})
        </button>
        <button
          onClick={() => setFilterStatus('urgent')}
          className={`px-3 py-1.5 rounded-xl font-bold transition ${
            filterStatus === 'urgent'
              ? 'bg-rose-600 text-white shadow'
              : 'bg-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          فوری و مهم
        </button>
        <button
          onClick={() => setFilterStatus('completed')}
          className={`px-3 py-1.5 rounded-xl font-bold transition ${
            filterStatus === 'completed'
              ? 'bg-emerald-600 text-white shadow'
              : 'bg-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          تکمیل شده ({toPersianDigits(completedCount)})
        </button>
      </div>

      {/* Tasks List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2 opacity-50" />
            <p className="font-bold">هیچ کاری در این بخش موجود نیست</p>
            <p className="text-xs text-slate-500 mt-1">
              می‌توانید با چت کردن با هوش مصنوعی یا دکمه بالا تسک‌های جدید اضافه کنید.
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isCompleted = task.status === 'completed';

            return (
              <div
                key={task.id}
                className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                  isCompleted
                    ? 'bg-slate-950/60 border-slate-800/60 opacity-60'
                    : 'bg-slate-900 border-slate-800 shadow-md hover:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => handleToggleTaskStatus(task.id)}
                    className={`mt-0.5 p-1 rounded-lg transition ${
                      isCompleted ? 'text-emerald-400' : 'text-slate-500 hover:text-purple-400'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Square className="w-5 h-5" />
                    )}
                  </button>

                  <div>
                    <h3
                      className={`text-sm sm:text-base font-bold text-slate-100 ${
                        isCompleted ? 'line-through text-slate-400' : ''
                      }`}
                    >
                      {task.title}
                    </h3>

                    {task.description && (
                      <p className="text-xs text-slate-400 mt-1">{task.description}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs">
                      {/* Priority */}
                      {task.priority === 'urgent' && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-[11px] font-bold">
                          فوری
                        </span>
                      )}
                      {task.priority === 'high' && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-[11px] font-bold">
                          اولویت بالا
                        </span>
                      )}
                      {task.priority === 'medium' && (
                        <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 text-[11px] font-bold">
                          عادی
                        </span>
                      )}

                      {/* Assigned Worker */}
                      {task.assignedWorkerName && (
                        <span className="flex items-center gap-1 text-slate-300 bg-slate-800 px-2 py-0.5 rounded-lg border border-slate-700 text-[11px]">
                          <User className="w-3 h-3 text-amber-400" />
                          <span>مسئول: {task.assignedWorkerName}</span>
                        </span>
                      )}

                      {/* Due Date */}
                      {task.dueDate && (
                        <span className="flex items-center gap-1 text-slate-400 text-[11px]">
                          <Calendar className="w-3 h-3 text-purple-400" />
                          <span>مهلت: {toPersianDigits(task.dueDate)}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteTask(task.id)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                  title="حذف کار"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Add Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-5 shadow-2xl">
            <h3 className="font-bold text-base text-slate-100 mb-4">افزودن کار یا وظیفه جدید</h3>
            <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">عنوان کار یا وظیفه:</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="مثلا: سفارش ۲۰ تن ماسه شسته یا اتمام سیم‌کشی"
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-2.5 text-sm font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">توضیحات تکمیلی (اختیاری):</label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="جزئیات فنی یا محل انجام کار در کارگاه..."
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-2.5 text-sm h-20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">ارجاع به کارگر:</label>
                  <select
                    value={newWorkerId}
                    onChange={(e) => setNewWorkerId(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-2.5 text-sm"
                  >
                    <option value="">بدون انتساب (عمومی)</option>
                    {workers.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({w.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">اولویت:</label>
                  <select
                    value={newPriority}
                    onChange={(e: any) => setNewPriority(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-2.5 text-sm font-medium"
                  >
                    <option value="urgent">فوری و حیاتی</option>
                    <option value="high">اولویت بالا</option>
                    <option value="medium">متوسط / عادی</option>
                    <option value="low">کم‌اهمیت</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">مهلت انجام (تاریخ شمسی):</label>
                <input
                  type="text"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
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
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold"
                >
                  ثبت کار
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
