const name = 'NOX CFW';
const alternateName = 'NOX';
const title = 'NOX CFW | متجر موارد FiveM';
const description = 'تعرّف على NOX CFW (NOX)، متجر موارد FiveM للخرائط والسيارات والسكربتات وملفات السيرفر وموارد PVP.';
const profiles = [
  ['Discord', 'https://discord.gg/cfw0'],
  ['Reddit', 'https://www.reddit.com/user/NOXCFW/'],
  ['TikTok', 'https://www.tiktok.com/@nox.cfw'],
];
const logoPath = '/assets/logo.webp';

export function publicSeoPage(route, origin) {
  const home = new URL('/', origin).href;
  const logo = new URL(logoPath, home).href;

  if (route === '/robots.txt') {
    return ['text/plain; charset=utf-8', `User-agent: *
Allow: /
Disallow: /api/
Disallow: /auth/
Sitemap: ${home}sitemap.xml
`];
  }
  if (route === '/sitemap.xml') {
    return ['application/xml; charset=utf-8', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${home}</loc>
    <image:image><image:loc>${logo}</image:loc></image:image>
  </url>
  <url>
    <loc>${home}en</loc>
  </url>
</urlset>
`];
  }

  const english = route === '/en';
  const arPath = '/';
  const enPath = '/en';
  const pageTitle = english ? 'NOX CFW | FiveM Resource Store' : title;
  const pageDescription = english
    ? 'Explore NOX CFW (NOX), a FiveM resource store for maps, custom interiors, vehicles, scripts, server files, and PvP resources.'
    : description;
  const canonical = new URL(english ? enPath : arPath, home).href;
  const organizationId = home + '#organization';
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite', '@id': home + '#website', url: home,
        name, alternateName, inLanguage: 'ar',
        publisher: {'@id': organizationId},
      },
      {
        '@type': 'Organization', '@id': organizationId, url: home,
        name, alternateName, description: pageDescription,
        logo,
        sameAs: profiles.map(([, url]) => url),
      },
    ],
  };
  const links = profiles.map(([label, url]) =>
    `<a class="secondary" href="${url}">${label}</a>`).join('\\n        ');
  const card = `
      <img class="login-logo" src="${logoPath}" alt="${english ? 'NOX CFW logo' : 'شعار NOX CFW'}">
      <h1>${pageTitle}</h1>
      ${english
        ? `<p>NOX CFW, or NOX for short, is a store for the FiveM community. Explore maps, custom interiors, vehicles, scripts, server files, and PvP resources.</p>
      <p>Sign in with Discord to browse the store and its self-hosted product previews.</p>`
        : `<p>NOX CFW، أو NOX اختصارًا، متجر لمجتمع FiveM. يضم خرائط وتصاميم داخلية، وسيارات، وسكربتات، وملفات لتجهيز السيرفرات، بالإضافة إلى موارد PVP.</p>
      <p>سجّل الدخول عبر Discord لتصفّح المتجر ومعاينات المنتجات المستضافة على الموقع.</p>`}
      <a class="discord-signin" href="/auth/discord">${english ? 'Continue with Discord' : 'المتابعة عبر Discord'}</a>
      <nav class="actions" aria-label="${english ? 'Official NOX CFW accounts' : 'حسابات NOX CFW الرسمية'}">
        ${links}
      </nav>`;

  return ['text/html; charset=utf-8', `<!doctype html>
<html lang="${english ? 'en' : 'ar'}" dir="${english ? 'ltr' : 'rtl'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="google-site-verification" content="aVumxlqcR3kd0sCazJc1xKqAk1a_XcX95DvRrsF6TRY" />
  <title>${pageTitle}</title>
  <meta name="description" content="${pageDescription}">
  <meta name="keywords" content="NOX CFW, NOX, FiveM, FiveM resources, NOX CFW store, متجر NOX CFW, متجر موارد فايف إم">
  <meta name="robots" content="max-image-preview:large">
  <meta property="og:title" content="${pageTitle}">
  <meta property="og:description" content="${pageDescription}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:site_name" content="NOX CFW">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="ar" href="${new URL(arPath, home).href}">
  <link rel="alternate" hreflang="en" href="${new URL(enPath, home).href}">
  <link rel="icon" href="/assets/logo.webp">
  <link rel="stylesheet" href="/style.css">
  <script type="application/ld+json">${JSON.stringify(schema)}</script>
</head>
<body class="login-page">
  <div class="login-layout">
    <main class="login-card">
      <nav aria-label="${english ? 'Language' : 'اللغة'}">
        <a class="secondary" href="${english ? arPath : enPath}" hreflang="${english ? 'ar' : 'en'}" lang="${english ? 'ar' : 'en'}">${english ? 'العربية' : 'ENG'}</a>
      </nav>
      ${card}
    </main>
  </div>
</body>
</html>
`];
}
