import { LANGUAGES, MESSAGES } from "./messages.js";

/** 用户主动选择后才写入。自动识别浏览器语言时不写，以免盖住下一次的浏览器语言。 */
const STORAGE_KEY = "haonuo-lang";

/** 从右向左书写的语言。 */
const RTL = new Set(["ar", "fa", "ur"]);

/**
 * 把浏览器语言标签折成站点支持的语言代码。
 * @param {string} tag 例如 zh-CN、pt-BR、fil-PH
 * @returns {string|null} 匹配到的语言代码；没有对应语言时返回 null
 */
export function matchLanguage(tag) {
  if (!tag) return null;
  const norm = String(tag).toLowerCase().replace(/_/g, "-");
  if (norm.startsWith("zh")) return "zh";
  const primary = norm.split("-")[0];
  if (primary === "tl" || primary === "fil") return "fil";
  if (primary === "in") return "id";
  return Object.prototype.hasOwnProperty.call(MESSAGES, primary) ? primary : null;
}

/**
 * 决定当前语言。用户选过则用保存值，否则按浏览器语言列表从上到下匹配。
 * @returns {string} 语言代码
 */
export function resolveLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && MESSAGES[saved]) return saved;
  } catch (error) {
    /* 隐私模式拒绝本地存储时，改为跟随浏览器。 */
  }
  const list = navigator.languages?.length ? navigator.languages : [navigator.language || "en"];
  for (const tag of list) {
    const code = matchLanguage(tag);
    if (code) return code;
  }
  return "en";
}

/**
 * 取一句文案，并把 {name} 换成变量。缺译文时回退到英文。
 * @param {string} lang 语言代码
 * @param {string} key 文案键
 * @param {Record<string, string|number>} [vars] 要替换的变量
 * @returns {string} 翻译后的句子
 */
export function translate(lang, key, vars = {}) {
  const pack = MESSAGES[lang] || MESSAGES.en;
  const template = pack[key] ?? MESSAGES.en[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? ""));
}

/**
 * 从元素或其页面上收集 {model}、{kind}。型号保持原文，类别再译一次。
 * @param {HTMLElement} node 当前节点
 * @param {string} lang 语言代码
 * @param {Record<string, string>} [fallback] 页面级变量
 * @returns {Record<string, string>} 可替换的变量
 */
function varsFrom(node, lang, fallback = {}) {
  const vars = { ...fallback };
  if (node.dataset.model) vars.model = node.dataset.model;
  if (node.dataset.kindKey) vars.kind = translate(lang, node.dataset.kindKey);
  return vars;
}

/**
 * 把文案写进页面，并设置 html 的 lang 与书写方向。
 * 带 data-i18n-title 的页面用自己的标题，不回退到旧目录标题。
 * @param {string} lang 语言代码
 * @returns {void}
 */
export function applyLanguage(lang) {
  const active = MESSAGES[lang] ? lang : "en";
  const root = document.documentElement;
  root.lang = active;
  root.dir = RTL.has(active) ? "rtl" : "ltr";
  const pageVars = varsFrom(root, active);
  const title = root.dataset.i18nTitle
    ? translate(active, root.dataset.i18nTitle, pageVars)
    : translate(active, "metaTitle");
  document.title = title;
  if (root.dataset.i18nTitle) {
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", title);
  }
  const description = document.querySelector('meta[name="description"]');
  if (description) {
    const text = root.dataset.i18nDescription
      ? translate(active, root.dataset.i18nDescription, pageVars)
      : translate(active, "metaDescription");
    description.setAttribute("content", text);
    if (root.dataset.i18nDescription) {
      const og = document.querySelector('meta[property="og:description"]');
      if (og) og.setAttribute("content", text);
    }
  }
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = translate(active, node.dataset.i18n, varsFrom(node, active, pageVars));
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    node.setAttribute("placeholder", translate(active, node.dataset.i18nPlaceholder));
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((node) => {
    node.setAttribute("aria-label", translate(active, node.dataset.i18nAria));
  });
  document.querySelectorAll("[data-i18n-alt]").forEach((node) => {
    node.alt = translate(active, node.dataset.i18nAlt, varsFrom(node, active, pageVars));
  });
  const select = document.querySelector("#language");
  if (select && select.value !== active) select.value = active;
}

/**
 * 记住用户选择并立即切换。
 * @param {string} lang 语言代码
 * @returns {void}
 */
export function chooseLanguage(lang) {
  if (!MESSAGES[lang]) return;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch (error) {
    /* 存不下时仍然切换当前这一页。 */
  }
  applyLanguage(lang);
  document.dispatchEvent(new CustomEvent("haonuo:lang", { detail: lang }));
}

/**
 * 按使用频率把语言填进下拉框。名称用各语言自己的写法。
 * @param {HTMLSelectElement} select 语言下拉框
 * @returns {void}
 */
export function fillLanguageSelect(select) {
  select.replaceChildren();
  for (const [code, name] of LANGUAGES) {
    const option = document.createElement("option");
    option.value = code;
    option.textContent = name;
    option.lang = code;
    select.append(option);
  }
}

/**
 * 语言切换后通知目录重绘。
 * @param {(lang: string) => void} listener 收到新语言代码的回调
 * @returns {void}
 */
export function onLanguageChange(listener) {
  document.addEventListener("haonuo:lang", (event) => listener(event.detail));
}
