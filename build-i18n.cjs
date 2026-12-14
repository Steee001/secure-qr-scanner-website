"use strict";

const fs = require("fs");
const path = require("path");

const WEBSITE_DIR = __dirname;
const LOCALES_DIR = path.join(WEBSITE_DIR, "locales");
const BASE_URL = "https://steee001.github.io/secure-qr-scanner-website/";
const PLAY_URL = "https://play.google.com/store/apps/details?id=com.steee001.secureqrscanner";
const KOFI_URL = "https://ko-fi.com/steee001";
const ADVISORY_URL = "https://github.com/Steee001/secure-qr-scanner-website/security/advisories/new";

const LOCALE_ORDER = ["en", "de", "es", "fr", "pt-br", "it"];
const PAGES = ["index.html", "allergen.html", "invoice.html", "pdf-scanner.html", "quishing.html", "feedback.html"];

function readAppVersion() {
  const gradlePath = path.resolve(WEBSITE_DIR, "../../app/build.gradle.kts");
  if (fs.existsSync(gradlePath)) {
    const content = fs.readFileSync(gradlePath, "utf8");
    const match = content.match(/versionName\s*=\s*"([^"]+)"/);
    if (match) return match[1];
  }
  return "4.7.0";
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function pageUrl(prefix, page) {
  if (page === "index.html") {
    return `${BASE_URL}${prefix}`;
  }
  return `${BASE_URL}${prefix}${page}`;
}

function relHref(fromPrefix, targetPrefix, page) {
  const up = fromPrefix ? "../" : "";
  if (page === "index.html") {
    return targetPrefix ? `${up}${targetPrefix}` : (fromPrefix ? "../" : "index.html");
  }
  return `${up}${targetPrefix}${page}`;
}

function assetHref(fromPrefix, assetPath) {
  return fromPrefix ? `../${assetPath}` : assetPath;
}

function renderHead({ locale, allLocales, page, title, description, ogType, ogTitle, ogDescription, jsonLdScripts }) {
  const canonical = pageUrl(locale.pathPrefix, page);
  const hreflangs = allLocales
    .map((target) => `  <link rel="alternate" hreflang="${target.hreflang}" href="${pageUrl(target.pathPrefix, page)}">`)
    .concat([`  <link rel="alternate" hreflang="x-default" href="${pageUrl("", page)}">`])
    .join("\n");
  const ogAlternates = allLocales
    .filter((target) => target.code !== locale.code)
    .map((target) => `  <meta property="og:locale:alternate" content="${target.ogLocale}">`)
    .join("\n");

  return `<!DOCTYPE html>
<html lang="${locale.hreflang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; font-src 'self'; img-src 'self'; script-src 'self'; base-uri 'self'; form-action 'none'">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${canonical}">
${hreflangs}
  <meta property="og:type" content="${ogType}">
  <meta property="og:site_name" content="${escapeHtml(locale.common.brandName)}">
  <meta property="og:title" content="${escapeHtml(ogTitle)}">
  <meta property="og:description" content="${escapeHtml(ogDescription)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${BASE_URL}preview.png">
  <meta property="og:locale" content="${locale.ogLocale}">
${ogAlternates}
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/png" href="${assetHref(locale.pathPrefix, "icon.png")}">
  <link rel="stylesheet" href="${assetHref(locale.pathPrefix, "styles.css")}">
  <script src="${assetHref(locale.pathPrefix, "nav.js")}" defer></script>
${jsonLdScripts.join("\n")}
</head>`;
}

