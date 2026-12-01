import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { HOME_COPY } from "../js/home-copy.js";
import { PAGE_COPY } from "../js/page-copy.js";

const HOME = {
  en: "This site does not store inquiries. Message us on WhatsApp.",
  zh: "本站不保存询盘。请通过 WhatsApp 发消息。",
  hi: "यह साइट पूछताछ सहेजती नहीं। WhatsApp पर संदेश भेजें।",
  es: "Este sitio no guarda consultas. Escríbanos por WhatsApp.",
  fr: "Ce site n'enregistre pas les demandes. Écrivez-nous sur WhatsApp.",
  ar: "هذا الموقع لا يحفظ الاستفسارات. راسلونا عبر WhatsApp.",
  bn: "এই সাইট জিজ্ঞাসা সংরক্ষণ করে না। WhatsApp-এ বার্তা পাঠান।",
  pt: "Este site não guarda consultas. Escreva-nos no WhatsApp.",
  ru: "Сайт не сохраняет запросы. Напишите нам в WhatsApp.",
  ur: "یہ سائٹ استفسار محفوظ نہیں کرتی۔ WhatsApp پر پیغام بھیجیں۔",
  id: "Situs ini tidak menyimpan pertanyaan. Kirim pesan kepada kami di WhatsApp.",
  de: "Diese Seite speichert keine Anfragen. Schreiben Sie uns auf WhatsApp.",
  ja: "このサイトは問い合わせを保存しません。WhatsApp でメッセージを送ってください。",
  mr: "ही साइट चौकशी जतन करत नाही. WhatsApp वर संदेश पाठवा.",
  te: "ఈ సైట్ విచారణలను భద్రపరచదు. WhatsApp లో సందేశం పంపండి.",
  tr: "Bu site talepleri saklamaz. WhatsApp üzerinden bize yazın.",
  ta: "இந்த தளம் விசாரணைகளைச் சேமிக்காது. WhatsApp-ல் செய்தி அனுப்புங்கள்.",
  vi: "Trang này không lưu yêu cầu. Hãy nhắn cho chúng tôi trên WhatsApp.",
  ko: "이 사이트는 문의를 저장하지 않습니다. WhatsApp으로 메시지를 보내세요.",
  fa: "این سایت پرسش‌ها را ذخیره نمی‌کند. در واتساپ به ما پیام بدهید.",
  it: "Questo sito non salva le richieste. Scriveteci su WhatsApp.",
  th: "เว็บไซต์นี้ไม่เก็บบันทึกคำถาม ส่งข้อความถึงเราทาง WhatsApp",
  pl: "Ta strona nie zapisuje zapytań. Napisz do nas na WhatsApp.",
  uk: "Сайт не зберігає запити. Напишіть нам у WhatsApp.",
  fil: "Hindi iniimbak ng site na ito ang mga tanong. Magmensahe sa amin sa WhatsApp.",
};

const PAGE = {
  en: ["For a quotation or a technical question, message us on WhatsApp.", "Contact on this website is through the WhatsApp number shown on the page."],
  zh: ["报价或技术问题，请通过 WhatsApp 发消息。", "本网站的联系方式是页面上显示的 WhatsApp 号码。"],
  hi: ["कोटेशन या तकनीकी प्रश्न के लिए WhatsApp पर संदेश भेजें।", "इस वेबसाइट पर संपर्क पृष्ठ पर दिखे WhatsApp नंबर से होता है।"],
  es: ["Para una cotización o una consulta técnica, escríbanos por WhatsApp.", "El contacto en este sitio es el número de WhatsApp que aparece en la página."],
  fr: ["Pour un devis ou une question technique, écrivez-nous sur WhatsApp.", "Le contact sur ce site est le numéro WhatsApp affiché sur la page."],
  ar: ["لعرض سعر أو سؤال فني، راسلونا عبر WhatsApp.", "التواصل في هذا الموقع يتم عبر رقم WhatsApp الظاهر في الصفحة."],
  bn: ["কোটেশন বা কারিগরি প্রশ্নের জন্য WhatsApp-এ বার্তা দিন।", "এই ওয়েবসাইটে যোগাযোগ পাতায় দেখানো WhatsApp নম্বরে হয়।"],
  pt: ["Para uma cotação ou uma questão técnica, escreva-nos no WhatsApp.", "O contacto neste site é o número de WhatsApp mostrado na página."],
  ru: ["Для цены или технического вопроса напишите нам в WhatsApp.", "Связь на этом сайте идёт через номер WhatsApp, показанный на странице."],
  ur: ["کوٹیشن یا فنی سوال کے لیے WhatsApp پر پیغام بھیجیں۔", "اس ویب سائٹ پر رابطہ صفحے پر دکھائے گئے WhatsApp نمبر سے ہوتا ہے۔"],
  id: ["Untuk penawaran atau pertanyaan teknis, kirim pesan kepada kami di WhatsApp.", "Kontak di situs ini adalah nomor WhatsApp yang tampil di halaman."],
  de: ["Für ein Angebot oder eine technische Frage schreiben Sie uns auf WhatsApp.", "Der Kontakt auf dieser Website ist die auf der Seite gezeigte WhatsApp-Nummer."],
  ja: ["見積または技術的な質問は、WhatsApp で送ってください。", "このウェブサイトの連絡先は、ページに表示されている WhatsApp 番号です。"],
  mr: ["भाव किंवा तांत्रिक प्रश्नासाठी WhatsApp वर संदेश पाठवा.", "या वेबसाइटवरील संपर्क पानावर दिसणाऱ्या WhatsApp क्रमांकावर आहे."],
  te: ["కోట్ లేదా సాంకేతిక ప్రశ్న కోసం WhatsApp లో సందేశం పంపండి.", "ఈ వెబ్‌సైట్‌లో సంప్రదింపు పేజీలో కనిపించే WhatsApp నంబర్ ద్వారా జరుగుతుంది."],
  tr: ["Fiyat veya teknik bir soru için WhatsApp üzerinden bize yazın.", "Bu sitedeki iletişim, sayfada görünen WhatsApp numarasıdır."],
  ta: ["விலை அல்லது தொழில்நுட்ப கேள்விக்கு WhatsApp-ல் செய்தி அனுப்புங்கள்.", "இந்த வலைத்தளத்தின் தொடர்பு, பக்கத்தில் காட்டப்படும் WhatsApp எண் வழியாகும்."],
  vi: ["Để nhận báo giá hoặc hỏi kỹ thuật, hãy nhắn cho chúng tôi trên WhatsApp.", "Liên hệ trên trang web này là số WhatsApp hiển thị trên trang."],
  ko: ["견적이나 기술 질문은 WhatsApp으로 보내세요.", "이 웹사이트의 연락처는 페이지에 표시된 WhatsApp 번호입니다."],
  fa: ["برای قیمت یا پرسش فنی، در واتساپ به ما پیام بدهید.", "تماس در این وب‌سایت از طریق شماره واتساپِ نشان‌داده‌شده در صفحه است."],
  it: ["Per un preventivo o una domanda tecnica, scriveteci su WhatsApp.", "Il contatto su questo sito è il numero WhatsApp mostrato nella pagina."],
  th: ["หากต้องการราคาหรือคำถามทางเทคนิค ส่งข้อความถึงเราทาง WhatsApp", "การติดต่อบนเว็บไซต์นี้ใช้หมายเลข WhatsApp ที่แสดงบนหน้า"],
  pl: ["W sprawie wyceny lub pytania technicznego napisz do nas na WhatsApp.", "Kontakt na tej stronie to numer WhatsApp pokazany na stronie."],
  uk: ["Для ціни або технічного питання напишіть нам у WhatsApp.", "Зв'язок на цьому сайті йде через номер WhatsApp, показаний на сторінці."],
  fil: ["Para sa presyo o teknikong tanong, magmensahe sa amin sa WhatsApp.", "Ang kontak sa site na ito ay ang numerong WhatsApp na ipinapakita sa pahina."],
};

