import { Worker, AttendanceRecord, FinancialTransaction, TaskItem, ChatMessage } from '../types';
import { getTodayJalali } from './jalali';

const STORAGE_KEYS = {
  WORKERS: 'karplus_workers_v1',
  ATTENDANCE: 'karplus_attendance_v1',
  TRANSACTIONS: 'karplus_transactions_v1',
  TASKS: 'karplus_tasks_v1',
  CHAT: 'karplus_chat_v1',
};

const initialWorkers: Worker[] = [
  {
    id: 'w-1',
    name: 'علی مرادی',
    role: 'استادکار بنا',
    dailyWage: 1200000,
    hourlyWage: 150000,
    phoneNumber: '09123456789',
    avatarColor: 'bg-amber-600',
    joinedDate: '۱۴۰۴/۱۱/۰۱',
    isActive: true,
  },
  {
    id: 'w-2',
    name: 'رضا قاسمی',
    role: 'جوشکار و اسکلت‌کار',
    dailyWage: 1100000,
    hourlyWage: 140000,
    phoneNumber: '09198765432',
    avatarColor: 'bg-blue-600',
    joinedDate: '۱۴۰۴/۱۱/۱۰',
    isActive: true,
  },
  {
    id: 'w-3',
    name: 'سهراب احمدی',
    role: 'گچ‌کار و سفیدکار',
    dailyWage: 950000,
    hourlyWage: 120000,
    phoneNumber: '09351234567',
    avatarColor: 'bg-emerald-600',
    joinedDate: '۱۴۰۴/۱۲/۰۱',
    isActive: true,
  },
  {
    id: 'w-4',
    name: 'مهدی حسینی',
    role: 'کارگر ساده',
    dailyWage: 650000,
    hourlyWage: 80000,
    phoneNumber: '09369876543',
    avatarColor: 'bg-purple-600',
    joinedDate: '۱۴۰۴/۱۲/۱۵',
    isActive: true,
  },
];

export function loadWorkers(): Worker[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WORKERS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  return initialWorkers;
}

export function saveWorkers(workers: Worker[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.WORKERS, JSON.stringify(workers));
  } catch (e) {
    console.error(e);
  }
}

export function loadAttendance(): AttendanceRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  const today = getTodayJalali();
  return [
    {
      id: 'att-1',
      workerId: 'w-1',
      workerName: 'علی مرادی',
      date: today,
      status: 'present',
      hoursWorked: 8,
      overtimeHours: 2,
      dailyWageCalculated: 1500000,
      note: 'دیوارچینی ضلع جنوبی و ۲ ساعت اضافه کار',
      createdAt: Date.now() - 3600000,
    },
    {
      id: 'att-2',
      workerId: 'w-2',
      workerName: 'رضا قاسمی',
      date: today,
      status: 'present',
      hoursWorked: 8,
      overtimeHours: 0,
      dailyWageCalculated: 1100000,
      note: 'جوشکاری راه‌پله طبقه دوم',
      createdAt: Date.now() - 3000000,
    },
    {
      id: 'att-3',
      workerId: 'w-4',
      workerName: 'مهدی حسینی',
      date: today,
      status: 'half_day',
      hoursWorked: 4,
      overtimeHours: 0,
      dailyWageCalculated: 325000,
      note: 'حضور نیمه‌وقت تا ظهر',
      createdAt: Date.now() - 2000000,
    },
  ];
}

export function saveAttendance(records: AttendanceRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(records));
  } catch (e) {
    console.error(e);
  }
}

export function loadTransactions(): FinancialTransaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  const today = getTodayJalali();
  return [
    {
      id: 'tx-1',
      type: 'advance',
      title: 'مساعده نقدی به علی مرادی',
      amount: 500000,
      date: today,
      workerId: 'w-1',
      workerName: 'علی مرادی',
      category: 'مساعده',
      note: 'مساعده بابت مخارج روزانه',
      paymentMethod: 'کارت به کارت',
      createdAt: Date.now() - 7200000,
    },
    {
      id: 'tx-2',
      type: 'advance',
      title: 'مساعده نقدی به مهدی حسینی',
      amount: 200000,
      date: today,
      workerId: 'w-4',
      workerName: 'مهدی حسینی',
      category: 'مساعده',
      note: 'مساعده دستی سر کارگاه',
      paymentMethod: 'نقدی',
      createdAt: Date.now() - 5000000,
    },
    {
      id: 'tx-3',
      type: 'expense',
      title: 'خرید دستکش کار و سیم آرماتوربندی',
      amount: 380000,
      date: today,
      category: 'ابزار و مصالح',
      note: 'خرید از ابزارفروشی سر کوچه',
      paymentMethod: 'کارت به کارت',
      createdAt: Date.now() - 9000000,
    },
  ];
}

export function saveTransactions(transactions: FinancialTransaction[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  } catch (e) {
    console.error(e);
  }
}

export function loadTasks(): TaskItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  const today = getTodayJalali();
  return [
    {
      id: 'tsk-1',
      title: 'تخلیه بار سیمان و ماسه فردا صبح ساعت ۸',
      description: 'نیاز به کمک کارگر ساده و بررسی بارنامه',
      assignedWorkerId: 'w-4',
      assignedWorkerName: 'مهدی حسینی',
      priority: 'urgent',
      status: 'pending',
      dueDate: today,
      createdAt: Date.now() - 10000000,
    },
    {
      id: 'tsk-2',
      title: 'تکمیل نبشی‌کشی و وال‌پست طبقه دوم',
      description: 'طبق نقشه مهندس ناظر',
      assignedWorkerId: 'w-2',
      assignedWorkerName: 'رضا قاسمی',
      priority: 'high',
      status: 'in_progress',
      dueDate: today,
      createdAt: Date.now() - 8000000,
    },
    {
      id: 'tsk-3',
      title: 'سفیدکاری و لکه‌گیری سقف راهرو',
      description: 'آماده‌سازی قبل از رنگ',
      assignedWorkerId: 'w-3',
      assignedWorkerName: 'سهراب احمدی',
      priority: 'medium',
      status: 'completed',
      dueDate: today,
      createdAt: Date.now() - 12000000,
      completedAt: Date.now() - 4000000,
    },
  ];
}

export function saveTasks(tasks: TaskItem[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  } catch (e) {
    console.error(e);
  }
}

export function loadChatHistory(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CHAT);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  return [
    {
      id: 'msg-welcome',
      sender: 'assistant',
      text: 'سلام مهندس عزیز! 👷‍♂️ من دستیار هوشمند شما در کارپلاس هستم.\nشما نیازی به نوشتن هیچ کدی ندارید! کافیست همینجا به فارسی با متن یا وویس به من بگویید چه اتفاقی افتاده، مثلا:\n\n• «امروز علی و رضا اومدن سرکار، علی ۲ ساعت هم اضافه کار وایساد»\n• «به سهراب ۳۰۰ تومن مساعده نقدی دادم»\n• «یک تسک برای فردا ثبت کن: خرید ۲۰ کیسه سیمان با اولویت بالا»\n• «کارگر جدید به اسم کامران بنا با دستمزد روزانه ۸۰۰ تومن اضافه کن»\n\nمن فوراً همه چیز را در کارکردها، حسابداری و لیست کارها ثبت و محاسبه می‌کنم!',
      timestamp: Date.now() - 60000,
    },
  ];
}

export function saveChatHistory(history: ChatMessage[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.CHAT, JSON.stringify(history));
  } catch (e) {
    console.error(e);
  }
}
