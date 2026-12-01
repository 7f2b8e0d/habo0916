/** 两条对外 WhatsApp。号码按 wa.me 要求去掉加号和空格。页面同时展示这两条。 */
export const CONTACTS = [
  { phone: "8618503724241", display: "+86 18503724241" },
  { phone: "8618611447601", display: "+86 18611447601" },
];

/**
 * 报价按钮和询盘表单使用的第一条线路。两条号码都写在页面上，这里不挑选、不记住。
 * @returns {{ phone: string, display: string }} 第一条 WhatsApp
 */
export function rememberedContact() {
  return CONTACTS[0];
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
 * 联系号码由页面直接写出。这里不再改链接，也不再随机留下一条。
 * @returns {void}
 */
export function mountWhatsApp() {}