/**
 * 按属性名替换一种语言里的一句文案。
 * @param {string} text 源文件
 * @param {string} key 属性名
 * @param {string} from 旧句子
 * @param {string} to 新句子
 * @returns {string} 替换后的源文件
 */
function replaceProp(text, key, from, to) {
  const source = `${key}: ${JSON.stringify(from)}`;
  const target = `${key}: ${JSON.stringify(to)}`;
  if (!text.includes(source)) throw new Error(`missing ${key}: ${from.slice(0, 40)}`);
  return text.replace(source, target);
}

const root = fileURLToPath(new URL("..", import.meta.url));
const homePath = join(root, "js", "home-copy.js");
const pagePath = join(root, "js", "page-copy.js");
let home = readFileSync(homePath, "utf8");
let page = readFileSync(pagePath, "utf8");

for (const [code, sentence] of Object.entries(HOME)) {
  home = replaceProp(home, "contactLead", HOME_COPY[code].contactLead, sentence);
}
for (const [code, [lead, privacy]] of Object.entries(PAGE)) {
  page = replaceProp(page, "contactPageLead", PAGE_COPY[code].contactPageLead, lead);
  page = replaceProp(page, "privacyP2", PAGE_COPY[code].privacyP2, privacy);
}
writeFileSync(homePath, home, "utf8");
writeFileSync(pagePath, page, "utf8");

const second = '<li><a href="https://wa.me/8618611447601">+86 18611447601</a></li>';
let htmlFiles = 0;
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const file = join(dir, name);
    if (statSync(file).isDirectory()) {
      if (name === "node_modules" || name === "tools") continue;
      walk(file);
      continue;
    }
    if (!name.endsWith(".html")) continue;
    let html = readFileSync(file, "utf8");
    if (!html.includes(second)) continue;
    html = html.replaceAll(second, "");
    writeFileSync(file, html, "utf8");
    htmlFiles += 1;
  }
}
walk(root);

const indexPath = join(root, "index.html");
let index = readFileSync(indexPath, "utf8");
index = index.replace(
  "\n          <a href=\"https://wa.me/8618611447601?text=Hello%2C%20I%20would%20like%20a%20quotation%20for%20diesel%20fuel%20injection%20parts.\"><span data-i18n=\"whatsapp\">WhatsApp</span> <b dir=\"ltr\">+86 18611447601</b></a>",
  "",
);
index = index.replace(
  "This site does not store inquiries. Message either number.",
  HOME.en,
);
if (index.includes("18611447601") || index.includes("either number")) throw new Error("index still has two numbers");
writeFileSync(indexPath, index, "utf8");

const contactPath = join(root, "contact.html");
let contact = readFileSync(contactPath, "utf8");
contact = contact.replace('<a href="https://wa.me/8618611447601">WhatsApp +86 18611447601</a>', "");
contact = contact.replace(
  "For a quotation or a technical question, message either number on WhatsApp.",
  PAGE.en[0],
);
if (contact.includes("18611447601")) throw new Error("contact still has two numbers");
writeFileSync(contactPath, contact, "utf8");

const privacyPath = join(root, "privacy.html");
let privacy = readFileSync(privacyPath, "utf8");
privacy = privacy.replace(
  "The two published contact numbers are +86 18503724241 and +86 18611447601.",
  PAGE.en[1],
);
if (privacy.includes("18611447601")) throw new Error("privacy still lists both");
writeFileSync(privacyPath, privacy, "utf8");

console.log("html", htmlFiles);
