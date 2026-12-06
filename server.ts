import express from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Initialize Google GenAI client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Endpoint: AI Persian Voice/Chat Assistant
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { message, context } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'پیام ارسال شده نامعتبر است' });
    }

    if (!ai) {
      return res.status(500).json({
        error: 'کلید دسترسی هوش مصنوعی تنظیم نشده است (GEMINI_API_KEY)',
        fallback: true
      });
    }

    const systemInstruction = `
شما "دستیار هوشمند کارپلاس" هستید، یک سیستم مدیریت کارکرد روزانه کارگران، حسابداری کارگاهی و لیست وظایف به زبان فارسی برای کارفرمایان و پیمانکاران.
کاربر به زبان محاوره‌ای یا رسمی فارسی با شما صحبت می‌کند یا پیام می‌فرستد (مانند: "امروز علی ۸ ساعت کار کرد و ۵۰۰ هزار تومن مساعده گرفت"، "رضا نیم روز اومد"، "یک تسک خرید سیمان برای فردا بذار"، یا "حساب ممد چقدر شد").

اطلاعات فعلی سیستم:
لیست کارگران موجود: ${JSON.stringify(context?.workers || [])}
تاریخ امروز شمسی: ${context?.todayJalali || '۱۴۰۵/۰۱/۲۵'}

وظیفه شما:
۱. تحلیل متن پیام کاربر و استخراج دقیق عملیات‌ها (اکشن‌ها).
۲. در صورت اشاره به کارگر، نام او را با کارگران موجود تطبیق دهید یا اگر کارگر جدیدی بود، او را ایجاد کنید.
۳. مقادیر مالی (تومان/هزار تومان/میلیون) را به عدد خالص تومان تبدیل کنید. مثلا "۵۰۰ تومن" در کارگاه معمولا "۵۰۰,۰۰۰ تومان" است مگر اینکه تصریح شده باشد. "۲ میلیون" = 2000000.
۴. ساعات کارکرد روزانه (استاندارد، اضافه‌کاری، یا نیمه‌وقت که معادل ۴ یا ۵ ساعت است) را مشخص کنید.
۵. پاسخ دوستانه و خلاصه و شفاف به زبان فارسی تولید کنید که به کاربر گزارش دهد چه مواردی ثبت یا بررسی شد.

خروجی شما الزاما باید فقط و فقط یک ساختار JSON معتبر به شکل زیر باشد (بدون کد بلاک متفرقه):
{
  "reply": "متن پاسخ فارسی به کاربر به صورت خلاصه و دقیق",
  "actions": [
    {
      "type": "RECORD_ATTENDANCE",
      "workerName": "نام کارگر",
      "hoursWorked": 8,
      "overtimeHours": 2,
      "date": "۱۴۰۵/۰۱/۲۵",
      "note": "توضیح کار انجام شده مثلا گچ‌کاری سالن"
    },
    {
      "type": "RECORD_PAYMENT",
      "workerName": "نام کارگر",
      "amount": 500000,
      "paymentType": "مساعده", // مساعده | دستمزد | پاداش | سایر
      "description": "مساعده نقدی روزانه",
      "date": "۱۴۰۵/۰۱/۲۵"
    },
    {
      "type": "ADD_TASK",
      "title": "عنوان کار مثلا خرید ۲۰ پاکت سیمان تیپ ۲",
      "assignedTo": "نام کارگر یا خالی",
      "priority": "بالا", // بالا | متوسط | پایین
      "dueDate": "فردا یا تاریخ"
    },
    {
      "type": "ADD_WORKER",
      "name": "نام کارگر جدید",
      "role": "بنا / گچ‌کار / کارگر ساده / ...",
      "dailyWage": 600000
    },
    {
      "type": "RECORD_EXPENSE",
      "title": "خرید ماسه یا ناهار کارگران",
      "amount": 350000,
      "category": "مصالح / ابزار / خوراک / سایر"
    }
  ]
}
اگر کاربر صرفا سوال عمومی پرسید (مثلا "سلام چطور کار می‌کنی؟" یا سوال تحلیلی)، آرایه actions را خالی بگذارید و فقط در reply به گرمی راهنمایی کنید.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: message,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: 'application/json',
      },
    });

    const text = response.text || '{}';
    let parsedData;
    try {
      parsedData = JSON.parse(text);
    } catch {
      parsedData = {
        reply: text,
        actions: []
      };
    }

    res.json(parsedData);
  } catch (err: any) {
    console.error('Gemini API Error:', err);
    res.status(500).json({
      error: 'خطا در ارتباط با دستیار هوشمند: ' + (err?.message || 'خطای ناشناخته'),
      details: err?.message
    });
  }
});

// Setup Vite middleware in dev or static files in production
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
