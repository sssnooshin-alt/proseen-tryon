# پوش‌یار

پلتفرم SaaS پرو مجازی با Next.js 14، Prisma و Fal.ai.

## اجرا

1. `cp .env.example .env` و مقادیر را تنظیم کنید.
2. `npm install`
3. `npx prisma migrate dev --name init`
4. `npm run dev`

تصاویر پرو مجازی باید URL عمومی HTTPS داشته باشند. برای SMS واقعی، منطق ارسال در route ارسال OTP را به سرویس پیامکی خود متصل کنید.