function renderHeader(locale, allLocales, currentPage) {
  const p = locale.pathPrefix;
  const nav = locale.common.nav;
  const navItems = [
    { href: "index.html", label: nav.features, id: "index.html" },
    { href: "allergen.html", label: nav.allergens, id: "allergen.html" },
    { href: "invoice.html", label: nav.invoices, id: "invoice.html" },
    { href: "pdf-scanner.html", label: nav.pdf, id: "pdf-scanner.html" },
    { href: "quishing.html", label: nav.quishing, id: "quishing.html" },
    { href: assetHref(p, "privacy.html"), label: nav.privacy, id: "privacy.html" },
    { href: "feedback.html", label: nav.feedback, id: "feedback.html" },
  ];

  const navLinksHtml = navItems
    .map((item) => {
      const current = item.id === currentPage ? ' aria-current="page"' : "";
      return `          <li><a href="${item.href}"${current}>${escapeHtml(item.label)}</a></li>`;
    })
    .join("\n");

  const langItemsHtml = allLocales
    .map((target) => {
      const href = relHref(p, target.pathPrefix, currentPage);
      const current = target.code === locale.code ? ' aria-current="true"' : "";
      return `            <li><a href="${href}" hreflang="${target.hreflang}" lang="${target.hreflang}"${current}><span>${escapeHtml(target.label)}</span><span class="lang-code">${escapeHtml(target.shortCode)}</span></a></li>`;
    })
    .join("\n");

  return `  <header class="site-header">
    <a href="#main-content" class="skip-link visually-hidden">${escapeHtml(locale.common.skipToContent)}</a>
    <div class="nav-container">
      <a href="index.html" class="logo">
        <img src="${assetHref(p, "icon.png")}" alt="" width="28" height="28">
        <span>${escapeHtml(locale.common.brandName)}</span>
      </a>
      <div class="header-controls">
        <nav class="site-nav" aria-label="${escapeHtml(locale.common.navAria)}">
          <button class="menu-button" type="button" popovertarget="site-menu" popovertargetaction="toggle" aria-controls="site-menu" aria-expanded="false">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>
            <span>${escapeHtml(locale.common.menuLabel)}</span>
          </button>
          <ul id="site-menu" class="site-menu" popover="auto">
${navLinksHtml}
            <li><a href="${PLAY_URL}" class="nav-cta" target="_blank" rel="noopener">${escapeHtml(nav.getApp)}</a></li>
          </ul>
        </nav>
        <div class="lang-switcher">
          <button class="lang-button" type="button" popovertarget="lang-menu" popovertargetaction="toggle" aria-controls="lang-menu" aria-expanded="false" aria-label="${escapeHtml(locale.common.langNavAria)}">
            <span>${escapeHtml(locale.shortCode)}</span>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
          <ul id="lang-menu" class="lang-menu" popover="auto" aria-label="${escapeHtml(locale.common.langLabel)}">
${langItemsHtml}
          </ul>
        </div>
      </div>
    </div>
  </header>`;
}

function renderFooter(locale, allLocales, currentPage, includePhotoCredit) {
  const p = locale.pathPrefix;
  const nav = locale.common.nav;
  const langLinks = allLocales
    .map((target) => {
      const href = relHref(p, target.pathPrefix, currentPage);
      const current = target.code === locale.code ? ' aria-current="true"' : "";
      return `      <a href="${href}" hreflang="${target.hreflang}" lang="${target.hreflang}"${current}>${escapeHtml(target.label)}</a>`;
    })
    .join("\n");

  const credit = includePhotoCredit
    ? `\n    <p class="footer-credit">${escapeHtml(locale.common.photoCredit)}</p>`
    : "";

  return `  <footer class="site-footer">
    <p>${escapeHtml(locale.common.footerCopy)}</p>
    <div class="footer-links">
      <a href="index.html">${escapeHtml(nav.features)}</a>
      <a href="allergen.html">${escapeHtml(nav.allergens)}</a>
      <a href="invoice.html">${escapeHtml(nav.invoices)}</a>
      <a href="pdf-scanner.html">${escapeHtml(nav.pdf)}</a>
      <a href="quishing.html">${escapeHtml(nav.quishing)}</a>
      <a href="${assetHref(p, "privacy.html")}">${escapeHtml(nav.privacy)}</a>
      <a href="feedback.html">${escapeHtml(nav.feedback)}</a>
      <a href="${ADVISORY_URL}" target="_blank" rel="noopener">${escapeHtml(locale.common.footerAdvisories)}</a>
    </div>
    <div class="footer-langs" aria-label="${escapeHtml(locale.common.langNavAria)}">
${langLinks}
    </div>${credit}
  </footer>
</body>
</html>`;
}

