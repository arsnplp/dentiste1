// Génération du blog du Cabinet Dentaire Lumi. Aucune dépendance : `node deploy/build-blog.mjs`, depuis la racine du dépôt.
// Lit deploy/blog-articles.json, écrit une page blog-<slug>.html par article, et remplit
// la liste des articles de blog.html entre les deux repères « articles:debut / articles:fin ».
// Ne touche à aucune autre page du site. Voir deploy/BLOG.md.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const SITE = 'https://www.cabinet-dentaire-lumi.fr';
const CATS = ['Urgences', 'Prévention', 'Esthétique', 'Chirurgie', 'Prothèses', 'Orthodontie', 'Enfants'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

const stop = (m) => { console.error('Arrêt : ' + m); process.exit(1); };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const brut = (s) => String(s).replace(/<[^>]+>/g, '');
// Seuls <strong>, <em> et <a href="..."> sont permis dans les textes.
const riche = (s, ou) => {
  const reste = String(s).replace(/<\/?(strong|em)>|<a href="[^"<>]+">|<\/a>/g, '');
  if (/[<>]/.test(reste)) stop(`balise non permise dans « ${ou} »`);
  if (/—/.test(s)) stop(`tiret cadratin dans « ${ou} »`);
  return String(s).replace(/&(?!amp;|nbsp;)/g, '&amp;');
};
const dateFr = (d) => { const [a, m, j] = d.split('-').map(Number); return `${j === 1 ? '1er' : j} ${MOIS[m - 1]} ${a}`; };

// ---------- lecture et contrôles
const articles = JSON.parse(readFileSync('deploy/blog-articles.json', 'utf8'));
const aujourdHui = new Date().toISOString().slice(0, 10);
const vus = new Set(), dates = new Set();
for (const a of articles) {
  for (const c of ['slug', 'date', 'cat', 'titre', 'title', 'description', 'resume', 'intro', 'parties', 'appel']) if (!a[c]) stop(`champ « ${c} » manquant (${a.slug || a.titre || '?'})`);
  if (!/^[a-z0-9-]+$/.test(a.slug)) stop(`slug invalide : ${a.slug}`);
  if (vus.has(a.slug)) stop(`slug en double : ${a.slug}`); vus.add(a.slug);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a.date)) stop(`date invalide : ${a.slug}`);
  if (dates.has(a.date)) stop(`deux articles portent la date ${a.date}`); dates.add(a.date);
  if (!CATS.includes(a.cat)) stop(`rubrique inconnue « ${a.cat} » (${a.slug}). Rubriques : ${CATS.join(', ')}`);
  if (a.parties.length < 3) stop(`au moins 3 parties (${a.slug})`);
  if (!Array.isArray(a.appel) || a.appel.length !== 2) stop(`« appel » attend deux textes (${a.slug})`);
  if (a.image && !existsSync(a.image.replace(/^\//, ''))) stop(`image absente : ${a.image}`);
  if (a.image && !a.alt) stop(`texte alternatif manquant pour l'image (${a.slug})`);
  for (const lien of JSON.stringify(a).matchAll(/href=\\"(\/[^"\\#?]*)/g)) {
    const f = lien[1] === '/' ? 'index.html' : lien[1].slice(1);
    if (!existsSync(f) && !vus.has(f.replace(/^blog-|\.html$/g, ''))) stop(`lien vers une page absente : ${lien[1]} (${a.slug})`);
  }
}
articles.sort((x, y) => (x.date < y.date ? 1 : -1));
const enLigne = articles.filter((a) => a.date <= aujourdHui || process.argv.includes('--avec-futurs'));

// ---------- gabarit : le haut et le bas de page viennent de blog.html
const base = readFileSync('blog.html', 'utf8');
const coupe = (debut, fin) => { const i = base.indexOf(debut), j = base.indexOf(fin, i); if (i < 0 || j < 0) stop(`repère introuvable dans blog.html : ${debut}`); return [i, j]; };
const [h0] = coupe('<title>', '</title>');
const teteCommune = base.slice(base.indexOf('<head>') + 6, h0);
const feuille = (base.match(/<link rel="stylesheet" href="\/css\/style\.css[^>]*>/) || [''])[0];
const [b0, b1] = coupe('<body', "<!-- ============ FIL D'ARIANE");
const haut = base.slice(b0, b1).replace('class="page page--blog"', 'class="page page--blog page--article"');
const bas = base.slice(base.indexOf('<!-- ============ RAPPEL CTA'));
const minutes = (a) => Math.max(2, Math.round(brut(JSON.stringify([a.intro, a.parties, a.liste || '', a.conseil || ''])).split(/\s+/).length / 200));
const url = (a) => `${SITE}/blog-${a.slug}.html`;
const meta = (a) => `<span>${esc(a.cat)}</span> · <time datetime="${a.date}">${dateFr(a.date)}</time> · ${minutes(a)} min`;

const carte = (a) => `        <article class="post" data-cat="${esc(a.cat)}">
          <a class="post__link" href="/blog-${a.slug}.html">${a.image ? `
            <picture class="post__media">
              <img src="${esc(a.image)}" alt="${esc(a.alt)}" width="960" height="640" loading="lazy" decoding="async" />
            </picture>` : ''}
            <div class="post__body">
              <p class="post__meta">${meta(a)}</p>
              <h3 class="post__title">${esc(a.titre)}</h3>
              <p class="post__excerpt">${esc(a.resume)}</p>
              <span class="post__more">Lire l'article</span>
            </div>
          </a>
        </article>`;

const page = (a) => {
  const autres = enLigne.filter((x) => x.slug !== a.slug).slice(0, 3);
  const corps = a.parties.map((p, i) => `
      <h2>${esc(p.h)}</h2>
${p.p.map((t, k) => `      <p>${riche(t, p.h)}</p>${a.liste && a.apres === i && k === 0 ? `
      <ul class="article__liste">
${a.liste.map((l) => `        <li>${riche(l, 'liste')}</li>`).join('\n')}
      </ul>` : ''}`).join('\n')}${a.conseil && i === 0 ? `
      <aside class="article__conseil" aria-label="À savoir">
        <p class="article__conseil-titre">À savoir</p>
        <p>${riche(a.conseil, 'conseil')}</p>
      </aside>` : ''}`).join('\n');
  const ld = {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'BlogPosting', headline: a.titre, description: a.description, datePublished: a.date, dateModified: a.modifie || a.date, inLanguage: 'fr-FR', mainEntityOfPage: url(a), articleSection: a.cat,
        ...(a.image ? { image: SITE + a.image } : {}),
        author: { '@type': 'Dentist', name: 'Cabinet Dentaire Lumi', url: SITE + '/' },
        publisher: { '@type': 'Dentist', name: 'Cabinet Dentaire Lumi', url: SITE + '/', logo: SITE + '/assets/img/logo-cabinet-dentaire-lumi.png' } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: SITE + '/blog.html' },
        { '@type': 'ListItem', position: 3, name: a.titre, item: url(a) }] }] };
  return `<!DOCTYPE html>
<html lang="fr">
<head>${teteCommune}<title>${esc(a.title)}</title>
  <meta name="description" content="${esc(a.description)}" />
  <link rel="canonical" href="${url(a)}" />
  <meta name="robots" content="index, follow" />

  <meta property="og:type" content="article" />
  <meta property="og:locale" content="fr_FR" />
  <meta property="og:site_name" content="Cabinet Dentaire Lumi" />
  <meta property="og:title" content="${esc(a.titre)}" />
  <meta property="og:description" content="${esc(a.description)}" />
  <meta property="og:url" content="${url(a)}" />
  <meta property="og:image" content="${SITE}${a.image ? esc(a.image) : '/assets/img/og-cabinet-dentaire-lumi.jpg'}" />
  <meta name="twitter:card" content="summary" />

  ${feuille}
  <link rel="stylesheet" href="/css/blog.css" />

  <script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
  </script>
</head>
${haut}<!-- ============ FIL D'ARIANE ============ -->
  <nav class="crumb" aria-label="Fil d'Ariane">
    <div class="crumb__inner">
      <a href="/">Accueil</a>
      <span aria-hidden="true">/</span>
      <a href="/blog.html">Blog</a>
      <span aria-hidden="true">/</span>
      <span aria-current="page">${esc(a.titre)}</span>
    </div>
  </nav>

  <!-- ============ ARTICLE ============ -->
  <article class="article bg-white">
    <header class="article__tete">
      <p class="post__meta">${meta(a)}</p>
      <h1 class="article__titre">${esc(a.titre)}</h1>
      <p class="article__intro">${riche(a.intro, 'intro')}</p>
    </header>${a.image ? `
    <img class="article__image" src="${esc(a.image)}" alt="${esc(a.alt)}" width="960" height="640" decoding="async" />` : ''}
    <div class="article__corps">${corps}

      <aside class="article__appel">
        <p class="article__appel-titre">${esc(a.appel[0])}</p>
        <p>${esc(a.appel[1])}</p>
        <p class="article__appel-liens"><a class="btn btn--primary" href="/rendez-vous.html">Prendre rendez-vous</a></p>
      </aside>
      <p class="article__retour"><a href="/blog.html">Tous les articles du blog</a></p>
    </div>
  </article>
${autres.length ? `
  <!-- ============ A LIRE AUSSI ============ -->
  <section class="blog blog--index bg-grey" aria-labelledby="aussi-titre">
    <div class="blog__inner">
      <h2 id="aussi-titre" class="article__aussi">À lire aussi</h2>
      <div class="blog__grid">
${autres.map(carte).join('\n')}
      </div>
    </div>
  </section>
` : ''}
  ${bas}`;
};

// ---------- écriture
for (const a of enLigne) writeFileSync(`blog-${a.slug}.html`, page(a));

const D = '<!-- articles:debut (généré par build-blog.mjs, ne pas modifier à la main) -->', F = '<!-- articles:fin -->';
const [g0, g1] = coupe(D, F);
writeFileSync('blog.html', base.slice(0, g0) + D + '\n' + enLigne.map(carte).join('\n') + '\n        ' + base.slice(g1));

// Plan du site, s'il existe : chaque article y figure une fois.
if (existsSync('sitemap.xml')) {
  let plan = readFileSync('sitemap.xml', 'utf8');
  for (const a of enLigne) if (!plan.includes(`<loc>${url(a)}</loc>`)) plan = plan.replace('</urlset>', `  <url>\n    <loc>${url(a)}</loc>\n    <lastmod>${a.modifie || a.date}</lastmod>\n  </url>\n</urlset>`);
  writeFileSync('sitemap.xml', plan);
}
console.log(`${enLigne.length} article(s) en ligne, ${articles.length - enLigne.length} à venir.`);
