"use client";
import { useState } from "react";
import Link from "next/link";

export default function Login() {
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!sent) {
      const r = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      if (r.ok) setSent(true);
    } else {
      await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ phone, code }),
      });
      location.href = "/try-on";
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-6 text-neutral-900">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-12 block text-center text-2xl font-semibold text-accent-600">
          <span className="font-display">ProSeen</span>
        </Link>
        <div className="rounded-3xl border bg-white p-8 shadow-xl">
          <h1 className="text-2xl font-bold text-neutral-900">خوش آمدید</h1>
          <p className="mt-2 text-sm text-neutral-500">
            {sent ? "کد ارسال‌شده را وارد کنید" : "برای ورود شماره موبایل خود را وارد کنید"}
          </p>
          <form onSubmit={submit} className="mt-8 space-y-5">
            {!sent ? (
              <input
                required
                dir="ltr"
                pattern="09[0-9]{9}"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09123456789"
                className="w-full rounded-xl border bg-transparent px-4 py-3 text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
              />
            ) : (
              <input
                required
                dir="ltr"
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="کد ۶ رقمی"
                className="w-full rounded-xl border bg-transparent px-4 py-3 text-center text-neutral-900 tracking-[.5em] outline-none placeholder:text-neutral-400 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
              />
            )}
            <button className="w-full rounded-xl bg-accent-600 py-3 font-bold text-white">
              {sent ? "تأیید و ورود" : "دریافت کد ورود"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