function softwareJsonLd({ name, version, category, url, description, language }) {
  const payload = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name,
    softwareVersion: version,
    inLanguage: language,
    operatingSystem: "Android 7.0+",
    applicationCategory: category,
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "EUR",
    },
    url,
    downloadUrl: PLAY_URL,
    image: `${BASE_URL}preview.png`,
    description,
  };
  return `  <script type="application/ld+json">\n${JSON.stringify(payload, null, 4)}\n  </script>`;
}

function faqJsonLd(faqList) {
  const payload = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqList.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
  return `  <script type="application/ld+json">\n${JSON.stringify(payload, null, 4)}\n  </script>`;
}

const CAPABILITY_ICONS = [
  `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="3" width="6" height="6" rx="1"/><rect x="3" y="15" width="6" height="6" rx="1"/><path d="m14 17 2 2 5-5"/></svg>`,
  `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
  `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13a10 10 0 0 1 14 0"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M2 8.82a15 15 0 0 1 20 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>`,
  `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5v14"/><path d="M8 5v14"/><path d="M12 5v14"/><path d="M17 5v14"/><path d="M21 5v14"/></svg>`,
  `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
  `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
];

function renderIndexPage(locale, allLocales, appVersion) {
  const d = locale.index;
  const p = locale.pathPrefix;
  const head = renderHead({
    locale,
    allLocales,
    page: "index.html",
    title: d.title,
    description: d.description,
    ogType: "website",
    ogTitle: d.ogTitle,
    ogDescription: d.ogDescription,
    jsonLdScripts: [
      softwareJsonLd({
        name: locale.common.brandName,
        version: appVersion,
        category: "SecurityApplication",
        url: pageUrl(p, "index.html"),
        description: d.description,
        language: locale.hreflang,
      }),
      faqJsonLd(d.faq),
    ],
  });

  const stepsHtml = d.steps
    .map((s, idx) => {
      const badgeClass = s.statusType === "warn" ? " warn" : s.statusType === "danger" ? " danger" : "";
      const stepNum = String(idx + 1).padStart(2, "0");
      return `          <li class="step-item">
            <div class="step-index" aria-hidden="true">${stepNum}</div>
            <div class="step-content">
              <div class="step-header">
                <span class="step-number">${escapeHtml(s.tag)}</span>
                <span class="step-badge${badgeClass}">${escapeHtml(s.status)}</span>
              </div>
              <h3>${escapeHtml(s.title)}</h3>
              <p>${escapeHtml(s.body)}</p>
              <div class="step-example">${s.codeHtml}</div>
            </div>
          </li>`;
    })
    .join("\n");

  const capsHtml = d.capabilities
    .map((c, idx) => `        <div class="capability-row">
          <div class="capability-glyph" aria-hidden="true">${CAPABILITY_ICONS[idx]}</div>
          <div class="capability-heading">
            <h3>${escapeHtml(c.title)}</h3>
          </div>
          <div class="capability-text">
            <p>${escapeHtml(c.body)}</p>
          </div>
        </div>`)
    .join("\n");

  const guidesHtml = d.guides
    .map((g) => `        <article class="topic-card">
          <span class="topic-card-tag">${escapeHtml(g.tag)}</span>
          <h3>${escapeHtml(g.title)}</h3>
          <p>${escapeHtml(g.body)}</p>
          <a href="${g.href}">${escapeHtml(g.linkLabel)} &rarr;</a>
        </article>`)
    .join("\n");

  const faqHtml = d.faq
    .map((item) => `        <div class="faq-item">
          <dt class="faq-question">${escapeHtml(item.q)}</dt>
          <dd class="faq-answer">${escapeHtml(item.a)}</dd>
        </div>`)
    .join("\n");

  return `${head}
<body>
${renderHeader(locale, allLocales, "index.html")}

  <main id="main-content" tabindex="-1">
    <section class="hero">
      <div class="hero-copy">
        <h1>${escapeHtml(d.heroTitle)}</h1>
        <p class="hero-lead">${escapeHtml(d.heroLead)}</p>
        <div class="hero-actions">
          <a href="${PLAY_URL}" class="btn-primary" target="_blank" rel="noopener">
            <span>${escapeHtml(locale.common.cta.googlePlay)}</span>
          </a>
          <a href="${KOFI_URL}" class="btn-secondary" target="_blank" rel="noopener">
            <span>${escapeHtml(locale.common.cta.kofi)}</span>
          </a>
        </div>
      </div>
      <div class="hero-showcase">
        <div class="review-card" role="region" aria-label="${escapeHtml(d.heroPreviewLabel)}">
          <div class="review-card-head">
            <span class="review-card-title">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>
              <span>${escapeHtml(d.heroPreviewLabel)}</span>
            </span>
            <span class="review-status-tag">${escapeHtml(d.steps[0].status)}</span>
          </div>
          <div class="review-card-body">
            <div class="review-field">
              <span class="review-label">${escapeHtml(d.heroReview.sourceLabel)}</span>
              <div class="review-url-line muted">${d.steps[0].codeHtml}</div>
            </div>
            <div class="review-field">
              <span class="review-label">${escapeHtml(d.heroReview.redirectLabel)}</span>
              <div class="review-url-line">${d.steps[1].codeHtml}</div>
            </div>
            <div class="review-domain-banner">${d.steps[2].codeHtml}</div>
            <div class="review-check-row">
              <span class="review-check-label">${escapeHtml(d.heroReview.checksLabel)}</span>
              <span class="review-check-val"><span class="status-dot" aria-hidden="true"></span>${escapeHtml(d.heroReview.checksValue)}</span>
            </div>
          </div>
          <div class="review-card-actions" aria-hidden="true">
            <span class="review-btn-ghost">${escapeHtml(d.heroReview.cancelLabel)}</span>
            <span class="review-btn-blocked">${escapeHtml(d.heroReview.openLabel)}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="steps-section">
      <div class="steps-container steps-layout">
        <div class="section-header steps-intro">
          <h2>${escapeHtml(d.stepsHeading)}</h2>
          <p>${escapeHtml(d.stepsLead)}</p>
        </div>
        <ol class="steps-flow">
${stepsHtml}
        </ol>
      </div>
    </section>

    <section class="section">
      <div class="realworld-section">
        <figure class="realworld-image-card">
          <img src="${assetHref(p, "assets/sanisale-com-quick-response-code-groningen-2019.jpg")}" width="1920" height="1080" alt="${escapeHtml(d.realworldAlt)}" loading="lazy" decoding="async">
          <figcaption>${escapeHtml(d.realworldCaption)}</figcaption>
        </figure>
        <div class="realworld-copy">
          <h3>${escapeHtml(d.realworldHeading)}</h3>
          <p>${escapeHtml(d.realworldP1)}</p>
          <p>${escapeHtml(d.realworldP2)}</p>
        </div>
      </div>

      <div class="section-header">
        <h2>${escapeHtml(d.capHeading)}</h2>
        <p>${escapeHtml(d.capLead)}</p>
      </div>
      <div class="narrative-capabilities">
${capsHtml}
      </div>

      <div class="section-header section-header-spaced">
        <h2>${escapeHtml(d.guidesHeading)}</h2>
        <p>${escapeHtml(d.guidesLead)}</p>
      </div>
      <div class="topic-grid">
${guidesHtml}
      </div>

      <section class="faq-section" aria-labelledby="faq-heading">
        <div class="section-header">
          <h2 id="faq-heading">${escapeHtml(d.faqHeading)}</h2>
          <p>${escapeHtml(d.faqLead)}</p>
        </div>
        <dl class="faq-list">
${faqHtml}
        </dl>
      </section>

      <div class="cta-banner">
        <div class="cta-banner-content">
          <h2>${escapeHtml(d.ctaHeading)}</h2>
          <p>${escapeHtml(d.ctaBody)}</p>
        </div>
        <div class="cta-banner-actions">
          <a href="${PLAY_URL}" class="btn-primary" target="_blank" rel="noopener">
            <span>${escapeHtml(locale.common.cta.googlePlay)}</span>
          </a>
          <a href="${KOFI_URL}" class="btn-quiet" target="_blank" rel="noopener">${escapeHtml(locale.common.cta.kofi)}</a>
        </div>
      </div>
    </section>
  </main>

${renderFooter(locale, allLocales, "index.html", true)}`;
}

