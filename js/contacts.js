/** 两条对外 WhatsApp。号码按 wa.me 要求去掉加号和空格。页面每次只使用其中一条。 */
export const CONTACTS = [
  { phone: "8618503724241", display: "+86 18503724241" },
  { phone: "8618611447601", display: "+86 18611447601" },
];

const STORAGE_KEY = "haonuo-wa";

/**
 * 取出已经记住的 WhatsApp。没有记录时随机选一条并写入本地存储。
 * @returns {{ phone: string, display: string }} 本浏览器以后继续使用的联系号码
 */
export function rememberedContact() {
  const saved = readStoredPhone();
  const known = CONTACTS.find((item) => item.phone === saved);
  if (known) return known;
  const picked = CONTACTS[Math.floor(Math.random() * CONTACTS.length)];
  writeStoredPhone(picked.phone);
  return picked;
}

/**
 * 读取上次选定的号码。存储不可用时返回空字符串。
 * @returns {string} 不含加号的号码，或空字符串
 */
function readStoredPhone() {
  try {
    return localStorage.getItem(STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

/**
 * 把选定的号码记到本地存储，供下次访问继续使用。
 * @param {string} phone 不含加号的号码
 * @returns {void}
 */
function writeStoredPhone(phone) {
  try {
    localStorage.setItem(STORAGE_KEY, phone);
  } catch {
    /* 浏览器拒绝写入时，这一次访问仍使用刚选中的号码。 */
  }
}

/**
 * 生成带预填文本的 WhatsApp 链接。
 * @param {string} phone 国家码加号码，不含加号
 * @param {string} text 打开聊天时已经写好的消息
 * @returns {string} wa.me 链接
 */
export function whatsappHref(phone, text) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

/**
 * 把页面上的 WhatsApp 都改成已记住的那一条，并去掉同一处多出来的链接。
 * @param {ParentNode} [root=document] 要处理的文档或片段
 * @returns {void}
 */
export function mountWhatsApp(root = document) {
  const contact = rememberedContact();
  const links = [...root.querySelectorAll('a[href*="wa.me/"]')];
  links.forEach((link) => retarget(link, contact));
  const boxes = new Set();
  links.forEach((link) => {
    const box = link.closest(".phones, .wa-list, ul");
    if (box && box.querySelectorAll('a[href*="wa.me/"]').length > 1) boxes.add(box);
  });
  boxes.forEach((box) => {
    [...box.querySelectorAll('a[href*="wa.me/"]')].slice(1).forEach((link) => {
      const item = link.parentElement?.tagName === "LI" ? link.parentElement : link;
      item.remove();
    });
  });
}

/**
 * 把一个链接改到指定号码。联系入口只留图标，不把号码写回页面。
 * @param {HTMLAnchorElement} link 原来的 WhatsApp 链接
 * @param {{ phone: string, display: string }} contact 要使用的号码
 * @returns {void}
 */
function retarget(link, contact) {
  let text = "";
  try {
    text = new URL(link.href).searchParams.get("text") || "";
  } catch {
    text = "";
  }
  link.href = text ? whatsappHref(contact.phone, text) : `https://wa.me/${contact.phone}`;
  if (!showsPhone(link) && !link.classList.contains("wa-mark")) return;
  link.classList.add("wa-mark");
  link.replaceChildren();
  link.setAttribute("aria-label", "WhatsApp");
}

/**
 * 判断链接是不是在展示电话号码，而不是“获取报价”这类按钮。
 * @param {HTMLAnchorElement} link 页面上的链接
 * @returns {boolean} 文字或子节点里能看出号码时为 true
 */
function showsPhone(link) {
  if (link.querySelector("b")) return true;
  return /\+?\d[\d\s]{8,}/.test(link.textContent);
}
