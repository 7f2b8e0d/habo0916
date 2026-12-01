import { mountWhatsApp, rememberedContact, whatsappHref } from "./contacts.js?v=lines";
import { MESSAGES } from "./messages.js";
import { PAGE_COPY } from "./page-copy.js";
import { applyLanguage, chooseLanguage, fillLanguageSelect, resolveLanguage } from "./i18n.js";

for (const [code, pack] of Object.entries(PAGE_COPY)) {
  if (MESSAGES[code]) Object.assign(MESSAGES[code], pack);
}

/**
 * 把询盘表单收成一段可发给 WhatsApp 的英文。
 * @param {FormData} data 表单字段
 * @returns {string} 预填消息
 */
export function inquiryText(data) {
  const line = (label, key) => `${label}: ${String(data.get(key) || "").trim()}`;
  return [
    "Hello, I would like to inquire about INJETRON diesel fuel injection products.",
    line("Name", "name"),
    line("Company", "company"),
    line("Email", "email"),
    line("Country", "country"),
    line("Product interest", "interest"),
    line("Quantity", "quantity"),
    line("Message", "message"),
  ].join("\n");
}

/**
 * 打开移动导航。按钮只切换当前导航的展开状态。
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
}

/**
 * 按型号过滤已经写在页面上的产品卡片。连字符和空格不参与比较。
 * @returns {void}
 */
function mountSearch() {
  const input = document.querySelector("#model-search");
  const cards = [...document.querySelectorAll(".catalog-card")];
  const empty = document.querySelector("#catalog-empty");
  if (!input || cards.length === 0) return;
  const apply = () => {
    const needle = input.value.toLowerCase().replace(/[^a-z0-9]/g, "");
    let shown = 0;
    cards.forEach((card) => {
      const model = card.dataset.model.toLowerCase().replace(/[^a-z0-9]/g, "");
      const match = needle === "" || model.includes(needle);
      card.hidden = !match;
      if (match) shown += 1;
    });
    if (empty) empty.hidden = shown !== 0;
  };
  input.addEventListener("input", apply);
  if (location.hash === "#search") input.focus();
}

/**
 * 把询盘交给已经记住的那一条 WhatsApp。页面不保存表单。
 * @returns {void}
 */
function mountInquiry() {
  const form = document.querySelector("#inquiry");
  if (!form) return;
  const params = new URLSearchParams(location.search);
  const model = params.get("model");
  const message = form.querySelector("[name=message]");
  if (model && message && !message.value) {
    message.value = `Please quote model ${model}.`;
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const href = whatsappHref(rememberedContact().phone, inquiryText(new FormData(form)));
    const status = form.querySelector(".form-status");
    if (status) status.textContent = "Opening WhatsApp with your inquiry.";
    window.open(href, "_blank", "noopener");
  });
}

/**
 * 给内页装上与首页相同的语言选择。文案在 page-copy.js。
 * @returns {void}
 */
function mountLanguage() {
  const select = document.querySelector("#language");
  if (!select) return;
  fillLanguageSelect(select);
  applyLanguage(resolveLanguage());
  select.addEventListener("change", (event) => chooseLanguage(event.target.value));
}

try {
  mountWhatsApp();
  mountNav();
  mountSearch();
  mountInquiry();
  mountLanguage();
} finally {
  document.documentElement.classList.add("ready");
}