function renderBreadcrumbs(locale, label) {
  return `    <nav class="breadcrumbs" aria-label="${escapeHtml(locale.common.breadcrumbAria)}">
      <ol>
        <li><a href="index.html">${escapeHtml(locale.common.nav.features)}</a></li>
        <li aria-current="page">${escapeHtml(label)}</li>
      </ol>
    </nav>`;
}

function renderTable(caption, headers, rows) {
  const ths = headers.map((h) => `            <th scope="col">${escapeHtml(h)}</th>`).join("\n");
  const trs = rows
    .map(
      (r) => `          <tr>
            <th scope="row">${escapeHtml(r[0])}</th>
            <td>${escapeHtml(r[1])}</td>
            <td>${escapeHtml(r[2])}</td>
          </tr>`
    )
    .join("\n");

  return `    <div class="data-table-wrap">
      <table class="data-table">
        <caption>${escapeHtml(caption)}</caption>
        <thead>
          <tr>
${ths}
          </tr>
        </thead>
        <tbody>
${trs}
        </tbody>
      </table>
    </div>`;
}

function renderTopicCta(locale, heading, body, secondaryHref, secondaryLabel) {
  return `    <div class="cta-banner">
      <div class="cta-banner-content">
        <h2>${escapeHtml(heading)}</h2>
        <p>${escapeHtml(body)}</p>
      </div>
      <div class="cta-banner-actions">
        <a href="${PLAY_URL}" class="btn-primary" target="_blank" rel="noopener">
          <span>${escapeHtml(locale.common.cta.googlePlay)}</span>
        </a>
        <a href="${secondaryHref}" class="btn-secondary">${escapeHtml(secondaryLabel)}</a>
      </div>
    </div>`;
}

