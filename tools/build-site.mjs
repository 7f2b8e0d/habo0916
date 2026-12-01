import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PRODUCTS } from "../js/products.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://injetron.com";
const PHONES = [
  { phone: "8618503724241", display: "+86 18503724241" },
  { phone: "8618611447601", display: "+86 18611447601" },
];

/**
 * 转义写入 HTML 的文本。
 * @param {string} value 原始文本
 * @returns {string} 可放进 HTML 的文本
 */
function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * 目录分组。0445 喷油器在前，然后是 16600、23670，其余喷油器按型号，喷油泵在最后。
 * @param {{model: string, kind: string}} product 产品
 * @returns {number} 分组序号
 */
function catalogGroup(product) {
  if (product.kind === "pump") return 4;
  if (product.model.startsWith("0445")) return 0;
  if (product.model.startsWith("16600")) return 1;
  if (product.model.startsWith("23670")) return 2;
  return 3;
}

/**
 * 按销售分组排列目录。
 * @returns {Array<{model: string, kind: string, mark?: string}>} 排好序的产品
 */
function orderedProducts() {
  return [...PRODUCTS].sort((a, b) => {
    const delta = catalogGroup(a) - catalogGroup(b);
    if (delta !== 0) return delta;
    return a.model.localeCompare(b.model, "en", { sensitivity: "base" });
  });
}

const ORDERED = orderedProducts();

/**
 * 型号的公开称呼。只区分喷油器和喷油泵，卡特来自文件名。
 * @param {{kind: string, mark?: string}} product 产品
 * @returns {string} 英文品名
 */
function productName(product) {
  const base = product.kind === "pump" ? "Diesel Injection Pump" : "Diesel Fuel Injector";
  return product.mark === "caterpillar" ? `${base}, Caterpillar` : base;
}

/**
 * 从子目录回到站点根的相对前缀。
 * @param {number} depth 目录深度
 * @returns {string} 空字符串或 ../
 */
function prefix(depth) {
  return depth === 0 ? "" : "../".repeat(depth);
}

/**
 * 导航。当前页加上 aria-current。
 * @param {string} current 当前页面键
 * @param {number} depth 目录深度
 * @returns {string} 导航 HTML
 */
function nav(current, depth) {
  const base = prefix(depth);
  const items = [
    ["home", "Home", `${base}index.html`],
    ["products", "Products", `${base}products/index.html`],
    ["applications", "Applications", `${base}applications.html`],
    ["quality", "Quality", `${base}quality.html`],
    ["about", "About Us", `${base}about.html`],
    ["contact", "Contact", `${base}contact.html`],
  ];
  return items
    .map(([key, label, href]) => {
      const currentAttr = key === current ? ' aria-current="page"' : "";
      return `<a href="${href}"${currentAttr}>${label}</a>`;
    })
    .join("");
}

/**
 * 页头、页脚共用的外壳。
 * @param {object} page 页面资料
 * @param {string} page.title 标题
 * @param {string} page.description 描述
 * @param {string} page.canonical 站内路径，以 / 开头
 * @param {string} page.current 导航键
 * @param {number} page.depth 目录深度
 * @param {string} page.body 主体 HTML
 * @param {string} [page.image] 分享图路径
 * @returns {string} 完整 HTML
 */
function layout(page) {
  const base = prefix(page.depth);
  const image = page.image || "images/products/0445110340.jpg";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.description)}">
  <link rel="canonical" href="${SITE}${page.canonical}">
  <meta name="theme-color" content="#101B2A">
  <link rel="icon" href="${base}favicon.svg">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="INJETRON">
  <meta property="og:title" content="${esc(page.title)}">
  <meta property="og:description" content="${esc(page.description)}">
  <meta property="og:url" content="${SITE}${page.canonical}">
  <meta property="og:image" content="${SITE}/${image}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500&family=IBM+Plex+Sans:wght@400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${base}css/styles.css?v=14">
