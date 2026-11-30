import { PRODUCTS, imageSrc } from "./products.js";
import { CONTACTS, whatsappHref } from "./contacts.js";
import { translate } from "./i18n.js";

/** 一页展示的型号数。62 个型号大约六页，翻页比一次铺开更容易找。 */
const PAGE_SIZE = 12;

/**
 * 去掉符号后再比较型号，连字符和空格不影响搜索。
 * @param {string} value 原始型号或用户输入
 * @returns {string} 只含小写字母和数字的型号
 */
function compactModel(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]/g, "");
}

/**
 * 零件类别的显示名。卡特型号在类别后面加品牌。
 * @param {{kind: string, mark?: string}} product 产品
 * @param {string} lang 语言代码
 * @returns {string} 类别文案
 */
function kindLabel(product, lang) {
  const base = translate(lang, product.kind === "pump" ? "kindPump" : "kindInjector");
  if (product.mark === "caterpillar") return `${base} · ${translate(lang, "badgeCat")}`;
  return base;
}

/**
 * 按型号字母序排列，同一编号只出现一次。
 * @returns {Array<{model: string, kind: string, mark?: string}>} 排好序的目录
 */
function orderedProducts() {
  return [...PRODUCTS].sort((a, b) => a.model.localeCompare(b.model, "en", { sensitivity: "base" }));
}

/**
 * 按搜索词和类别筛出型号。
 * @param {Array<{model: string, kind: string, mark?: string}>} products 全部产品
 * @param {string} query 用户输入
 * @param {string} kind all、injector 或 pump
 * @returns {Array<{model: string, kind: string, mark?: string}>} 命中的产品
 */
function matchingProducts(products, query, kind) {
  const needle = compactModel(query);
  return products.filter((product) => {
    const kindOk = kind === "all" || product.kind === kind;
    const modelOk = needle === "" || compactModel(product.model).includes(needle);
    return kindOk && modelOk;
  });
}

/**
 * 挂上目录：搜索、筛选、分页，以及大图询价。
 * @returns {{refresh: () => void}} 语言切换时重绘的方法
 */
