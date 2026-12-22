import {useLocation} from "react-router-dom";

const LOCALE_COOKIE = "NEXT_LOCALE";
const SUPPORTED_LOCALES = ["vi", "en"] as const;
type Locale = (typeof SUPPORTED_LOCALES)[number];

// Get locale from cookie
export function getLocaleFromCookie(): Locale {
	if (typeof document === "undefined") return "vi";
	const cookie = document.cookie
		.split("; ")
		.find((row) => row.startsWith(`${LOCALE_COOKIE}=`));
	const value = cookie?.split("=")[1];
	return SUPPORTED_LOCALES.includes(value as Locale) ? (value as Locale) : "vi";
}

// Get locale from browser (Accept-Language header) - only for first visit
export function getBrowserLocale(): Locale {
	if (typeof navigator === "undefined") return "vi";
	const lang = navigator.language.split("-")[0].toLowerCase();
	return SUPPORTED_LOCALES.includes(lang as Locale) ? (lang as Locale) : "vi";
}

// Hook to get current locale: from the page URL (/en/..., /vi/...), else from the cookie
export function useLocale(): Locale {
	const segment = useLocation().pathname.split("/")[1] as Locale;
	return SUPPORTED_LOCALES.includes(segment) ? segment : getLocaleFromCookie();
}

// Set locale in cookie
export function setLocaleInCookie(locale: Locale): void {
	document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000`;
}

// Get stored locale (from cookie), or null if first visit
export function getStoredLocale(): Locale | null {
	if (typeof document === "undefined") return null;
	const cookie = document.cookie
		.split("; ")
		.find((row) => row.startsWith(`${LOCALE_COOKIE}=`));
	const value = cookie?.split("=")[1];
	if (!value) return null;
	return SUPPORTED_LOCALES.includes(value as Locale) ? (value as Locale) : null;
}
