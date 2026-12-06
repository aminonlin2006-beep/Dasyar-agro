import React from 'react';
import { Bot, HardHat, DollarSign, CheckSquare, Users, Smartphone, HelpCircle, Calendar, Plus } from 'lucide-react';
import { getTodayJalali, getTodayDayName, formatJalaliReadable, toPersianDigits } from '../utils/jalali';

interface HeaderProps {
  activeTab: 'chat' | 'attendance' | 'accounting' | 'tasks' | 'workers';
  setActiveTab: (tab: 'chat' | 'attendance' | 'accounting' | 'tasks' | 'workers') => void;
  onOpenGuide: () => void;
  onOpenInstall: () => void;
  workerCount: number;
  todayPresentCount: number;
  pendingTasksCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenGuide,
  onOpenInstall,
  workerCount,
  todayPresentCount,
  pendingTasksCount,
}) => {
  const today = getTodayJalali();
  const dayName = getTodayDayName();

  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-slate-100 shadow-md">
      {/* Top Banner with App Branding & Quick Actions */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 via-amber-500 to-yellow-400 flex items-center justify-center shadow-lg shadow-amber-500/20 text-slate-950 font-black">
            <HardHat className="w-6 h-6 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-black text-amber-400 tracking-tight">کارپلاس</h1>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 hidden sm:inline-block">
                دستیار کارگری و حسابداری
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5">
              <Calendar className="w-3.5 h-3.5 text-amber-500/80" />
              <span>{dayName}، {formatJalaliReadable(today)}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons: Help & Android Install */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenGuide}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            title="راهنمای شروع و چت بدون کدنویسی"
          >
            <HelpCircle className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">از کجا شروع کنم؟</span>
            <span className="sm:hidden">راهنما</span>
          </button>

          <button
            onClick={onOpenInstall}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md shadow-emerald-900/30 transition"
            title="نصب اپلیکیشن روی گوشی اندروید"
          >
            <Smartphone className="w-4 h-4" />
            <span>نصب اندروید</span>
          </button>
        </div>
      </div>

      {/* Quick Status Sub-Bar */}
      <div className="bg-slate-950/60 border-t border-slate-800/80 px-3 sm:px-6 py-1.5 text-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-slate-400">
          <div className="flex items-center gap-4 overflow-x-auto py-0.5 no-scrollbar">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>حاضر امروز:</span>
              <strong className="text-emerald-400 font-bold">{toPersianDigits(todayPresentCount)} از {toPersianDigits(workerCount)} نفر</strong>
            </span>
            <span className="text-slate-600">|</span>
            <span className="flex items-center gap-1">
              <span>کارهای در انتظار:</span>
              <strong className="text-amber-400 font-bold">{toPersianDigits(pendingTasksCount)} مورد</strong>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-2 text-[11px] text-slate-400">
            <span className="px-1.5 py-0.5 bg-blue-500/10 text-blue-400 rounded border border-blue-500/20">هوش مصنوعی فعال</span>
            <span>بدون نیاز به کد، فقط با چت صحبت کنید</span>
          </div>
        </div>
      </div>

      {/* Bottom Main Navigation Tabs */}
      <nav className="max-w-7xl mx-auto px-2 sm:px-6 flex items-center justify-around sm:justify-start gap-1 sm:gap-2 overflow-x-auto py-1 border-t border-slate-800/60 no-scrollbar">
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all relative ${
            activeTab === 'chat'
              ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-400 border border-amber-500/30 shadow-inner'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Bot className="w-4 h-4 text-amber-400" />
          <span>چت هوشمند</span>
          <span className="hidden sm:inline-block text-[10px] bg-amber-500 text-slate-950 font-black px-1.5 py-0.2 rounded-full">
            جدید
          </span>
        </button>

        <button
          onClick={() => setActiveTab('attendance')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'attendance'
              ? 'bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-blue-400 border border-blue-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <HardHat className="w-4 h-4 text-blue-400" />
          <span>ثبت کارکرد</span>
        </button>

        <button
          onClick={() => setActiveTab('accounting')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'accounting'
              ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-400 border border-emerald-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <DollarSign className="w-4 h-4 text-emerald-400" />
          <span>حسابداری و مساعده</span>
        </button>

        <button
          onClick={() => setActiveTab('tasks')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'tasks'
              ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-400 border border-purple-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <CheckSquare className="w-4 h-4 text-purple-400" />
          <span>لیست کارها</span>
        </button>

        <button
          onClick={() => setActiveTab('workers')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'workers'
              ? 'bg-gradient-to-r from-amber-500/20 to-yellow-500/20 text-amber-400 border border-amber-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Users className="w-4 h-4 text-amber-400" />
          <span>کارگران</span>
        </button>
      </nav>
    </header>
  );
};
