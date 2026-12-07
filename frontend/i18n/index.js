import { createContext, useContext, useEffect, useState } from "react";
import { getLanguage, saveLanguage } from "../storage/AuthStorage";
import my from "./my";
import th from "./th";

// Keys are the English text itself: English needs no dictionary, and a missing translation shows English.
export const languages = [
  { code: "my", flag: "🇲🇲", name: "မြန်မာ" },
  { code: "en", flag: "🇬🇧", name: "English" },
  { code: "th", flag: "🇹🇭", name: "ไทย" },
];
const dictionaries = { my, th };
let current = "en";

export function t(text, vars) {
  if (typeof text !== "string") return text;
  const out = dictionaries[current]?.[text] ?? text;
  return vars ? out.replace(/\{(\w+)\}/g, (m, key) => (key in vars ? String(vars[key]) : m)) : out;
}

const calendars = {
  en: {
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    mons: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    weekdays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    wds: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    yearOffset: 0,
    patterns: { dayMonth: "{d} {month}", long: "{weekday}, {d} {month}", full: "{d} {month} {year}" },
  },
  my: {
    months: ["ဇန်နဝါရီ", "ဖေဖော်ဝါရီ", "မတ်", "ဧပြီ", "မေ", "ဇွန်", "ဇူလိုင်", "ဩဂုတ်", "စက်တင်ဘာ", "အောက်တိုဘာ", "နိုဝင်ဘာ", "ဒီဇင်ဘာ"],
    mons: ["ဇန်", "ဖေ", "မတ်", "ဧပြီ", "မေ", "ဇွန်", "ဇူ", "ဩ", "စက်", "အောက်", "နို", "ဒီ"],
    weekdays: ["တနင်္ဂနွေ", "တနင်္လာ", "အင်္ဂါ", "ဗုဒ္ဓဟူး", "ကြာသပတေး", "သောကြာ", "စနေ"],
    wds: ["နွေ", "လာ", "ဂါ", "ဟူး", "တေး", "ကြာ", "နေ"],
    yearOffset: 0,
    patterns: { dayMonth: "{month} {d} ရက်", long: "{weekday}နေ့၊ {month} {d} ရက်", full: "{year} {month} {d} ရက်" },
  },
  th: {
    months: ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"],
    mons: ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."],
    weekdays: ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"],
    wds: ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."],
    yearOffset: 543, // Thai dates use the Buddhist era
    patterns: { dayMonth: "{d} {month}", long: "วัน{weekday}ที่ {d} {month}", full: "{d} {month} {year}" },
  },
};

// formatDate(date, "long") uses the language's own word order; raw tokens also work: "{wd}", "{mon}", "{d}".
export function formatDate(value, pattern = "dayMonth") {
  const date = new Date(value);
  if (isNaN(date)) return "";
  const c = calendars[current];
  return (c.patterns[pattern] || pattern).replace(/\{(\w+)\}/g, (m, key) => ({
    d: date.getDate(),
    month: c.months[date.getMonth()],
    mon: c.mons[date.getMonth()],
    weekday: c.weekdays[date.getDay()],
    wd: c.wds[date.getDay()],
    year: date.getFullYear() + c.yearOffset,
  })[key] ?? m);
}

const deviceLanguage = () => {
  try {
    const code = Intl.DateTimeFormat().resolvedOptions().locale.slice(0, 2);
    return dictionaries[code] ? code : "en";
  } catch {
    return "en";
  }
};

const I18nContext = createContext({ lang: "en", setLang: () => {} });

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(null);

  useEffect(() => {
    getLanguage().then((saved) => {
      current = languages.some((l) => l.code === saved) ? saved : deviceLanguage();
      setLangState(current);
    });
  }, []);

  const setLang = (code) => {
    current = code;
    setLangState(code);
    saveLanguage(code);
  };

  if (!lang) return null;
  return <I18nContext.Provider value={{ lang, setLang }}>{children}</I18nContext.Provider>;
}

// Calling this hook is what re-renders a component when the language changes.
export const useI18n = () => ({ ...useContext(I18nContext), t, formatDate });
