import type { Metadata } from "next";
import "./globals.css";
import { LocaleProvider } from "../i18n/LocaleProvider";

export const metadata: Metadata = {
  title: "أثر | كلمات المرور والتشفير",
  description: "أنشئ كلمات مرور قوية واستكشف عالم التشفير داخل متصفحك.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className="[scrollbar-width:thin] [scrollbar-color:#262626_#f5f5f5]"
    >
      <body>
        <LocaleProvider>{children}</LocaleProvider>
      </body>
    </html>
  );
}
