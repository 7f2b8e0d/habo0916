import { mountWhatsApp } from "./contacts.js?v=lines";
import { MESSAGES } from "./messages.js";
import { PAGE_COPY } from "./page-copy.js";
import { HOME_COPY } from "./home-copy.js";
import {
  applyLanguage,
  chooseLanguage,
  fillLanguageSelect,
  onLanguageChange,
  resolveLanguage,
  translate,
} from "./i18n.js";

/** 下拉框和导航的无障碍名称。界面正文在 home-copy.js。 */
const CHROME = {
  en: { languageLabel: "Language", navLabel: "Primary", highlights: "Highlights", menu: "Menu" },
  zh: { languageLabel: "语言", navLabel: "主导航", highlights: "亮点", menu: "菜单" },
  hi: { languageLabel: "भाषा", navLabel: "मुख्य नेविगेशन", highlights: "विशेषताएँ", menu: "मेनू" },
  es: { languageLabel: "Idioma", navLabel: "Principal", highlights: "Destacados", menu: "Menú" },
  fr: { languageLabel: "Langue", navLabel: "Principal", highlights: "Points forts", menu: "Menu" },
  ar: { languageLabel: "اللغة", navLabel: "التنقل الرئيسي", highlights: "أبرز النقاط", menu: "القائمة" },
  bn: { languageLabel: "ভাষা", navLabel: "প্রধান নেভিগেশন", highlights: "বিশেষত্ব", menu: "মেনু" },
  pt: { languageLabel: "Idioma", navLabel: "Principal", highlights: "Destaques", menu: "Menu" },
  ru: { languageLabel: "Язык", navLabel: "Основное меню", highlights: "Преимущества", menu: "Меню" },
  ur: { languageLabel: "زبان", navLabel: "مرکزی نیویگیشن", highlights: "نمایاں نکات", menu: "مینو" },
  id: { languageLabel: "Bahasa", navLabel: "Utama", highlights: "Sorotan", menu: "Menu" },
  de: { languageLabel: "Sprache", navLabel: "Hauptnavigation", highlights: "Höhepunkte", menu: "Menü" },
  ja: { languageLabel: "言語", navLabel: "メインメニュー", highlights: "特長", menu: "メニュー" },
  mr: { languageLabel: "भाषा", navLabel: "मुख्य नेव्हिगेशन", highlights: "वैशिष्ट्ये", menu: "मेनू" },
  te: { languageLabel: "భాష", navLabel: "ప్రధాన నావిగేషన్", highlights: "ప్రత్యేకతలు", menu: "మెను" },
  tr: { languageLabel: "Dil", navLabel: "Ana menü", highlights: "Öne çıkanlar", menu: "Menü" },
  ta: { languageLabel: "மொழி", navLabel: "முதன்மை வழிசெலுத்தல்", highlights: "சிறப்புகள்", menu: "பட்டி" },
  vi: { languageLabel: "Ngôn ngữ", navLabel: "Điều hướng chính", highlights: "Điểm nổi bật", menu: "Menu" },
  ko: { languageLabel: "언어", navLabel: "기본 메뉴", highlights: "특징", menu: "메뉴" },
  fa: { languageLabel: "زبان", navLabel: "ناوبری اصلی", highlights: "نکات برجسته", menu: "منو" },
  it: { languageLabel: "Lingua", navLabel: "Principale", highlights: "Punti di forza", menu: "Menu" },
  th: { languageLabel: "ภาษา", navLabel: "เมนูหลัก", highlights: "จุดเด่น", menu: "เมนู" },
  pl: { languageLabel: "Język", navLabel: "Menu główne", highlights: "Atuty", menu: "Menu" },
  uk: { languageLabel: "Мова", navLabel: "Головне меню", highlights: "Переваги", menu: "Меню" },
  fil: { languageLabel: "Wika", navLabel: "Pangunahing menu", highlights: "Mga tampok", menu: "Menu" },
};

for (const [code, pack] of Object.entries(PAGE_COPY)) {
  if (MESSAGES[code]) Object.assign(MESSAGES[code], pack);
}
for (const [code, pack] of Object.entries(HOME_COPY)) {
  if (MESSAGES[code]) Object.assign(MESSAGES[code], pack, CHROME[code]);
}

/**
 * 图片替代文字跟着语言走。applyLanguage 只改文本节点。
 * @param {string} lang 语言代码
 * @returns {void}
 */
function paintAlt(lang) {
  document.querySelectorAll("[data-i18n-alt]").forEach((node) => {
    node.alt = translate(lang, node.dataset.i18nAlt);
  });
}

/**
 * 首页标题和描述用参考图文案，不沿用旧目录的标题。
 * @param {string} lang 语言代码
 * @returns {void}
 */
function paintPage(lang) {
  applyLanguage(lang);
  document.title = translate(lang, "homeMetaTitle");
  const description = document.querySelector('meta[name="description"]');
  if (description) description.setAttribute("content", translate(lang, "homeMetaDescription"));
  paintAlt(lang);
}

/**
 * 窄屏时用按钮展开首页导航。桌面宽度下按钮不显示。
 * @returns {void}
 */
function mountNav() {
  const button = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#site-nav");
  if (!button || !nav) return;
  button.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    button.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      button.setAttribute("aria-expanded", "false");
    });
  });
}

/**
 * 启动语言：先按浏览器或已保存的选择填充，再监听下拉框。
 * @returns {void}
 */
function boot() {
  mountWhatsApp();
  mountNav();
  const select = document.querySelector("#language");
  fillLanguageSelect(select);
  paintPage(resolveLanguage());
  select.addEventListener("change", (event) => chooseLanguage(event.target.value));
  onLanguageChange(paintPage);
}

try {
  boot();
} finally {
  document.documentElement.classList.add("ready");
}
