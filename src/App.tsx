import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { AiChatTab } from './components/AiChatTab';
import { AttendanceTab } from './components/AttendanceTab';
import { AccountingTab } from './components/AccountingTab';
import { TasksTab } from './components/TasksTab';
import { WorkersTab } from './components/WorkersTab';
import { ReceiptModal } from './components/ReceiptModal';
import { GuideModal } from './components/GuideModal';
import { InstallModal } from './components/InstallModal';
import { Worker, AttendanceRecord, FinancialTransaction, TaskItem, ChatMessage } from './types';
import {
  loadWorkers,
  saveWorkers,
  loadAttendance,
  saveAttendance,
  loadTransactions,
  saveTransactions,
  loadTasks,
  saveTasks,
  loadChatHistory,
  saveChatHistory,
} from './utils/storage';
import { getTodayJalali } from './utils/jalali';

export default function App() {
  const [activeTab, setActiveTab] = useState<'chat' | 'attendance' | 'accounting' | 'tasks' | 'workers'>('chat');

  // Persistent States
  const [workers, setWorkers] = useState<Worker[]>(loadWorkers);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(loadAttendance);
  const [transactions, setTransactions] = useState<FinancialTransaction[]>(loadTransactions);
  const [tasks, setTasks] = useState<TaskItem[]>(loadTasks);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(loadChatHistory);

  // Modals
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [receiptData, setReceiptData] = useState<{
    worker: Worker | null;
    earned: number;
    paid: number;
    balance: number;
  }>({
    worker: null,
    earned: 0,
    paid: 0,
    balance: 0,
  });

  // Sync to localStorage
  useEffect(() => {
    saveWorkers(workers);
  }, [workers]);

  useEffect(() => {
    saveAttendance(attendance);
  }, [attendance]);

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveChatHistory(chatHistory);
  }, [chatHistory]);

  const today = getTodayJalali();
  const todayPresentCount = attendance.filter((r) => r.date === today && (r.status === 'present' || r.status === 'half_day')).length;
  const pendingTasksCount = tasks.filter((t) => t.status !== 'completed').length;

  const handleOpenReceipt = (worker: Worker, earned: number, paid: number, balance: number) => {
    setReceiptData({ worker, earned, paid, balance });
  };

  const handleCloseReceipt = () => {
    setReceiptData({ worker: null, earned: 0, paid: 0, balance: 0 });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none">
      {/* Top Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenGuide={() => setShowGuideModal(true)}
        onOpenInstall={() => setShowInstallModal(true)}
        workerCount={workers.length}
        todayPresentCount={todayPresentCount}
        pendingTasksCount={pendingTasksCount}
      />

      {/* Main Tab Content */}
      <main className="flex-1 pb-16 sm:pb-8">
        {activeTab === 'chat' && (
          <AiChatTab
            workers={workers}
            setWorkers={setWorkers}
            attendance={attendance}
            setAttendance={setAttendance}
            transactions={transactions}
            setTransactions={setTransactions}
            tasks={tasks}
            setTasks={setTasks}
            chatHistory={chatHistory}
            setChatHistory={setChatHistory}
            onNavigateToTab={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'attendance' && (
          <AttendanceTab
            workers={workers}
            attendance={attendance}
            setAttendance={setAttendance}
          />
        )}

        {activeTab === 'accounting' && (
          <AccountingTab
            workers={workers}
            attendance={attendance}
            transactions={transactions}
            setTransactions={setTransactions}
            onOpenReceipt={handleOpenReceipt}
          />
        )}

        {activeTab === 'tasks' && (
          <TasksTab
            tasks={tasks}
            setTasks={setTasks}
            workers={workers}
          />
        )}

        {activeTab === 'workers' && (
          <WorkersTab
            workers={workers}
            setWorkers={setWorkers}
            attendance={attendance}
            transactions={transactions}
            onOpenReceipt={handleOpenReceipt}
          />
        )}
      </main>

      {/* Settlement Receipt Modal */}
      {receiptData.worker && (
        <ReceiptModal
          worker={receiptData.worker}
          earned={receiptData.earned}
          paid={receiptData.paid}
          balance={receiptData.balance}
          attendance={attendance}
          transactions={transactions}
          onClose={handleCloseReceipt}
        />
      )}

      {/* Help & Guide Modal */}
      {showGuideModal && (
        <GuideModal
          onClose={() => setShowGuideModal(false)}
          onGoToChat={() => {
            setShowGuideModal(false);
            setActiveTab('chat');
          }}
          onOpenInstall={() => {
            setShowGuideModal(false);
            setShowInstallModal(true);
          }}
        />
      )}

      {/* Android Install Modal */}
      {showInstallModal && (
        <InstallModal onClose={() => setShowInstallModal(false)} />
      )}
    </div>
  );
}
