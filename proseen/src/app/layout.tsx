import "@/styles/globals.css"; import type { Metadata } from "next";
export const metadata: Metadata = { title: "ProSeen | استایل هوشمند", description: "پرو مجازی لباس و دستیار استایل هوشمند" };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="fa" dir="rtl"><body>{children}</body></html>; }