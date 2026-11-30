import { PRODUCTS } from "./products.js";
import { whatsappHref } from "./contacts.js";
import {
  applyLanguage,
  chooseLanguage,
  fillLanguageSelect,
  onLanguageChange,
  resolveLanguage,
  translate,
} from "./i18n.js";
import { mountCatalog } from "./catalog.js";

/**
 * 给页上的 WhatsApp 入口写上当前语言的预填消息。
 * @param {string} lang 语言代码
 * @returns {void}
 */
function refreshContactLinks(lang) {
  const text = translate(lang, "generalMessage");
  document.querySelectorAll("a[data-phone]").forEach((link) => {
    link.href = whatsappHref(link.dataset.phone, text);
  });
}

/**
 * 启动页面：先定语言，再接上目录和询价链接。
 * @returns {void}
 */
function boot() {
  const select = document.querySelector("#language");
  const initial = resolveLanguage();
  fillLanguageSelect(select);
  applyLanguage(initial);
  refreshContactLinks(initial);
  document.querySelector("#model-total").textContent = String(PRODUCTS.length);
  document.querySelector("#year").textContent = String(new Date().getFullYear());

  const catalog = mountCatalog();
  select.addEventListener("change", (event) => chooseLanguage(event.target.value));
  onLanguageChange((lang) => {
    refreshContactLinks(lang);
    catalog.refresh();
  });
  document.querySelector("#browse").addEventListener("click", () => {
    window.setTimeout(() => document.querySelector("#model-search").focus(), 0);
  });
}

try {
  boot();
} finally {
  document.documentElement.classList.add("ready");
}
