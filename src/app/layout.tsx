import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "أثر | كلمات المرور والتشفير",
  description: "أنشئ كلمات مرور قوية واستكشف عالم التشفير داخل متصفحك.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