function renderAllergenPage(locale, allLocales, appVersion) {
  const d = locale.allergen;
  const p = locale.pathPrefix;
  const head = renderHead({
    locale,
    allLocales,
    page: "allergen.html",
    title: d.title,
    description: d.description,
    ogType: "website",
    ogTitle: d.ogTitle,
    ogDescription: d.ogDescription,
    jsonLdScripts: [
      softwareJsonLd({
        name: locale.common.brandName,
        version: appVersion,
        category: "UtilitiesApplication",
        url: pageUrl(p, "allergen.html"),
        description: d.description,
        language: locale.hreflang,
      }),
    ],
  });

  return `${head}
<body>
${renderHeader(locale, allLocales, "allergen.html")}

  <main id="main-content" tabindex="-1" class="prose">
${renderBreadcrumbs(locale, d.breadcrumb)}
    <section class="topic-hero">
      <span class="topic-kicker">${escapeHtml(d.kicker)}</span>
      <h1>${escapeHtml(d.h1)}</h1>
      <p class="topic-lead">${escapeHtml(d.lead)}</p>
      <div class="play-badge-row">
        <a href="${PLAY_URL}" class="btn-primary" target="_blank" rel="noopener">
          <span>${escapeHtml(locale.common.cta.googlePlay)}</span>
        </a>
        <a href="${assetHref(p, "privacy.html")}" class="btn-secondary">${escapeHtml(d.secondaryCta)}</a>
      </div>
    </section>

    <h2>${escapeHtml(d.sec1Heading)}</h2>
    <p>${escapeHtml(d.sec1Body)}</p>
    <ul>
${d.sec1Bullets.map((b) => `      <li>${b}</li>`).join("\n")}
    </ul>

    <h2>${escapeHtml(d.sec2Heading)}</h2>
    <p>${d.sec2Body}</p>
${renderTable(d.tableCaption, d.tableHeaders, d.tableRows)}

    <div class="callout-box">${d.callout}</div>

${renderTopicCta(locale, d.ctaHeading, d.ctaBody, "index.html", d.ctaSecondary)}
  </main>

${renderFooter(locale, allLocales, "allergen.html", false)}`;
}

