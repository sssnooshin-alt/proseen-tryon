import Link from "next/link";

const features = [
  { icon: "✦", title: "پرو مجازی", text: "لباس را در چند ثانیه روی تصویر خود امتحان کنید." },
  { icon: "◈", title: "استایلیست هوشمند", text: "برای هر موقعیت، پیشنهاد شخصی و کاربردی بگیرید." },
  { icon: "▦", title: "کمد دیجیتال", text: "تمام لباس‌هایتان را یک‌جا ذخیره و ترکیب کنید." },
  { icon: "⌁", title: "پروفایل سایز", text: "فرم بدن و اندازه‌ها را برای خرید دقیق نگه دارید." },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-white text-neutral-900">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <strong className="text-2xl font-semibold text-accent-600">
          <span className="font-display">ProSeen</span>
          <span>.</span>
        </strong>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-neutral-500 sm:block">برای استایل بهتر</span>
          <Link href="/login" className="rounded-full bg-accent-600 px-5 py-2.5 text-sm font-bold text-white">
            ورود
          </Link>
        </div>
      </nav>

      <section className="relative mx-auto max-w-7xl px-6 pb-24 pt-16 text-center">
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-[560px] max-w-5xl rounded-full bg-[radial-gradient(ellipse_at_top,oklch(var(--color-accent-100)/.7),transparent_65%)] blur-3xl" />
        <p className="mb-5 font-semibold text-accent-600">آینده‌ی خرید لباس اینجاست</p>
        <h1 className="mx-auto max-w-4xl text-5xl font-semibold leading-[1.25] tracking-tight text-neutral-900 sm:text-7xl">
          استایل خودت را
          <br />
          <span className="text-accent-600">قبل از خرید ببین.</span>
        </h1>
        <p className="mx-auto mt-7 max-w-2xl text-lg leading-9 text-neutral-600">
          با هوش مصنوعی پوش‌یار، لباس‌ها را روی خودت امتحان کن، کمدت را مدیریت کن و هر روز شیک‌تر بپوش.
        </p>
        <Link
          href="/login"
          className="mt-9 inline-flex rounded-2xl bg-accent-600 px-8 py-4 font-bold text-white shadow-xl shadow-accent-600/20 transition hover:bg-accent-700"
        >
          شروع رایگان ←
        </Link>
      </section>

      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-6 pb-20 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((f) => (
          <article key={f.title} className="rounded-3xl border bg-white/70 p-6 text-right shadow-sm backdrop-blur">
            <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-100 text-2xl text-accent-600">
              {f.icon}
            </div>
            <h2 className="mb-2 text-lg font-bold text-neutral-900">{f.title}</h2>
            <p className="text-sm leading-7 text-neutral-500">{f.text}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
