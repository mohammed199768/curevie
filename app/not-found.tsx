import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "الصفحة غير موجودة | Page not found",
  robots: { index: false, follow: true },
};

/** Addresses outside /ar and /en (unknown files, wrong language codes): no language is known, so it shows both. */
export default function RootNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-brand-surface px-4 text-center text-brand-ink">
      <div dir="rtl" lang="ar">
        <h1 className="text-2xl font-bold text-brand-primary">الصفحة غير موجودة</h1>
        <Link href="/ar" className="mt-3 inline-block text-base font-semibold text-brand-primary underline">
          الرئيسية بالعربي
        </Link>
      </div>
      <div dir="ltr" lang="en">
        <p className="text-xl font-bold text-brand-primary">Page not found</p>
        <Link href="/en" className="mt-3 inline-block text-base font-semibold text-brand-primary underline">
          Home in English
        </Link>
      </div>
    </main>
  );
}
