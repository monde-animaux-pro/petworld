#!/usr/bin/env node
/* Génère les pages statiques (catégories, fiches produit, légal), le sitemap et robots.txt.
 * Usage : node build.js      (depuis la racine du site). Aucune dépendance externe. */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = __dirname;
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const write = (p, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, p)), { recursive: true }); fs.writeFileSync(path.join(ROOT, p), s); };
const SITE = (process.env.SITE_URL || 'https://VOTRE-SITE.netlify.app').replace(/\/$/, '');

const cats = read('data/categories.json').categories;
const products = read('data/products.json').products;
const articles = read('data/articles.json').articles;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const loc = (f) => (f && f.fr) || (f && f.en) || '';

function shell({ title, description, page, slug = '', id = '', body, canonical, noindex = false, cssPath = '../assets', robotsMeta }) {
  const base = cssPath + '/assets';
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${canonical ? `<link rel="canonical" href="${SITE}${canonical}">` : ''}
${noindex || robotsMeta ? '<meta name="robots" content="noindex,nofollow">' : ''}
<link rel="stylesheet" href="${base}/css/style.css">
<script defer src="${base}/js/core.js"></script>
<script defer src="${base}/js/app.js"></script>
</head>
<body data-page="${page}"${slug ? ` data-slug="${esc(slug)}"` : ''}${id ? ` data-id="${esc(id)}"` : ''}>
<header class="site"><div class="wrap">
  <div class="bar">
    <a class="brand" href="/" data-i18n="siteName">Animaux &amp; Équipements</a>
    <div class="selects">
      <select id="market-select" aria-label="Boutique"></select>
      <select id="lang-select" aria-label="Langue"></select>
    </div>
  </div>
  <nav class="cats" id="nav-cats" aria-label="Catégories"></nav>
</div></header>
<main class="wrap">
${body}
<p id="load-error" class="muted" role="alert"></p>
</main>
<footer class="site"><div class="wrap">
  <p id="market-note" class="muted"></p>
  <p data-i18n="affiliateNotice"></p>
  <p><a href="/legal/mentions.html">Mentions légales</a> · <a href="/legal/confidentialite.html">Confidentialité</a> · <a href="/legal/cookies.html">Cookies</a> · <a href="/legal/affiliation.html">Affiliation</a> · <a href="/guides.html">Guides</a></p>
</div></footer>
</body>
</html>
`;
}

// Pages catégories
for (const c of cats) {
  const name = loc(c);
  write(`c/${c.slug}.html`, shell({
    title: `${name} : produits et conseils | Animaux & Équipements`,
    description: `Découvrez les équipements et conseils pour la catégorie ${name}.`,
    page: 'category', slug: c.slug, cssPath: '..',
    canonical: `/c/${c.slug}.html`,
    body: `<section><h1 id="cat-title">${esc(name)}</h1>
<input id="search" type="search" data-i18n-placeholder="searchPlaceholder" aria-label="Recherche">
<div id="products" class="grid" style="margin-top:14px"></div></section>`
  }));
}

// Fiches produit
for (const p of products) {
  write(`p/${p.id}.html`, shell({
    title: `${loc(p.name)} | Animaux & Équipements`,
    description: loc(p.description), page: 'product', id: p.id, cssPath: '..',
    canonical: `/p/${p.id}.html`,
    body: `<section class="product-page"><h1 id="product-name"></h1>
<p id="product-desc" class="muted"></p>
<p id="product-fallback" class="muted"></p>
<p><a id="product-buy" class="btn" rel="sponsored nofollow noopener" target="_blank"></a></p>
</section>`
  }));
}

// Guides
write('guides.html', shell({
  title: 'Guides et conseils | Animaux & Équipements',
  description: 'Articles et guides pratiques pour le bien-être des animaux.',
  page: 'guides', cssPath: '.', canonical: '/guides.html',
  body: `<section><h1>Guides</h1><div id="guides"></div></section>`
}));

// Accueil
write('index.html', shell({
  title: 'Animaux & Équipements : le guide des animaux et de leurs besoins',
  description: 'Produits, comparatifs et guides pour chiens, chats, oiseaux, poissons, chevaux et plus.',
  page: 'home', cssPath: '.', canonical: '/',
  body: `<div class="hero"><h1 data-i18n="siteName"></h1><p data-i18n="tagline"></p>
<input id="search" type="search" data-i18n-placeholder="searchPlaceholder" aria-label="Recherche"></div>
<section><h2 data-i18n="featured"></h2><div id="featured" class="grid"></div></section>
<section><h2 data-i18n="nav.categories"></h2><div id="categories" class="grid"></div></section>
<section><h2 data-i18n="latestGuides"></h2><div id="latest" class="grid"></div></section>
<section><div id="results" class="grid"></div></section>`
}));

// Pages légales (rédaction de base : à faire valider par un professionnel du droit)
const legal = {
  'mentions.html': ['Mentions légales', `<h1>Mentions légales</h1>
<p>Éditeur du site : [NOM OU RAISON SOCIALE], [ADRESSE], [SIRET/N° d'enregistrement], [EMAIL DE CONTACT].</p>
<p>Hébergement : Netlify, Inc. (ou votre hébergeur).</p>
<p>Directeur de la publication : [NOM].</p>
<p><em>Texte provisoire à compléter et faire valider par un professionnel du droit.</em></p>`],
  'confidentialite.html': ['Politique de confidentialité', `<h1>Politique de confidentialité</h1>
<p>Ce site ne crée pas de compte visiteur. Les informations techniques nécessaires au fonctionnement (préférences de langue et de boutique stockées dans votre navigateur) ne sont pas transmises à des tiers par le site lui-même.</p>
<p>Lorsque vous cliquez sur un lien Amazon, Amazon applique sa propre politique de confidentialité.</p>
<p><em>Texte provisoire à compléter (statistiques, outils tiers, RGPD) et à faire valider.</em></p>`],
  'cookies.html': ['Cookies', `<h1>Cookies</h1>
<p>Le site utilise le stockage local de votre navigateur pour mémoriser votre langue et votre boutique. Les liens Amazon peuvent déposer leurs propres cookies lors de votre visite sur Amazon.</p>`],
  'affiliation.html': ['Transparence sur l’affiliation', `<h1>Transparence sur l'affiliation</h1>
<p>Ce site participe au Programme Partenaires d'Amazon (Amazon Associates) et à d'autres programmes d'affiliation. Lorsque vous achetez via un lien de ce site, nous pouvons percevoir une commission, sans surcoût pour vous.</p>
<p>Les prix et disponibilités sont ceux affichés par Amazon ; ce site ne les garantit pas.</p>`],
};
for (const [file, [title, html]] of Object.entries(legal)) {
  write(`legal/${file}`, shell({ title: `${title} | Animaux & Équipements`, description: title, page: 'legal', cssPath: '..', noindex: false, body: `<section class="prose">${html}</section>` }));
}


// Sitemap (une URL par page, sans variantes linguistiques pour cette version)
const urls = ['/', '/guides.html', ...cats.map(c => `/c/${c.slug}.html`), ...products.map(p => `/p/${p.id}.html`),
  '/legal/mentions.html', '/legal/confidentialite.html', '/legal/cookies.html', '/legal/affiliation.html'];
const today = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nDisallow: /admin/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Build OK : ${urls.length} URLs dans le sitemap, ${cats.length} catégories, ${products.length} fiches produit.`);
