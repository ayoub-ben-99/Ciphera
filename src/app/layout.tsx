import "./globals.css";
import { LocaleProvider } from "../i18n/LocaleProvider";
import { generateMetadata } from "./tools/generateMetadata";

export { generateMetadata };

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