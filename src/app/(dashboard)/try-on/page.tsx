"use client";

import { useState, useEffect } from "react";
import BeforeAfterSlider from "@/components/BeforeAfterSlider";

type TryOnModel = "FASHN" | "FLUX";

const MODELS: { id: TryOnModel; cost: string; desc: string }[] = [
  { id: "FASHN", cost: "$0.075 / هر تصویر", desc: "کیفیت بالاتر · ۳ اعتبار" },
  { id: "FLUX", cost: "$0.025 / هر تصویر", desc: "سریع و اقتصادی · ۱ اعتبار" },
];

export default function TryOn() {
  const [model, setModel] = useState<TryOnModel>("FASHN");
  const [person, setPerson] = useState("");
  const [garment, setGarment] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/wardrobe")
      .then((r) => r.json())
      .then((d) => {
        setProfile(d.profile);
        setHistory(d.history || []);
      });
  }, []);

  async function run() {
    setLoading(true);
    setError("");
    try {
      const r = await fetch("/api/try-on", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ personImageUrl: person, garmentImageUrl: garment, model }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "در اجرای پرو خطایی رخ داد");
      setResult(d.resultUrl);
      const h = await fetch("/api/wardrobe").then((x) => x.json());
      setHistory(h.history || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطای نامشخص");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <header className="mb-10">
        <p className="text-sm font-semibold text-accent-600">استودیو</p>
        <h1 className="mt-2 text-3xl font-extrabold">پرو مجازی لباس</h1>
        <p className="mt-2 text-neutral-500">تصویر خودت و لباس را بارگذاری کن تا نتیجه را ببینی.</p>
      </header>

      {profile && (
        <p className="mb-5 rounded-2xl border border-border bg-accent-soft px-4 py-3 text-sm text-text">
          پروفایل شما: قد {profile.height || "—"}، وزن {profile.weight || "—"}، سایز کفش{" "}
          {profile.shoeSize || "—"} ·{" "}
          <a className="font-semibold text-accent underline" href="/wardrobe">
            ویرایش مشخصات
          </a>
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-5">
          <Upload label="تصویر شخص" value={person} setValue={setPerson} />
          <Upload label="تصویر لباس" value={garment} setValue={setGarment} />

          <div>
            <p className="mb-3 text-sm font-semibold">مدل هوش مصنوعی</p>
            <div className="grid grid-cols-2 gap-3">
              {MODELS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setModel(m.id)}
                  className={`rounded-2xl border p-4 text-right ${
                    model === m.id ? "border-accent-500 bg-accent-soft" : "border-border"
                  }`}
                >
                  <b>{m.id}</b>
                  <span className="mt-1 block text-xs text-neutral-500">
                    {m.cost} · {m.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <button
            disabled={!person || !garment || loading}
            onClick={run}
            className="w-full rounded-2xl bg-accent-600 py-4 font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? (
              <span>در حال ساخت تصویر…</span>
            ) : (
              <span>
                اجرای پرو مجازی · {model === "FASHN" ? "۳" : "۱"} اعتبار
              </span>
            )}
          </button>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
        </div>

        <div className="flex min-h-[420px] items-center justify-center overflow-hidden rounded-3xl border bg-surface">
          {result && person ? (
            <BeforeAfterSlider before={person} after={result} />
          ) : (
            <div className="text-center text-neutral-400">
              <div className="mb-3 text-5xl">✦</div>
              <p>نتیجه اینجا نمایش داده می‌شود</p>
            </div>
          )}
        </div>
      </div>

      <section className="mt-10">
        <h2 className="mb-4 text-xl font-semibold">پروهای اخیر</h2>
        <div className="flex gap-3 overflow-x-auto">
          {history.slice(0, 8).map((h: any) => (
            <img
              key={h.id}
              src={h.imageUrl}
              alt="پرو"
              className="h-24 w-24 shrink-0 rounded-xl border border-border object-cover"
            />
          ))}
          {!history.length && (
            <p className="text-sm text-muted">تاریخچه پروهای شما اینجا نمایش داده می‌شود.</p>
          )}
        </div>
      </section>
    </div>
  );
}

function Upload({
  label,
  value,
  setValue,
}: {
  label: string;
  value: string;
  setValue: (x: string) => void;
}) {
  return (
    <label className="block cursor-pointer rounded-2xl border-2 border-dashed p-5 hover:border-accent-500">
      <span className="text-sm font-semibold">{label}</span>
      <input
        type="url"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="https://…"
        className="mt-3 w-full rounded-lg border bg-transparent px-3 py-2 text-sm"
      />
      <span className="mt-2 block text-xs text-neutral-400">فعلاً URL تصویر را وارد کنید</span>
    </label>
  );
}
