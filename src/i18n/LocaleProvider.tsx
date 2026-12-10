"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  NextIntlClientProvider,
  useTranslations,
  useMessages,
} from "next-intl";
import ar from "../messages/ar.json";
import en from "../messages/en.json";

type Lang = "ar" | "en";
export type UIStrings = { [K in keyof typeof ar.ui]: string };
export type CipherText = {
  year: string;
  inventor: string;
  story: string;
  how: Record<string, string>;
  keyLabel?: string;
};
type LocaleContextValue = { lang: Lang; change: () => void };
const LocaleContext = createContext<LocaleContextValue | null>(null);
const messages = { ar, en };

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("ar");
  useEffect(() => {
    const saved = localStorage.getItem("athar-language");
    if (saved === "ar" || saved === "en") setLang(saved);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  function change() {
    const next = lang === "ar" ? "en" : "ar";
    setLang(next);
    localStorage.setItem("athar-language", next);
  }
  return (
    <LocaleContext.Provider value={{ lang, change }}>
      <NextIntlClientProvider
        locale={lang}
        messages={messages[lang]}
        timeZone="UTC"
      >
        {children}
      </NextIntlClientProvider>
    </LocaleContext.Provider>
  );
}

export function useLang() {
  const locale = useContext(LocaleContext);
  if (!locale) throw new Error("LocaleProvider is missing");
  const translate = useTranslations("ui");
  const t = Object.fromEntries(
    (Object.keys(ar.ui) as (keyof UIStrings)[]).map((key) => [
      key,
      translate(key),
    ]),
  ) as UIStrings;
  return { ...locale, t };
}

export function useCipherTranslations() {
  const messages = useMessages();
  return messages.ciphers as unknown as Record<string, CipherText>;
}
