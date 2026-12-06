import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Mic, MicOff, Sparkles, CheckCircle2, AlertCircle, ArrowLeft, RefreshCw, HardHat, DollarSign, CheckSquare, UserPlus } from 'lucide-react';
import { Worker, AttendanceRecord, FinancialTransaction, TaskItem, ChatMessage, AIAction } from '../types';
import { getTodayJalali, formatToman, toPersianDigits } from '../utils/jalali';

interface AiChatTabProps {
  workers: Worker[];
  setWorkers: React.Dispatch<React.SetStateAction<Worker[]>>;
  attendance: AttendanceRecord[];
  setAttendance: React.Dispatch<React.SetStateAction<AttendanceRecord[]>>;
  transactions: FinancialTransaction[];
  setTransactions: React.Dispatch<React.SetStateAction<FinancialTransaction[]>>;
  tasks: TaskItem[];
  setTasks: React.Dispatch<React.SetStateAction<TaskItem[]>>;
  chatHistory: ChatMessage[];
  setChatHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  onNavigateToTab: (tab: 'attendance' | 'accounting' | 'tasks' | 'workers') => void;
}

export const AiChatTab: React.FC<AiChatTabProps> = ({
  workers,
  setWorkers,
  attendance,
  setAttendance,
  transactions,
  setTransactions,
  tasks,
  setTasks,
  chatHistory,
  setChatHistory,
  onNavigateToTab,
}) => {
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto-scroll chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, isLoading]);

  // Check Web Speech API support
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const recognizer = new SpeechRecognition();
      recognizer.lang = 'fa-IR';
      recognizer.continuous = false;
      recognizer.interimResults = true;

      recognizer.onstart = () => setIsRecording(true);
      recognizer.onend = () => setIsRecording(false);
      recognizer.onerror = () => setIsRecording(false);

      recognizer.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript) {
          setInputMessage((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };

      recognitionRef.current = recognizer;
    }
  }, []);

  const toggleVoiceRecording = () => {
    if (!speechSupported || !recognitionRef.current) {
      alert('مرورگر شما از فرمان صوتی فارسی پشتیبانی نمی‌کند. لطفاً از مرورگر گوگل کروم در اندروید استفاده کنید یا متن را بنویسید.');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleSendMessage = async (customText?: string) => {
    const textToSend = (customText !== undefined ? customText : inputMessage).trim();
    if (!textToSend || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: Date.now(),
    };

    setChatHistory((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const today = getTodayJalali();
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          context: {
            todayJalali: today,
            workers: workers.map((w) => ({ id: w.id, name: w.name, role: w.role, dailyWage: w.dailyWage })),
            recentTasks: tasks.slice(0, 5).map((t) => t.title),
          },
        }),
      });

      if (!response.ok) {
        throw new Error('خطا در ارتباط با سرور هوش مصنوعی');
      }

      const data = await response.json();
      const actions: AIAction[] = data.actions || [];

      // Execute AI actions automatically
      if (actions.length > 0) {
        executeActions(actions);
      }

      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        text: data.reply || 'دستور شما پردازش و اعمال شد.',
        timestamp: Date.now(),
        actionsApplied: actions,
      };

      setChatHistory((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      const fallbackMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        text: 'متأسفانه در پردازش درخواست خطایی رخ داد. لطفاً دوباره امتحان کنید یا دستور را واضح‌تر بیان کنید.',
        timestamp: Date.now(),
      };
      setChatHistory((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const executeActions = (actions: AIAction[]) => {
    const today = getTodayJalali();

    actions.forEach((act) => {
      if (act.type === 'RECORD_ATTENDANCE' && act.workerName) {
        // Find or create worker
        let targetWorker = workers.find(
          (w) =>
            w.name.includes(act.workerName!) ||
            act.workerName!.includes(w.name) ||
            w.name.split(' ')[0] === act.workerName!.split(' ')[0]
        );

        let workerId = targetWorker?.id;
        let workerName = targetWorker?.name || act.workerName;
        let dailyWage = targetWorker?.dailyWage || 800000;

        if (!targetWorker) {
          // Add worker dynamically
          const newId = `w-${Date.now()}-${Math.floor(Math.random() * 100)}`;
          const newWorker: Worker = {
            id: newId,
            name: act.workerName,
            role: act.role || 'کارگر',
            dailyWage: act.dailyWage || 800000,
            hourlyWage: Math.round((act.dailyWage || 800000) / 8),
            avatarColor: 'bg-indigo-600',
            joinedDate: today,
            isActive: true,
          };
          setWorkers((prev) => [...prev, newWorker]);
          workerId = newId;
        }

        const hours = act.hoursWorked !== undefined ? act.hoursWorked : 8;
        const overtime = act.overtimeHours || 0;
        const hourlyRate = Math.round(dailyWage / 8);
        const calculatedEarned = Math.round((hours * hourlyRate) + (overtime * hourlyRate * 1.4));

        const newRecord: AttendanceRecord = {
          id: `att-${Date.now()}-${Math.floor(Math.random() * 100)}`,
          workerId: workerId || 'w-unknown',
          workerName: workerName,
          date: act.date || today,
          status: hours >= 7 ? 'present' : hours > 0 ? 'half_day' : 'absent',
          hoursWorked: hours,
          overtimeHours: overtime,
          dailyWageCalculated: calculatedEarned,
          note: act.note || 'ثبت شده توسط هوش مصنوعی',
          createdAt: Date.now(),
        };

        setAttendance((prev) => [newRecord, ...prev]);
      } else if (act.type === 'RECORD_PAYMENT') {
        const targetWorker = workers.find(
          (w) =>
            act.workerName &&
            (w.name.includes(act.workerName) || act.workerName.includes(w.name) || w.name.split(' ')[0] === act.workerName.split(' ')[0])
        );

        const newTx: FinancialTransaction = {
          id: `tx-${Date.now()}-${Math.floor(Math.random() * 100)}`,
          type: 'advance',
          title: act.paymentType || 'مساعده نقدی',
          amount: act.amount || 0,
          date: act.date || today,
          workerId: targetWorker?.id,
          workerName: targetWorker?.name || act.workerName || 'کارگر',
          category: act.paymentType || 'مساعده',
          note: act.note || 'ثبت شده توسط چت صوتی/متنی',
          paymentMethod: 'نقدی',
          createdAt: Date.now(),
        };
        setTransactions((prev) => [newTx, ...prev]);
      } else if (act.type === 'RECORD_EXPENSE') {
        const newTx: FinancialTransaction = {
          id: `tx-${Date.now()}-${Math.floor(Math.random() * 100)}`,
          type: 'expense',
          title: act.title || 'هزینه کارگاهی',
          amount: act.amount || 0,
          date: act.date || today,
          category: act.category || 'مصالح',
          note: act.note || 'ثبت شده با دستیار هوشمند',
          paymentMethod: 'کارت به کارت',
          createdAt: Date.now(),
        };
        setTransactions((prev) => [newTx, ...prev]);
      } else if (act.type === 'ADD_TASK' && act.title) {
        const targetWorker = workers.find(
          (w) =>
            act.assignedTo &&
            (w.name.includes(act.assignedTo) || act.assignedTo.includes(w.name))
        );

        const newTask: TaskItem = {
          id: `tsk-${Date.now()}-${Math.floor(Math.random() * 100)}`,
          title: act.title,
          assignedWorkerId: targetWorker?.id,
          assignedWorkerName: targetWorker?.name || act.assignedTo,
          priority: (act.priority === 'بالا' || act.priority === 'urgent' ? 'urgent' : act.priority === 'پایین' ? 'low' : 'medium'),
          status: 'pending',
          dueDate: act.dueDate || today,
          createdAt: Date.now(),
        };
        setTasks((prev) => [newTask, ...prev]);
      } else if (act.type === 'ADD_WORKER' && act.name) {
        const newWorker: Worker = {
          id: `w-${Date.now()}`,
          name: act.name,
          role: act.role || 'کارگر',
          dailyWage: act.dailyWage || 800000,
          hourlyWage: Math.round((act.dailyWage || 800000) / 8),
          avatarColor: 'bg-emerald-600',
          joinedDate: today,
          isActive: true,
        };
        setWorkers((prev) => [...prev, newWorker]);
      }
    });
  };

  const samplePrompts = [
    'امروز علی مرادی و رضا قاسمی اومدن سرکار، هر دو ۸ ساعت و علی ۲ ساعت اضافه کار',
    'مساعده ۴۰۰ هزار تومنی نقدی به مهدی حسینی دادم',
    'کار جدید: خرید ۱۰ پاکت سیمان و شن برای فردا با اولویت بالا',
    'کارگر جدید به اسم کامران بنا با دستمزد روزانه ۸۵۰ هزار تومن اضافه کن',
    'مبلغ ۳۵۰ هزار تومن بابت ناهار کارگران خرج شد',
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-w-5xl mx-auto p-2 sm:p-4">
      {/* Header Info Banner */}
      <div className="bg-gradient-to-r from-amber-950/40 via-slate-900 to-amber-950/30 border border-amber-500/20 rounded-2xl p-3 sm:p-4 mb-3 flex items-start sm:items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-amber-300">
              دستیار سخنگو و منشی هوشمند کارپلاس
            </h2>
            <p className="text-xs text-slate-300">
              تنها کافیست بگویید یا بنویسید چه اتفاقی افتاده؛ سیستم بدون نیاز به کدنویسی کارکرد، حسابداری و کارها را ثبت می‌کند!
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            if (confirm('آیا مایل به بازنشانی تاریخچه چت هستید؟')) {
              setChatHistory([
                {
                  id: 'msg-welcome',
                  sender: 'assistant',
                  text: 'سلام مهندس عزیز! تاریخچه چت پاکسازی شد. هر کاری دارید بفرمایید تا ثبت و محاسبه کنم.',
                  timestamp: Date.now(),
                },
              ]);
            }
          }}
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition text-xs flex items-center gap-1 border border-slate-700 shrink-0"
          title="پاک کردن تاریخچه چت"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">پاکسازی چت</span>
        </button>
      </div>

      {/* Preset Suggestions */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-2 no-scrollbar text-xs">
        <span className="text-slate-400 text-[11px] whitespace-nowrap flex items-center gap-1">
          پیشنهاد سریع:
        </span>
        {samplePrompts.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(prompt)}
            className="px-2.5 py-1.5 rounded-full bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-amber-300 border border-slate-700/80 whitespace-nowrap transition shadow-sm text-xs"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-3 px-1 py-2 rounded-2xl bg-slate-900/40 border border-slate-800/60 p-3">
        {chatHistory.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.sender === 'user' ? 'items-start' : 'items-end'
            }`}
          >
            <div
              className={`max-w-[90%] sm:max-w-[80%] rounded-2xl p-3 sm:p-4 text-sm leading-relaxed shadow-md ${
                msg.sender === 'user'
                  ? 'bg-amber-600 text-slate-950 font-medium rounded-tr-none'
                  : 'bg-slate-800 border border-slate-700/80 text-slate-100 rounded-tl-none'
              }`}
            >
              <div className="flex items-center gap-2 mb-1.5 text-xs opacity-75">
                {msg.sender === 'user' ? (
                  <span className="font-bold">شما (کارفرما / سرپرست)</span>
                ) : (
                  <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                    <Bot className="w-3.5 h-3.5" />
                    <span>دستیار کارپلاس</span>
                  </div>
                )}
                <span className="text-[10px]">
                  {new Date(msg.timestamp).toLocaleTimeString('fa-IR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>

              <div className="whitespace-pre-line">{msg.text}</div>

              {/* Render actions badge summary if any were executed */}
              {msg.actionsApplied && msg.actionsApplied.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-700 space-y-2">
                  <div className="text-xs font-bold text-amber-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>عملیات‌های ثبت شده خودکار در برنامه:</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {msg.actionsApplied.map((act, i) => (
                      <div
                        key={i}
                        className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-700/60 flex items-start justify-between gap-2"
                      >
                        <div className="flex items-start gap-2">
                          {act.type === 'RECORD_ATTENDANCE' && (
                            <HardHat className="w-4 h-4 text-blue-400 mt-0.5" />
                          )}
                          {act.type === 'RECORD_PAYMENT' && (
                            <DollarSign className="w-4 h-4 text-emerald-400 mt-0.5" />
                          )}
                          {act.type === 'RECORD_EXPENSE' && (
                            <DollarSign className="w-4 h-4 text-rose-400 mt-0.5" />
                          )}
                          {act.type === 'ADD_TASK' && (
                            <CheckSquare className="w-4 h-4 text-purple-400 mt-0.5" />
                          )}
                          {act.type === 'ADD_WORKER' && (
                            <UserPlus className="w-4 h-4 text-amber-400 mt-0.5" />
                          )}

                          <div>
                            <div className="font-bold text-slate-200">
                              {act.type === 'RECORD_ATTENDANCE' && `کارکرد: ${act.workerName}`}
                              {act.type === 'RECORD_PAYMENT' && `پرداخت/مساعده: ${act.workerName || 'کارگر'}`}
                              {act.type === 'RECORD_EXPENSE' && `هزینه: ${act.title}`}
                              {act.type === 'ADD_TASK' && `وظیفه جدید: ${act.title}`}
                              {act.type === 'ADD_WORKER' && `کارگر جدید: ${act.name}`}
                            </div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {act.hoursWorked !== undefined && `${toPersianDigits(act.hoursWorked)} ساعت`}
                              {act.overtimeHours ? ` (+${toPersianDigits(act.overtimeHours)} ساعت اضافه کار)` : ''}
                              {act.amount !== undefined && `مبلغ: ${formatToman(act.amount)}`}
                              {act.priority && `اولویت: ${act.priority}`}
                            </div>
                          </div>
                        </div>

                        {/* Quick View Button */}
                        {act.type === 'RECORD_ATTENDANCE' && (
                          <button
                            onClick={() => onNavigateToTab('attendance')}
                            className="text-[10px] text-blue-400 hover:text-blue-300 bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-500/20"
                          >
                            مشاهده
                          </button>
                        )}
                        {(act.type === 'RECORD_PAYMENT' || act.type === 'RECORD_EXPENSE') && (
                          <button
                            onClick={() => onNavigateToTab('accounting')}
                            className="text-[10px] text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20"
                          >
                            مشاهده
                          </button>
                        )}
                        {act.type === 'ADD_TASK' && (
                          <button
                            onClick={() => onNavigateToTab('tasks')}
                            className="text-[10px] text-purple-400 hover:text-purple-300 bg-purple-500/10 px-1.5 py-0.5 rounded border border-purple-500/20"
                          >
                            مشاهده
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-slate-400 bg-slate-800/80 border border-slate-700/80 p-3 rounded-2xl max-w-sm mr-auto text-xs animate-pulse">
            <Bot className="w-4 h-4 text-amber-400 animate-spin" />
            <span>در حال بررسی هوشمند و ثبت در دفاتر کارکرد و حسابداری...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Voice Recording Active Banner */}
      {isRecording && (
        <div className="bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs px-3 py-2 rounded-xl flex items-center justify-between mb-2 animate-pulse">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping"></span>
            <span className="font-bold">در حال گوش دادن به صحبت‌های شما... (به فارسی صحبت کنید)</span>
          </div>
          <button
            onClick={toggleVoiceRecording}
            className="text-[11px] underline hover:text-white"
          >
            توقف ضبط
          </button>
        </div>
      )}

      {/* Input Chat Box with Microphone & Send */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="mt-2 flex items-center gap-2 bg-slate-800 border border-slate-700 p-2 rounded-2xl shadow-xl"
      >
        <button
          type="button"
          onClick={toggleVoiceRecording}
          className={`p-2.5 rounded-xl transition flex items-center justify-center ${
            isRecording
              ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30 animate-pulse'
              : 'bg-slate-700 hover:bg-slate-600 text-amber-400'
          }`}
          title="فرمان صوتی به زبان فارسی"
        >
          {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder="پیام یا کارکرد امروز را بنویسید (مثلا: علی و رضا ۸ ساعت اومدن، ۲۰۰ تومن مساعده به رضا دادم)..."
          className="flex-1 bg-transparent border-none text-slate-100 placeholder-slate-400 text-xs sm:text-sm focus:outline-none px-2"
          disabled={isLoading}
        />

        <button
          type="submit"
          disabled={!inputMessage.trim() || isLoading}
          className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:hover:bg-amber-500 text-slate-950 font-bold transition flex items-center justify-center shadow-md shadow-amber-500/20"
        >
          <Send className="w-5 h-5 rotate-180" />
        </button>
      </form>
    </div>
  );
};
