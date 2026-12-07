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
  const watchPage = route === watchRoute;
  const pageTitle = watchPage ? video.title : title;
  const pageDescription = watchPage ? video.description : description;
  const canonical = watchPage ? watchUrl : home;
  if (watchPage) {
    schema['@graph'].push({
      '@type': 'VideoObject', '@id': watchUrl + '#video',
      name: video.title, description: video.description, thumbnailUrl: video.thumbnail,
      uploadDate: video.uploadDate, duration: video.duration, embedUrl: video.embed,
      mainEntityOfPage: watchUrl, publisher: {'@id': organizationId},
    });
  }
  const links = profiles.map(([label, url]) =>
    `<a class="secondary" href="${url}">${label}</a>`).join('\n        ');
  const card = watchPage ? `
      <h1>${video.title}</h1>
      <div class="product-video">
        <iframe src="${video.embed}" width="384" height="216"
          title="${video.title}" allowfullscreen></iframe>
      </div>
      <p>${video.description}</p>
      <nav class="actions" aria-label="روابط الفيديو">
        <a class="secondary" href="${video.youtube}">شاهد على YouTube</a>
        <a class="secondary" href="/">العودة إلى NOX CFW</a>
      </nav>` : `
      <img class="login-logo" src="${logoPath}" alt="شعار NOX CFW">
      <h1>${name} | متجر موارد FiveM</h1>
      <p>NOX CFW، أو NOX اختصارًا، متجر لمجتمع FiveM. يضم خرائط وتصاميم داخلية، وسيارات، وسكربتات، وملفات لتجهيز السيرفرات، بالإضافة إلى موارد PVP.</p>
      <p>ادخل بحساب Discord لتصفّح المتجر، أو <a href="${watchRoute}">شاهد معاينة سيارات FiveM</a>.</p>
      <a class="discord-signin" href="/auth/discord">المتابعة عبر Discord</a>
      <nav class="actions" aria-label="حسابات NOX CFW الرسمية">
        ${links}
      </nav>`;

  return ['text/html; charset=utf-8', `<!doctype html>
<html lang="ar" dir="rtl">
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
  <link rel="icon" href="/assets/logo.webp">
  <link rel="stylesheet" href="/style.css">
  <script type="application/ld+json">${JSON.stringify(schema)}</script>
</head>
<body class="login-page">
  <div class="login-layout">
    <main class="login-card">${card}</main>
  </div>
</body>
</html>
`];
}
