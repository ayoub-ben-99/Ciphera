import type { Metadata } from "next";
import "./globals.css";
import { LocaleProvider } from "../i18n/LocaleProvider";

export const metadata: Metadata = {
  title: "سيفرا | كلمات المرور والتشفير",
  description: "أنشئ كلمات مرور قوية واستكشف عالم التشفير داخل متصفحك.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      suppressHydrationWarning
      lang="ar"
      dir="rtl"
      className="[scrollbar-width:thin] [scrollbar-color:#262626_#f5f5f5] dark:[scrollbar-color:#a3a3a3_#171717]"
    >
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{const t=localStorage.getItem("athar-theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`,
          }}
        />
        <LocaleProvider>{children}</LocaleProvider>
      </body>
    </html>
  );
}
