import { getRequestConfig } from "next-intl/server";

const locales = ["ar", "en"] as const;
type Locale = (typeof locales)[number];

export default getRequestConfig(async ({ requestLocale }) => {
    const requested = await requestLocale;

    const locale: Locale =
        locales.includes(requested as Locale)
            ? (requested as Locale)
            : "ar";

    return {
        locale,
        messages: (await import(`../messages/${locale}.json`)).default,
    };
});