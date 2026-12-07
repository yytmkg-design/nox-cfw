const name = 'NOX CFW';
const alternateName = 'NOX';
const title = 'NOX CFW | متجر موارد FiveM';
const description = 'تعرّف على NOX CFW (NOX)، متجر موارد FiveM للخرائط والسيارات والسكربتات وملفات السيرفر، وتابع معاينات الموارد عبر قنواتنا الرسمية.';
const profiles = [
  ['Discord', 'https://discord.gg/cfw0'],
  ['YouTube', 'https://www.youtube.com/@noxcfw'],
];

export function publicSeoPage(route, origin) {
  const home = new URL('/', origin).href;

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
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${home}</loc></url>
</urlset>
`];
  }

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
        name, alternateName, description,
        logo: home + 'assets/logo.webp',
        sameAs: profiles.map(([, url]) => url),
      },
    ],
  };
  const links = profiles.map(([label, url]) =>
    `<a class="secondary" href="${url}">${label}</a>`).join('\n        ');

  return ['text/html; charset=utf-8', `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="google-site-verification" content="DQmGu4TFg6TGY4TIoQrjYQWfxuCPERhXeE2m4yvjf7E" />
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${home}">
  <link rel="icon" href="/assets/logo.webp">
  <link rel="stylesheet" href="/style.css">
  <script type="application/ld+json">${JSON.stringify(schema)}</script>
</head>
<body class="login-page">
  <div class="login-layout">
    <main class="login-card">
      <img class="login-logo" src="/assets/logo.webp" alt="">
      <h1>${name} | متجر موارد FiveM</h1>
      <p>NOX CFW، أو NOX اختصارًا، متجر لمجتمع FiveM. يضم خرائط وتصاميم داخلية، وسيارات، وسكربتات، وملفات لتجهيز السيرفرات، بالإضافة إلى موارد PVP.</p>
      <p>ادخل بحساب Discord لتصفّح المتجر. تابع معاينات الموارد على YouTube وتواصل مع الفريق عبر Discord.</p>
      <a class="discord-signin" href="/auth/discord">المتابعة عبر Discord</a>
      <nav class="actions" aria-label="حسابات NOX CFW الرسمية">
        ${links}
      </nav>
    </main>
  </div>
</body>
</html>
`];
}
