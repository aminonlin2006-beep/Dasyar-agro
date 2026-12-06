export interface Worker {
  id: string;
  name: string;
  role: string; // e.g. استادکار، بنا، گچ‌کار، کارگر ساده، جوشکار، برق‌کار
  dailyWage: number; // تومان
  hourlyWage?: number; // تومان
  phoneNumber?: string;
  nationalId?: string;
  avatarColor?: string;
  joinedDate: string; // Shamsi date
  isActive: boolean;
}

export type AttendanceStatus = 'present' | 'half_day' | 'absent' | 'leave';

export interface AttendanceRecord {
  id: string;
  workerId: string;
  workerName: string;
  date: string; // Shamsi format: YYYY/MM/DD
  status: AttendanceStatus;
  hoursWorked: number; // e.g. 8
  overtimeHours: number; // e.g. 2
  dailyWageCalculated: number; // تومان
  note?: string;
  createdAt: number;
}

export type TransactionType = 'advance' | 'wage_payment' | 'bonus' | 'deduction' | 'expense';

export interface FinancialTransaction {
  id: string;
  type: TransactionType;
  title: string;
  amount: number; // تومان
  date: string; // Shamsi date
  workerId?: string;
  workerName?: string;
  category?: string; // e.g. مساعده، دستمزد، مصالح، ابزار، غذا، کرایه
  note?: string;
  paymentMethod?: 'کارت به کارت' | 'نقدی' | 'چک' | 'حواله';
  createdAt: number;
}

export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low';
export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export interface TaskItem {
  id: string;
  title: string;
  description?: string;
  assignedWorkerId?: string;
  assignedWorkerName?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string; // Shamsi date
  createdAt: number;
  completedAt?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: number;
  actionsApplied?: AIAction[];
}

export interface AIAction {
  type: 'RECORD_ATTENDANCE' | 'RECORD_PAYMENT' | 'ADD_TASK' | 'ADD_WORKER' | 'RECORD_EXPENSE';
  workerName?: string;
  hoursWorked?: number;
  overtimeHours?: number;
  amount?: number;
  paymentType?: string;
  title?: string;
  category?: string;
  priority?: string;
  role?: string;
  dailyWage?: number;
  date?: string;
  note?: string;
  dueDate?: string;
  name?: string;
  assignedTo?: string;
}
