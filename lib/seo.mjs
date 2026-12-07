const name = 'NOX CFW';
const alternateName = 'NOX';
const title = 'NOX CFW | متجر موارد FiveM';
const description = 'تعرّف على NOX CFW (NOX)، متجر موارد FiveM للخرائط والسيارات والسكربتات وملفات السيرفر، وتابع معاينات الموارد عبر قنواتنا الرسمية.';
const profiles = [
  ['Discord', 'https://discord.gg/cfw0'],
  ['YouTube', 'https://www.youtube.com/@noxcfw'],
  ['Reddit', 'https://www.reddit.com/user/NOXCFW/'],
  ['TikTok', 'https://www.tiktok.com/@nox.cfw'],
];
export const watchRoute = '/watch/fivem-cars';
const video = {
  title: 'معاينة سيارات FiveM | NOX CFW',
  description: 'شاهد عرض NOX CFW لمجموعة من السيارات داخل FiveM قبل اختيار مركبات لسيرفرك.',
  embed: 'https://www.youtube-nocookie.com/embed/BXpTL0Kh7-U',
  thumbnail: 'https://i.ytimg.com/vi/BXpTL0Kh7-U/hqdefault.jpg',
  youtube: 'https://www.youtube.com/watch?v=BXpTL0Kh7-U',
  uploadDate: '2026-11-11T16:00:22-08:00',
  duration: 'PT1M5S',
};
const logoPath = '/assets/logo.webp';

export function publicSeoPage(route, origin) {
  const home = new URL('/', origin).href;
  const watchUrl = new URL(watchRoute, home).href;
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
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
  <url>
    <loc>${home}</loc>
    <image:image><image:loc>${logo}</image:loc></image:image>
  </url>
  <url>
    <loc>${watchUrl}</loc>
    <video:video>
      <video:thumbnail_loc>${video.thumbnail}</video:thumbnail_loc>
      <video:title>${video.title}</video:title>
      <video:description>${video.description}</video:description>
      <video:player_loc>${video.embed}</video:player_loc>
      <video:duration>65</video:duration>
      <video:publication_date>${video.uploadDate}</video:publication_date>
    </video:video>
  </url>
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
        logo,
        sameAs: profiles.map(([, url]) => url),
      },
    ],
  };
  const english = route === '/en' || route === '/en' + watchRoute;
  const watchPage = route === watchRoute || route === '/en' + watchRoute;
  const arPath = watchPage ? watchRoute : '/';
  const enPath = watchPage ? '/en' + watchRoute : '/en';
  const pageTitle = english
    ? (watchPage ? 'FiveM Vehicle Showcase | NOX CFW' : 'NOX CFW | FiveM Resource Store')
    : (watchPage ? video.title : title);
  const pageDescription = english
    ? (watchPage ? 'Watch a selection of NOX CFW vehicles in FiveM before choosing vehicles for your server.' : 'Explore NOX CFW (NOX), a FiveM resource store for maps, custom interiors, vehicles, scripts, server files, and PvP resources.')
    : (watchPage ? video.description : description);
  const canonical = new URL(english ? enPath : arPath, home).href;
  if (watchPage) {
    schema['@graph'].push({
      '@type': 'VideoObject', '@id': canonical + '#video',
      name: pageTitle, description: pageDescription, thumbnailUrl: video.thumbnail,
      uploadDate: video.uploadDate, duration: video.duration, embedUrl: video.embed,
      mainEntityOfPage: canonical, publisher: {'@id': organizationId},
    });
  }
  const links = profiles.map(([label, url]) =>
    `<a class="secondary" href="${url}">${label}</a>`).join('\n        ');
  const card = watchPage ? `
      <h1>${pageTitle}</h1>
      <div class="product-video">
        <iframe src="${video.embed}" width="384" height="216"
          title="${pageTitle}" allowfullscreen></iframe>
      </div>
      <p>${pageDescription}</p>
      <nav class="actions" aria-label="${english ? 'Video links' : 'روابط الفيديو'}">
        <a class="secondary" href="${video.youtube}">${english ? 'Watch on YouTube' : 'شاهد على YouTube'}</a>
        <a class="secondary" href="${english ? '/en' : '/'}">${english ? 'Back to NOX CFW' : 'العودة إلى NOX CFW'}</a>
      </nav>` : `
      <img class="login-logo" src="${logoPath}" alt="${english ? 'NOX CFW logo' : 'شعار NOX CFW'}">
      <h1>${pageTitle}</h1>
      ${english
        ? `<p>NOX CFW, or NOX for short, is a store for the FiveM community. Explore maps, custom interiors, vehicles, scripts, server files, and PvP resources.</p>
      <p>Sign in with Discord to browse the store, or <a href="/en${watchRoute}">watch the FiveM vehicle showcase</a>.</p>`
        : `<p>NOX CFW، أو NOX اختصارًا، متجر لمجتمع FiveM. يضم خرائط وتصاميم داخلية، وسيارات، وسكربتات، وملفات لتجهيز السيرفرات، بالإضافة إلى موارد PVP.</p>
      <p>ادخل بحساب Discord لتصفّح المتجر، أو <a href="${watchRoute}">شاهد معاينة سيارات FiveM</a>.</p>`}
      <a class="discord-signin" href="/auth/discord">${english ? 'Continue with Discord' : 'المتابعة عبر Discord'}</a>
      <nav class="actions" aria-label="${english ? 'Official NOX CFW accounts' : 'حسابات NOX CFW الرسمية'}">
        ${links}
      </nav>`;

  return ['text/html; charset=utf-8', `<!doctype html>
<html lang="${english ? 'en' : 'ar'}" dir="${english ? 'ltr' : 'rtl'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="google-site-verification" content="DQmGu4TFg6TGY4TIoQrjYQWfxuCPERhXeE2m4yvjf7E" />
  <title>${pageTitle}</title>
  <meta name="description" content="${pageDescription}">
  <meta name="robots" content="max-image-preview:large">
  <meta property="og:title" content="${pageTitle}">
  <meta property="og:description" content="${pageDescription}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:site_name" content="NOX CFW">
  ${watchPage ? `<meta property="og:image" content="${video.thumbnail}">` : ''}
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