function renderInvoicePage(locale, allLocales, appVersion) {
  const d = locale.invoice;
  const p = locale.pathPrefix;
  const head = renderHead({
    locale,
    allLocales,
    page: "invoice.html",
    title: d.title,
    description: d.description,
    ogType: "website",
    ogTitle: d.ogTitle,
    ogDescription: d.ogDescription,
    jsonLdScripts: [
      softwareJsonLd({
        name: locale.common.brandName,
        version: appVersion,
        category: "FinanceApplication",
        url: pageUrl(p, "invoice.html"),
        description: d.description,
        language: locale.hreflang,
      }),
    ],
  });

  return `${head}
<body>
${renderHeader(locale, allLocales, "invoice.html")}

  <main id="main-content" tabindex="-1" class="prose">
${renderBreadcrumbs(locale, d.breadcrumb)}
    <section class="topic-hero">
      <span class="topic-kicker">${escapeHtml(d.kicker)}</span>
      <h1>${escapeHtml(d.h1)}</h1>
      <p class="topic-lead">${escapeHtml(d.lead)}</p>
      <div class="play-badge-row">
        <a href="${PLAY_URL}" class="btn-primary" target="_blank" rel="noopener">
          <span>${escapeHtml(locale.common.cta.googlePlay)}</span>
        </a>
        <a href="quishing.html" class="btn-secondary">${escapeHtml(d.secondaryCta)}</a>
      </div>
    </section>

    <h2>${escapeHtml(d.sec1Heading)}</h2>
    <p>${escapeHtml(d.sec1Body)}</p>
    <ul>
${d.sec1Bullets.map((b) => `      <li>${b}</li>`).join("\n")}
    </ul>

    <h2>${escapeHtml(d.sec2Heading)}</h2>
${renderTable(d.tableCaption, d.tableHeaders, d.tableRows)}

    <h2>${escapeHtml(d.sec3Heading)}</h2>
    <p>${escapeHtml(d.sec3Body)}</p>

${renderTopicCta(locale, d.ctaHeading, d.ctaBody, "pdf-scanner.html", d.ctaSecondary)}
  </main>

${renderFooter(locale, allLocales, "invoice.html", false)}`;
}

