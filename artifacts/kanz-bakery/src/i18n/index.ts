import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en";
import ar from "./locales/ar";
import de from "./locales/de";
import fr from "./locales/fr";

export const LANGUAGES = [
  { code: "en", label: "English", dir: "ltr" },
  { code: "ar", label: "العربية", dir: "rtl" },
  { code: "de", label: "Deutsch", dir: "ltr" },
  { code: "fr", label: "Français", dir: "ltr" },
] as const;

export type LangCode = (typeof LANGUAGES)[number]["code"];

const savedLang = localStorage.getItem("kanz-lang") as LangCode | null;
const defaultLang: LangCode = savedLang || "en";

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ar: { translation: ar },
    de: { translation: de },
    fr: { translation: fr },
  },
  lng: defaultLang,
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});

// Apply RTL/LTR and lang attribute on startup
const applyDir = (lang: LangCode) => {
  const entry = LANGUAGES.find((l) => l.code === lang);
  document.documentElement.dir = entry?.dir ?? "ltr";
  document.documentElement.lang = lang;
};

applyDir(defaultLang);

i18n.on("languageChanged", (lang) => {
  applyDir(lang as LangCode);
  localStorage.setItem("kanz-lang", lang);
});

export default i18n;