export function mountCatalog() {
  const nodes = {
    form: document.querySelector("#search-form"),
    search: document.querySelector("#model-search"),
    filters: document.querySelector("#filters"),
    grid: document.querySelector("#product-grid"),
    pager: document.querySelector("#pager"),
    empty: document.querySelector("#empty"),
    count: document.querySelector("#result-count"),
    viewer: document.querySelector("#viewer"),
    photo: document.querySelector("#viewer-photo"),
    kind: document.querySelector("#viewer-kind"),
    model: document.querySelector("#viewer-model"),
    links: document.querySelector("#viewer-links"),
  };
  const products = orderedProducts();
  const state = { query: "", kind: "all", page: 1, opened: "" };

  /**
   * 把一个型号画成可打开的卡片。
   * @param {{model: string, kind: string, mark?: string}} product 产品
   * @param {string} lang 语言代码
   * @returns {HTMLButtonElement} 卡片按钮
   */
  function createCard(product, lang) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "card";
    button.dataset.model = product.model;

    const shot = document.createElement("span");
    shot.className = "shot";
    shot.dataset.model = product.model;
    const img = document.createElement("img");
    img.src = imageSrc(product.model);
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("error", () => shot.classList.add("is-missing"));
    shot.append(img);

    const kind = document.createElement("span");
    kind.className = "kind";
    kind.textContent = kindLabel(product, lang);

    const model = document.createElement("span");
    model.className = "model";
    model.dir = "ltr";
    model.textContent = product.model;

    button.append(shot, kind, model);
    button.setAttribute("aria-label", `${kind.textContent} ${product.model}`);
    return button;
  }

  /**
   * 画分页里的一个按钮。
   * @param {string} label 按钮文字
   * @param {number} page 点下去要去的页码
   * @param {boolean} disabled 是否不可点
   * @returns {HTMLButtonElement} 分页按钮
   */
  function pageButton(label, page, disabled) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "page-btn";
    button.textContent = label;
    button.dataset.page = String(page);
    button.disabled = disabled;
    return button;
  }

  /**
   * 填充分页按钮。只有一页时不显示翻页条。
   * @param {number} pages 总页数
   * @param {string} lang 语言代码
   * @returns {void}
   */
  function renderPager(pages, lang) {
    nodes.pager.replaceChildren();
    nodes.pager.hidden = pages < 2;
    if (pages < 2) return;
    nodes.pager.setAttribute(
      "aria-label",
      translate(lang, "pageLabel", { page: state.page, pages })
    );
    nodes.pager.append(pageButton(translate(lang, "prev"), state.page - 1, state.page === 1));
    for (let page = 1; page <= pages; page += 1) {
      const button = pageButton(String(page), page, false);
      button.setAttribute("aria-label", translate(lang, "pageJump", { page }));
      if (page === state.page) {
        button.classList.add("is-current");
        button.setAttribute("aria-current", "page");
      }
      nodes.pager.append(button);
    }
    nodes.pager.append(pageButton(translate(lang, "next"), state.page + 1, state.page === pages));
  }

  /**
   * 打开大图，并放上带型号的 WhatsApp 链接。
   * @param {{model: string, kind: string, mark?: string}} product 产品
   * @returns {void}
   */
  function paintViewer(product) {
    const lang = document.documentElement.lang || "en";
    nodes.photo.alt = product.model;
    nodes.photo.src = imageSrc(product.model);
    nodes.kind.textContent = kindLabel(product, lang);
    nodes.model.textContent = product.model;
    const quote = translate(lang, "quoteMessage", { model: product.model });
    nodes.links.replaceChildren(
      ...CONTACTS.map((contact) => {
        const link = document.createElement("a");
        link.className = "button wa";
        link.href = whatsappHref(contact.phone, quote);
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        const action = document.createElement("span");
        action.textContent = translate(lang, "openWhatsapp");
        const number = document.createElement("b");
        number.dir = "ltr";
        number.textContent = contact.display;
        link.append(action, number);
        return link;
      })
    );
  }

  /**
   * 按当前搜索、类别和页码重画目录。
   * @returns {void}
   */
  function render() {
    const lang = document.documentElement.lang || "en";
    const found = matchingProducts(products, state.query, state.kind);
    const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
    if (state.page > pages) state.page = pages;
    if (state.page < 1) state.page = 1;
    const start = (state.page - 1) * PAGE_SIZE;
    const visible = found.slice(start, start + PAGE_SIZE);
    const isEmpty = found.length === 0;

    nodes.count.textContent = translate(lang, "resultCount", { n: found.length });
    nodes.empty.hidden = !isEmpty;
    nodes.grid.hidden = isEmpty;
    nodes.grid.replaceChildren(...visible.map((product) => createCard(product, lang)));
    renderPager(isEmpty ? 1 : pages, lang);

    nodes.filters.querySelectorAll("button[data-kind]").forEach((button) => {
      const on = button.dataset.kind === state.kind;
      button.classList.toggle("is-on", on);
      button.setAttribute("aria-pressed", String(on));
    });

    if (nodes.viewer.open && state.opened) {
      const opened = products.find((product) => product.model === state.opened);
      if (opened) paintViewer(opened);
    }
  }

  nodes.form.addEventListener("submit", (event) => event.preventDefault());
  nodes.search.addEventListener("input", () => {
    state.query = nodes.search.value;
    state.page = 1;
    render();
  });
  nodes.filters.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-kind]");
    if (!button) return;
    state.kind = button.dataset.kind;
    state.page = 1;
    render();
  });
  nodes.pager.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-page]");
    if (!button || button.disabled) return;
    const page = Number(button.dataset.page);
    if (page === state.page) return;
    state.page = page;
    render();
    document.getElementById("catalog").scrollIntoView({ block: "start" });
  });
  nodes.grid.addEventListener("click", (event) => {
    const card = event.target.closest("button[data-model]");
    if (!card) return;
    const product = products.find((item) => item.model === card.dataset.model);
    if (!product) return;
    state.opened = product.model;
    paintViewer(product);
    if (!nodes.viewer.open) nodes.viewer.showModal();
  });
  document.querySelector("#viewer-close").addEventListener("click", () => nodes.viewer.close());
  nodes.viewer.addEventListener("close", () => {
    state.opened = "";
  });
  nodes.viewer.addEventListener("click", (event) => {
    const rect = nodes.viewer.getBoundingClientRect();
    const inside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;
    if (!inside) nodes.viewer.close();
  });

  render();
  return { refresh: render };
}