function renderPdfPage(locale, allLocales, appVersion) {
  const d = locale.pdf;
  const p = locale.pathPrefix;
  const head = renderHead({
    locale,
    allLocales,
    page: "pdf-scanner.html",
    title: d.title,
    description: d.description,
    ogType: "website",
    ogTitle: d.ogTitle,
    ogDescription: d.ogDescription,
    jsonLdScripts: [
      softwareJsonLd({
        name: locale.common.brandName,
        version: appVersion,
        category: "UtilitiesApplication",
        url: pageUrl(p, "pdf-scanner.html"),
        description: d.description,
        language: locale.hreflang,
      }),
    ],
  });

  return `${head}
<body>
${renderHeader(locale, allLocales, "pdf-scanner.html")}

  <main id="main-content" tabindex="-1" class="prose">
${renderBreadcrumbs(locale, d.breadcrumb)}
    <section class="topic-hero">
      <span class="topic-kicker">${escapeHtml(d.kicker)}</span>
      <h1>${escapeHtml(d.h1)}</h1>
      <p class="topic-lead">${escapeHtml(d.lead)}</p>
      <div class="play-badge-row">
        <a href="${PLAY_URL}" class="btn-primary" target="_blank" rel="noopener">
          <span>${escapeHtml(locale.common.cta.googlePlay)}</span>
        </a>
        <a href="${assetHref(p, "privacy.html")}" class="btn-secondary">${escapeHtml(d.secondaryCta)}</a>
      </div>
    </section>

    <h2>${escapeHtml(d.sec1Heading)}</h2>
    <ul>
${d.sec1Bullets.map((b) => `      <li>${b}</li>`).join("\n")}
    </ul>

    <h2>${escapeHtml(d.sec2Heading)}</h2>
${renderTable(d.tableCaption, d.tableHeaders, d.tableRows)}

    <div class="callout-box">${d.callout}</div>

${renderTopicCta(locale, d.ctaHeading, d.ctaBody, "invoice.html", d.ctaSecondary)}
  </main>

${renderFooter(locale, allLocales, "pdf-scanner.html", false)}`;
}

function renderQuishingPage(locale, allLocales, appVersion) {
  const d = locale.quishing;
  const p = locale.pathPrefix;
  const head = renderHead({
    locale,
    allLocales,
    page: "quishing.html",
    title: d.title,
    description: d.description,
    ogType: "article",
    ogTitle: d.ogTitle,
    ogDescription: d.ogDescription,
    jsonLdScripts: [
      softwareJsonLd({
        name: locale.common.brandName,
        version: appVersion,
        category: "SecurityApplication",
        url: pageUrl(p, "quishing.html"),
        description: d.description,
        language: locale.hreflang,
      }),
    ],
  });

  return `${head}
<body>
${renderHeader(locale, allLocales, "quishing.html")}

  <main id="main-content" tabindex="-1" class="prose">
${renderBreadcrumbs(locale, d.breadcrumb)}
    <h1>${escapeHtml(d.h1)}</h1>
    <p>${d.intro}</p>

    <h2>${escapeHtml(d.sec1Heading)}</h2>
    <ul>
${d.sec1Bullets.map((b) => `      <li>${b}</li>`).join("\n")}
    </ul>

    <h2>${escapeHtml(d.sec2Heading)}</h2>
    <blockquote>${escapeHtml(d.quote)}</blockquote>
    <ul>
${d.sec2Bullets.map((b) => `      <li>${b}</li>`).join("\n")}
    </ul>

    <h2>${escapeHtml(d.sec3Heading)}</h2>
    <ol>
${d.sec3Steps.map((b) => `      <li>${b}</li>`).join("\n")}
    </ol>

${renderTopicCta(locale, d.ctaHeading, d.ctaBody, "invoice.html", d.ctaSecondary)}
  </main>

${renderFooter(locale, allLocales, "quishing.html", false)}`;
}