</head>
<body>
  <a class="skip" href="#content">Skip to content</a>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="${base}index.html">INJETRON</a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
      <nav id="site-nav" class="nav" aria-label="Primary">${nav(page.current, page.depth)}</nav>
      <div class="header-tools">
        <a class="icon-search" href="${base}products/index.html#search" aria-label="Search">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="1.5"></circle>
            <path d="M16 16l5 5" fill="none" stroke="currentColor" stroke-width="1.5"></path>
          </svg>
        </a>
        <a class="button" href="${base}contact.html#inquiry">Get a Quote</a>
      </div>
    </div>
  </header>
  <main id="content">
${page.body}
  </main>
  ${footer(page.depth)}
  <script type="module" src="${base}js/site.js"></script>
</body>
</html>
`;
}

/**
 * 页脚。联系方式只放已确认的 WhatsApp。
 * @param {number} depth 目录深度
 * @returns {string} 页脚 HTML
 */
function footer(depth) {
  const base = prefix(depth);
  const phones = PHONES.map((item) => `<li><a href="https://wa.me/${item.phone}">${item.display}</a></li>`).join("");
  return `<footer class="site-footer">
    <div class="wrap footer-grid">
      <div>
        <a class="brand" href="${base}index.html">INJETRON</a>
        <p>Diesel fuel injectors and injection pumps for wholesale, service, and OEM buyers.</p>
      </div>
      <div>
        <h2>Products</h2>
        <ul>
          <li><a href="${base}products/injectors.html">Diesel Fuel Injectors</a></li>
          <li><a href="${base}products/pumps.html">Diesel Injection Pumps</a></li>
          <li><a href="${base}products/index.html">All models</a></li>
        </ul>
      </div>
      <div>
        <h2>Company</h2>
        <ul>
          <li><a href="${base}applications.html">Applications</a></li>
          <li><a href="${base}quality.html">Quality</a></li>
          <li><a href="${base}about.html">About Us</a></li>
          <li><a href="${base}contact.html">Contact</a></li>
        </ul>
      </div>
      <div>
        <h2>Contact</h2>
        <ul>${phones}</ul>
      </div>
    </div>
    <div class="wrap legal">
      <span>© ${new Date().getFullYear()} INJETRON</span>
      <a href="${base}privacy.html">Privacy Policy</a>
      <a href="${base}terms.html">Terms &amp; Conditions</a>
    </div>
  </footer>`;
}

/**
 * 联系入口。静态页不收集姓名或邮箱，只给出两条 WhatsApp。
 * @returns {string} 联系 HTML
 */
function inquiryForm() {
  const phones = PHONES.map((item) => `<a href="https://wa.me/${item.phone}">WhatsApp ${item.display}</a>`).join("");
  return `<div class="wa-list">${phones}</div>`;
}

/**
 * 一张产品目录卡。
 * @param {{model: string, kind: string, mark?: string}} product 产品
 * @param {number} depth 目录深度
 * @returns {string} 卡片 HTML
 */
function card(product, depth) {
  const base = prefix(depth);
  const name = productName(product);
  return `<a class="catalog-card" data-model="${esc(product.model)}" data-kind="${product.kind}" href="${base}products/${esc(product.model)}.html">
    <img src="${base}images/products/${esc(product.model)}.jpg" alt="" width="800" height="800" loading="lazy">
    <div>
      <h2>${esc(name)}</h2>
      <p class="model">${esc(product.model)}</p>
    </div>
  </a>`;
}

/**
 * 优势、品质、应用这些短条目。
 * @param {string} index 序号
 * @param {string} title 标题
 * @param {string} text 说明
 * @returns {string} 条目 HTML
 */
function point(index, title, text) {
  return `<article class="advantage"><strong>${index}</strong><h3>${title}</h3><p>${text}</p></article>`;
}

const pages = [];

pages.push({
  file: "index.html",
  html: layout({
    title: "INJETRON | Diesel Fuel Injectors and Injection Pumps",
    description: "INJETRON supplies diesel fuel injectors and diesel injection pumps for wholesale, service, and OEM buyers. Search by model and request a quote on WhatsApp.",
    canonical: "/",
    current: "home",
    depth: 0,
    body: `
    <section class="hero">
      <div class="wrap hero-grid">
        <div>
          <p class="eyebrow">Automotive Diesel Fuel Injection</p>
          <h1>PRECISION IN EVERY INJECTION.</h1>
          <p class="subhead">Advanced Diesel Fuel Injection Solutions.</p>
          <p class="support">Explore our range of diesel injectors, common rail components and fuel injection parts for demanding automotive and industrial applications.</p>
          <div class="hero-actions">
            <a class="button" href="products/index.html">Explore Products</a>
            <a class="button ghost" href="contact.html#inquiry">Request a Quote</a>
          </div>
        </div>
        <figure class="hero-photo">
          <img src="images/products/0445110340.jpg" alt="Diesel fuel injector photographed in studio light" width="1152" height="1152">
        </figure>
      </div>
    </section>
    <section class="section">
      <div class="wrap">
        <div class="section-head">
          <p class="eyebrow">Our Products</p>
          <h2>Precision Components. Reliable Performance.</h2>
          <p>The catalog is organized by the two lines we can identify from the parts themselves: diesel fuel injectors and diesel injection pumps.</p>
        </div>
        <div class="category-grid">
          <a class="category" href="products/injectors.html">
            <img src="images/hero-injector.jpg" alt="Group of diesel fuel injectors" width="1152" height="864">
            <div><h3>Diesel Fuel Injectors</h3><span>Explore Products</span></div>
          </a>
          <a class="category" href="products/pumps.html">
            <img src="images/hero-pump.jpg" alt="Diesel injection pump" width="1152" height="864">
            <div><h3>Diesel Injection Pumps</h3><span>Explore Products</span></div>
          </a>
        </div>
      </div>
    </section>
    <section class="section dark">
      <div class="wrap">
        <div class="section-head">
          <p class="eyebrow">Why INJETRON</p>
          <h2>Engineered for Precision</h2>
        </div>
        <div class="advantage-grid">
          ${point("01", "Precision Engineering", "Each listing is tied to a model number from the photographed part. Fit and finish are discussed against that number.")}
          ${point("02", "Strict Quality Inspection", "Inspection scope is agreed with the order. Certifications are published only when the documents are on file.")}
          ${point("03", "Reliable Product Performance", "Repeat supply follows the same model number, so a buyer can reorder a known part.")}
          ${point("04", "Global Supply Solutions", "Quotes, packing, and shipment are arranged for distributors, workshops, and OEM buyers outside the home market.")}
        </div>
      </div>
    </section>
    <section class="section mist">
      <div class="wrap">
        <div class="section-head">
          <p class="eyebrow">Featured Products</p>
          <h2>Featured Products</h2>
          <p>A short selection from the current catalog. Engine fitment is confirmed on request, not assumed here.</p>
        </div>
        <div class="feature-grid">
          ${featured("0445110340")}
          ${featured("0445110012")}
          ${featured("23670-30080")}
          ${featured("0445020602")}
        </div>
      </div>
    </section>
    <section class="section">
      <div class="wrap">
        <div class="section-head">
          <p class="eyebrow">Applications</p>
          <h2>Applications</h2>
          <p>Diesel injection parts in this catalog are used across these equipment classes. A photograph of a specific installation is not shown unless it is ours.</p>
        </div>
        <div class="app-grid">
          ${app("Commercial Vehicles")}
          ${app("Heavy Duty Trucks")}
          ${app("Construction Machinery")}
          ${app("Agricultural Machinery")}
          ${app("Industrial Diesel Engines")}
        </div>
      </div>
    </section>
    <section class="section mist">
      <div class="wrap">
        <div class="section-head">
          <p class="eyebrow">Quality</p>
          <h2>Quality You Can Trust</h2>
        </div>
        <div class="quality-grid">
          ${quality("01", "Manufacturing Precision", "Supply is by model number. Dimensions are checked against the part you ask for.")}
          ${quality("02", "Product Inspection", "The inspection points for an order are stated in the quotation.")}
          ${quality("03", "Quality Management", "This site does not display certificates, laboratory claims, or test reports that have not been provided.")}
          ${quality("04", "Consistent Performance", "A reorder uses the same model number as the part already approved.")}
        </div>
      </div>
    </section>
    <section class="section">
      <div class="wrap about-grid">
        <div>
          <p class="eyebrow">About INJETRON</p>
          <h2>About INJETRON</h2>
          <div class="prose">
            <p>INJETRON is focused on diesel fuel injection solutions, providing product sourcing and supply services for customers in the global automotive and industrial markets.</p>
            <p>Build a reliable connection between quality components and global customers.</p>
            <p>Year founded, facility size, and team size will be added when they are confirmed. They are not estimated here.</p>
          </div>
        </div>
        <p><a class="button dark" href="about.html">About Us</a></p>
      </div>
    </section>
    <section class="section inquiry" id="inquiry">
      <div class="wrap contact-grid">
        <div>
          <p class="eyebrow">Contact</p>
          <h2>Let's Work Together</h2>
          <p class="lead">Looking for reliable diesel fuel injection products? Contact our team to discuss your requirements.</p>
          <p class="lead">The form opens WhatsApp with your message. It is not stored on this website.</p>
        </div>
        ${inquiryForm()}
      </div>
    </section>`,
  }),
});

/**
 * 首页精选卡片。
 * @param {string} model 型号
 * @returns {string} 卡片 HTML
 */
function featured(model) {
  const product = ORDERED.find((item) => item.model === model);
  const name = productName(product);
  return `<article class="feature">
    <img src="images/products/${esc(model)}.jpg" alt="" width="800" height="800" loading="lazy">
    <div>
      <h3>${esc(name)}</h3>
      <p class="model">${esc(model)}</p>
      <p>Application data is sent with the quotation when it is known for this model.</p>
      <p class="links"><a href="products/${esc(model)}.html">View Details</a><a href="contact.html?model=${esc(model)}#inquiry">Request a Quote</a></p>
    </div>
  </article>`;
}

/**
 * 一个应用行业的标题。
 * @param {string} title 行业名
 * @returns {string} 条目 HTML
 */
function app(title) {
  return `<article class="app-item"><h3>${title}</h3><p>Diesel fuel injectors and injection pumps for this class of equipment.</p></article>`;
}

/**
 * 品质条目。
 * @param {string} index 序号
 * @param {string} title 标题
 * @param {string} text 说明
 * @returns {string} 条目 HTML
 */
function quality(index, title, text) {
  return `<article class="quality-item"><strong>${index}</strong><h3>${title}</h3><p>${text}</p></article>`;
}

pages.push(catalogPage("products/index.html", "products", "All Models", "Search diesel fuel injectors and diesel injection pumps by model number.", "/products/", null));
pages.push(catalogPage("products/injectors.html", "products", "Diesel Fuel Injectors", "Diesel fuel injectors supplied by model number. Specifications are confirmed in the quotation.", "/products/injectors.html", "injector"));
pages.push(catalogPage("products/pumps.html", "products", "Diesel Injection Pumps", "Diesel injection pumps supplied by model number. Specifications are confirmed in the quotation.", "/products/pumps.html", "pump"));

/**
 * 产品目录页。
 * @param {string} file 输出路径
 * @param {string} current 导航键
 * @param {string} heading 页面标题
 * @param {string} description 页面描述
 * @param {string} canonical 规范路径
 * @param {string | null} kind 限定类别，空则全部
 * @returns {{file: string, html: string}} 页面
 */
function catalogPage(file, current, heading, description, canonical, kind) {
  const list = ORDERED.filter((item) => !kind || item.kind === kind);
  return {
    file,
    html: layout({
      title: `${heading} | INJETRON`,
      description,
      canonical,
      current,
      depth: 1,
      body: `
      <section class="page-hero">
        <div class="wrap">
          <p class="eyebrow">Products</p>
          <h1>${esc(heading)}</h1>
          <p>${esc(description)}</p>
        </div>
      </section>
      <section class="section">
        <div class="wrap">
          <form class="catalog-tools" role="search">
            <label class="sr-only" for="model-search">Search by model</label>
            <input id="model-search" name="model" type="search" placeholder="Search a model number" autocomplete="off">
          </form>
          <div class="catalog-grid">${list.map((item) => card(item, 1)).join("")}</div>
          <p id="catalog-empty" hidden>No model matches that number.</p>
        </div>
      </section>`,
    }),
  };
}

for (const product of ORDERED) {
  const name = productName(product);
  const same = ORDERED.filter((item) => item.kind === product.kind && item.model !== product.model).slice(0, 3);
  pages.push({
    file: `products/${product.model}.html`,
    html: layout({
      title: `${product.model} ${name} | INJETRON`,
      description: `${name} ${product.model}. Request specifications, compatibility, and a quotation from INJETRON.`,
      canonical: `/products/${product.model}.html`,
      current: "products",
      depth: 1,
      image: `images/products/${product.model}.jpg`,
      body: `
      <section class="section">
        <div class="wrap detail-grid">
          <figure class="detail-photo">
            <img src="../images/products/${esc(product.model)}.jpg" alt="${esc(name)} ${esc(product.model)}" width="1200" height="1200">
          </figure>
          <div>
            <p class="eyebrow">${esc(name)}</p>
            <h1>${esc(product.model)}</h1>
            <p>${esc(name)} supplied to this model number. Compatibility, dimensions, and test data are sent with the quotation. They are not estimated on this page.</p>
            <dl class="specs">
              <dt>Model</dt><dd>${esc(product.model)}</dd>
              <dt>Category</dt><dd>${esc(name)}</dd>
            </dl>
            <a class="button dark" href="../contact.html?model=${esc(product.model)}#inquiry">Request a Quote</a>
          </div>
        </div>
      </section>
      <section class="section mist">
        <div class="wrap">
          <h2>Related Products</h2>
          <div class="related">${same.map((item) => card(item, 1)).join("")}</div>
        </div>
      </section>
      <script type="application/ld+json">${JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Product",
        name: `${name} ${product.model}`,
        sku: product.model,
        brand: { "@type": "Brand", name: "INJETRON" },
        image: `${SITE}/images/products/${product.model}.jpg`,
        category: name,
      })}</script>`,
    }),
  });
}

pages.push(simplePage("applications.html", "applications", "Applications", "Where diesel fuel injectors and injection pumps are used.", "/applications.html", `
  <section class="page-hero"><div class="wrap"><p class="eyebrow">Applications</p><h1>Applications</h1><p>These are the equipment classes this catalog is intended for. The page does not show installations that are not ours.</p></div></section>
  <section class="section"><div class="wrap app-grid">
    ${app("Commercial Vehicles")}
    ${app("Heavy Duty Trucks")}
    ${app("Construction Machinery")}
    ${app("Agricultural Machinery")}
    ${app("Industrial Diesel Engines")}
  </div></section>`));

pages.push(simplePage("quality.html", "quality", "Quality", "How INJETRON handles model matching, inspection, and repeat orders.", "/quality.html", `
  <section class="page-hero"><div class="wrap"><p class="eyebrow">Quality</p><h1>Quality You Can Trust</h1><p>Manufacturing precision, inspection, quality management, and repeat supply. Certificates are shown only when the documents exist.</p></div></section>
  <section class="section"><div class="wrap quality-grid">
    ${quality("01", "Manufacturing Precision", "A quotation names the model number and the checks that apply to that part.")}
    ${quality("02", "Product Inspection", "Inspection is described per order. This page does not publish a laboratory or a test report.")}
    ${quality("03", "Quality Management", "No ISO mark, factory claim, or headcount is displayed until it is documented.")}
    ${quality("04", "Consistent Performance", "Approved parts are reordered under the same model number.")}
  </div></section>`));

pages.push(simplePage("about.html", "about", "About Us", "INJETRON supplies diesel fuel injection products to global buyers.", "/about.html", `
  <section class="page-hero"><div class="wrap"><p class="eyebrow">About</p><h1>About INJETRON</h1></div></section>
  <section class="section"><div class="wrap prose">
    <p>INJETRON is focused on diesel fuel injection solutions, providing product sourcing and supply services for customers in the global automotive and industrial markets.</p>
    <p>Build a reliable connection between quality components and global customers.</p>
    <p>Year founded, facility size, and team size will be published when confirmed.</p>
    <p><a class="button dark" href="contact.html#inquiry">Request a Quote</a></p>
  </div></section>`));

pages.push(simplePage("contact.html", "contact", "Contact", "Request a quotation for diesel fuel injectors or injection pumps.", "/contact.html", `
  <section class="page-hero"><div class="wrap"><p class="eyebrow">Contact</p><h1>Let's Work Together</h1><p>Looking for reliable diesel fuel injection products? Contact our team to discuss your requirements.</p></div></section>
  <section class="section inquiry" id="inquiry"><div class="wrap contact-grid"><div><h2>Submit an inquiry</h2><p class="lead">Your message opens in WhatsApp. Choose either number.</p></div>${inquiryForm()}</div></section>`));

pages.push(simplePage("privacy.html", "contact", "Privacy Policy", "How INJETRON handles information sent from this website.", "/privacy.html", `
  <section class="section"><div class="wrap prose"><h1>Privacy Policy</h1>
    <p>This website does not create an account and does not store the inquiry form. Submitting the form opens WhatsApp, and the message is then handled by WhatsApp and by the person who receives it.</p>
    <p>The two published contact numbers are ${PHONES.map((item) => item.display).join(" and ")}.</p>
    <p>Server logs from the host may record a visit in the ordinary way. This page does not set advertising cookies.</p>
  </div></section>`));

pages.push(simplePage("terms.html", "contact", "Terms & Conditions", "Terms for using the INJETRON website and requesting a quotation.", "/terms.html", `
  <section class="section"><div class="wrap prose"><h1>Terms &amp; Conditions</h1>
    <p>Product pages identify a model number and a photograph. They are not a complete specification. Compatibility, price, and lead time are valid only when stated in a quotation.</p>
    <p>Nothing on this website is an offer to sell until a quotation is issued and accepted.</p>
  </div></section>`));

/**
 * 普通内页。
 * @param {string} file 输出路径
 * @param {string} current 导航键
 * @param {string} title 标题
 * @param {string} description 描述
 * @param {string} canonical 规范路径
 * @param {string} body 主体
 * @returns {{file: string, html: string}} 页面
 */
function simplePage(file, current, title, description, canonical, body) {
  return {
    file,
    html: layout({
      title: `${title} | INJETRON`,
      description,
      canonical,
      current,
      depth: 0,
      body,
    }),
  };
}

/**
 * 写出全部页面、站点地图和 robots。
 * @returns {Promise<void>}
 */
async function main() {
  await mkdir(path.join(rootDir, "products"), { recursive: true });
  for (const page of pages) {
    const target = path.join(rootDir, page.file);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, page.html, "utf8");
  }
  const urls = pages.map((page) => {
    const loc = page.file === "index.html" ? `${SITE}/` : `${SITE}/${page.file}`;
    return `  <url><loc>${loc}</loc></url>`;
  });
  await writeFile(path.join(rootDir, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`, "utf8");
  await writeFile(path.join(rootDir, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`, "utf8");
  await writeFile(path.join(rootDir, "CNAME"), "injetron.com\n", "utf8");
  await writeFile(path.join(rootDir, "favicon.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#101B2A"/><text x="16" y="21" text-anchor="middle" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="11">IN</text></svg>\n`, "utf8");
  console.log(`Wrote ${pages.length} pages`);
}

await main();