function renderFeedbackPage(locale, allLocales, appVersion) {
  const d = locale.feedback;
  const p = locale.pathPrefix;
  const head = renderHead({
    locale,
    allLocales,
    page: "feedback.html",
    title: d.title,
    description: d.description,
    ogType: "website",
    ogTitle: d.title,
    ogDescription: d.description,
    jsonLdScripts: [
      softwareJsonLd({
        name: locale.common.brandName,
        version: appVersion,
        category: "SecurityApplication",
        url: pageUrl(p, "feedback.html"),
        description: d.description,
        language: locale.hreflang,
      }),
    ],
  });

  const cardsHtml = d.cards
    .map((card) => {
      const idAttr = card.id ? ` id="${card.id}"` : "";
      const btnClass = card.primary ? "btn-primary" : "btn-secondary";
      return `      <article class="feedback-card">
        <h3>${escapeHtml(card.title)}</h3>
        <p>${escapeHtml(card.body)}</p>
        <a${idAttr} href="${card.href}" class="${btnClass}" target="_blank" rel="noopener">${escapeHtml(card.btnLabel)}</a>
      </article>`;
    })
    .join("\n");

  return `${head}
<body>
${renderHeader(locale, allLocales, "feedback.html")}

  <main id="main-content" tabindex="-1" class="prose">
${renderBreadcrumbs(locale, d.breadcrumb)}
    <h1>${escapeHtml(d.h1)}</h1>
    <p>${escapeHtml(d.lead)}</p>

    <div id="detected-context" class="context-badge" data-version-label="${escapeHtml(d.versionLabel)}" data-lang-label="${escapeHtml(d.langLabel)}" data-unknown-label="${escapeHtml(d.unknownLabel)}"></div>

    <div class="callout-box">${d.calloutAnyLang}</div>

    <div class="feedback-grid">
${cardsHtml}
    </div>

    <div class="callout-box danger">${d.privacyCallout}</div>

    <div class="cta-banner">
      <div class="cta-banner-content">
        <h2>${escapeHtml(d.ctaHeading)}</h2>
        <p>${escapeHtml(d.ctaBody)}</p>
      </div>
      <div class="cta-banner-actions">
        <a href="${PLAY_URL}" class="btn-primary" target="_blank" rel="noopener">${escapeHtml(d.ctaBtn)}</a>
      </div>
    </div>
  </main>

${renderFooter(locale, allLocales, "feedback.html", false)}`;
}

function buildSitemap(allLocales) {
  const urls = [];
  for (const locale of allLocales) {
    for (const page of PAGES) {
      urls.push(pageUrl(locale.pathPrefix, page));
    }
  }
  urls.push(`${BASE_URL}privacy.html`);

  const entries = urls.map((u) => `  <url>\n    <loc>${u}</loc>\n  </url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

function buildRobotsTxt() {
  return `User-agent: *
Allow: /
Allow: /.well-known/security.txt

Sitemap: ${BASE_URL}sitemap.xml
`;
}

function main() {
  const appVersion = readAppVersion();
  const allLocales = LOCALE_ORDER.map((code) => {
    const raw = fs.readFileSync(path.join(LOCALES_DIR, `${code}.json`), "utf8");
    return JSON.parse(raw);
  });

  for (const locale of allLocales) {
    const outDir = locale.pathPrefix ? path.join(WEBSITE_DIR, locale.pathPrefix) : WEBSITE_DIR;
    fs.mkdirSync(outDir, { recursive: true });

    const renderedPages = {
      "index.html": renderIndexPage(locale, allLocales, appVersion),
      "allergen.html": renderAllergenPage(locale, allLocales, appVersion),
      "invoice.html": renderInvoicePage(locale, allLocales, appVersion),
      "pdf-scanner.html": renderPdfPage(locale, allLocales, appVersion),
      "quishing.html": renderQuishingPage(locale, allLocales, appVersion),
      "feedback.html": renderFeedbackPage(locale, allLocales, appVersion),
    };

    for (const [filename, html] of Object.entries(renderedPages)) {
      fs.writeFileSync(path.join(outDir, filename), html, "utf8");
    }
  }

  fs.writeFileSync(path.join(WEBSITE_DIR, "sitemap.xml"), buildSitemap(allLocales), "utf8");
  fs.writeFileSync(path.join(WEBSITE_DIR, "robots.txt"), buildRobotsTxt(), "utf8");
  console.log(`Generated ${allLocales.length} locales x ${PAGES.length} pages + sitemap.xml + robots.txt (version=${appVersion}).`);
}

main();
