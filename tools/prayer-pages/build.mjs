/* مولد صفحات مواقيت الصلاة.
   لإضافة مدينة جديدة: ضيف عنصر في CITIES وشغّل `node build.mjs`.
   كل صفحة بتتولد من نفس القالب، والفرق بينها بيانات المدينة بس. */
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://deebhub.github.io/Qibla-Muslim';
const OUT = new URL('./dist/', import.meta.url).pathname;

const CITIES = [
  {
    slug: 'cairo',
    name: 'القاهرة',
    nameEn: 'Cairo',
    lat: 30.0444, lng: 31.2357,
    latText: '٣٠٫٠٤٤٤', lngText: '٣١٫٢٣٥٧',
    tz: 'Africa/Cairo',
    title: 'مواقيت الصلاة في القاهرة اليوم — قبلة المسلم',
    desc: 'مواقيت الصلاة اليوم في القاهرة بتوقيت القاهرة: الفجر والشروق والظهر والعصر والمغرب والعشاء، مع التاريخ الهجري واتجاه القبلة من القاهرة، محسوبة بطريقة الهيئة المصرية العامة للمساحة.',
    note: 'القاهرة أكبر مدن مصر، وهي عند خط عرض ٣٠٫٠٤° شمال وخط طول ٣١٫٢٤° شرق. الفرق بينها وبين الإسكندرية في مواقيت الظهر حوالي ٥ دقايق، لأن الإسكندرية غربها بحوالي ١٫٣ درجة.',
    other: 'alexandria'
  },
  {
    slug: 'alexandria',
    name: 'الإسكندرية',
    nameEn: 'Alexandria',
    lat: 31.2001, lng: 29.9187,
    latText: '٣١٫٢٠٠١', lngText: '٢٩٫٩١٨٧',
    tz: 'Africa/Cairo',
    title: 'مواقيت الصلاة في الإسكندرية اليوم — قبلة المسلم',
    desc: 'مواقيت الصلاة اليوم في الإسكندرية بتوقيت مصر: الفجر والشروق والظهر والعصر والمغرب والعشاء، مع التاريخ الهجري واتجاه القبلة من الإسكندرية، محسوبة بطريقة الهيئة المصرية العامة للمساحة.',
    note: 'الإسكندرية على ساحل البحر المتوسط، وعند خط عرض ٣١٫٢٠° شمال وخط طول ٢٩٫٩٢° شرق. لأنها غرب القاهرة بحوالي ١٫٣ درجة، مواقيتها بتتأخر عن مواقيت القاهرة بحوالي ٥ دقايق، وفروق الشروق والغروب بينهم بتتغير مع الفصول.',
    other: 'cairo'
  }
];

const DEG = Math.PI / 180;
function qibla(lat, lng) {
  const kLat = 21.4225, kLng = 39.8262;
  const dLng = (kLng - lng) * DEG;
  const y = Math.sin(dLng) * Math.cos(kLat * DEG);
  const x = Math.cos(lat * DEG) * Math.sin(kLat * DEG) - Math.sin(lat * DEG) * Math.cos(kLat * DEG) * Math.cos(dLng);
  return ((Math.atan2(y, x) / DEG) + 360) % 360;
}
function distanceKm(lat, lng) {
  const R = 6371, kLat = 21.4225, kLng = 39.8262;
  const dLat = (kLat - lat) * DEG, dLng = (kLng - lng) * DEG;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat * DEG) * Math.cos(kLat * DEG) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}
const ar = n => String(n).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]);

function page(city, all) {
  const other = all.find(c => c.slug === city.other);
  const q = Math.round(qibla(city.lat, city.lng));
  const km = distanceKm(city.lat, city.lng);
  const url = `${SITE}/prayer/${city.slug}/`;
  const otherUrl = `${SITE}/prayer/${other.slug}/`;
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${city.title}</title>
<meta name="description" content="${city.desc}">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<meta name="theme-color" content="#05060a">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2305060a'/%3E%3Cpath d='M22 8a9 9 0 1 0 0 16 8 8 0 1 1 0-16z' fill='%23e8cd85'/%3E%3C/svg%3E">
<meta property="og:type" content="website">
<meta property="og:locale" content="ar_EG">
<meta property="og:site_name" content="قبلة المسلم">
<meta property="og:title" content="${city.title}">
<meta property="og:description" content="${city.desc}">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${city.title}">
<meta name="twitter:description" content="${city.desc}">
<link rel="stylesheet" href="../prayer.css">
</head>
<body>
<header class="bar">
  <div class="wrap">
    <a class="brand" href="../../"><b>قبلة</b> المسلم</a>
    <nav>
      <a href="../${other.slug}/">${other.name}</a>
      <a href="../../">الرئيسية</a>
    </nav>
  </div>
</header>

<main>
  <section class="hero">
    <div class="wrap">
      <h1>مواقيت الصلاة في <span>${city.name}</span></h1>
      <p class="sub">مواقيت اليوم بتوقيت ${city.name}، محسوبة فلكياً من إحداثيات المدينة.</p>
      <div class="dates">
        <b id="date-greg">—</b><span aria-hidden="true">•</span><b id="date-hijri">—</b>
      </div>
      <div class="next">
        <span class="lbl">الصلاة القادمة</span>
        <span class="row"><strong id="next-name">—</strong><span class="at" id="next-at"></span></span>
        <span class="in" id="next-in"></span>
      </div>
      <ul class="times" id="times">
        <li><span class="n">الفجر</span><span class="v">—</span></li>
        <li><span class="n">الشروق</span><span class="v">—</span></li>
        <li><span class="n">الظهر</span><span class="v">—</span></li>
        <li><span class="n">العصر</span><span class="v">—</span></li>
        <li><span class="n">المغرب</span><span class="v">—</span></li>
        <li><span class="n">العشاء</span><span class="v">—</span></li>
      </ul>
      <p class="now">الوقت الآن في ${city.name}: <b id="clock">—</b></p>
      <noscript><p class="now">المواقيت بتتحسب في متصفحك، فمحتاج تفعّل الجافاسكريبت عشان تظهر.</p></noscript>
    </div>
  </section>

  <section class="grid wrap">
    <article class="card">
      <h2>اتجاه القبلة من ${city.name}</h2>
      <span class="qibla-num" id="qibla">${ar(q)}°</span>
      <p>القبلة من ${city.name} على <strong>${ar(q)} درجة</strong> من الشمال الحقيقي، يعني في اتجاه الجنوب الشرقي. الرقم محسوب من إحداثيات المدينة (${city.latText}° شمال، ${city.lngText}° شرق) إلى إحداثيات الكعبة، والمسافة بين ${city.name} والكعبة حوالي <strong>${ar(km)} كم</strong>.</p>
    </article>
    <article class="card">
      <h2>طريقة الحساب</h2>
      <p>المواقيت محسوبة بطريقة <strong>الهيئة المصرية العامة للمساحة</strong>: الفجر عند زاوية ${ar(19.5).replace('.', '٫')}° تحت الأفق، والعشاء عند ${ar(17.5).replace('.', '٫')}°، والعصر على مذهب الشافعي (ظل الشيء مثله). الحساب بيتم فلكياً في متصفحك من إحداثيات ${city.name}، من غير سيرفر ومن غير مفتاح API، فالصفحة بتفضل شغالة حتى لو أي خدمة وقعت.</p>
    </article>
    <article class="card">
      <h2>المواقيت على موبايلك</h2>
      <p>نفس الحساب اللي في الصفحة دي موجود في تطبيق قبلة المسلم، ومعاه تنبيه قبل كل صلاة، وأذان، واتجاه القبلة بالبوصلة، ويعمل بدون إنترنت.</p>
      <a class="btn" href="../../">حمّل التطبيق</a>
    </article>
  </section>

  <section class="prose wrap">
    <h2>عن مواقيت الصلاة في ${city.name}</h2>
    <p>${city.note}</p>
    <p>المواقيت هنا بتتحسب لحظة بلحظة من موضع الشمس في سماء ${city.name}، فبتتغير كل يوم بحوالي دقيقة. الفروق بينها وبين إعلانات المساجد المحلية ممكن تكون دقيقة أو دقيقتين، وده بيرجع لطريقة الحساب أو للتعديل اللي المسجد بيضيفه احتياطاً، مش لخطأ في الحساب.</p>
    <p>الوقت المعروض بتوقيت مصر الرسمي، ومتظبط مع التوقيت الصيفي تلقائياً، فمش محتاج تعدّل أي حاجة في الصيف.</p>
    <p class="related">مدن تانية: <a href="../${other.slug}/">مواقيت الصلاة في ${other.name}</a></p>
  </section>
</main>

<footer>
  <div class="wrap">
    <div class="links">
      <a href="../../">قبلة المسلم</a>
      <a href="../${other.slug}/">مواقيت ${other.name}</a>
      <a href="../../privacy.html">سياسة الخصوصية</a>
      <a href="https://qiblamuslim.blogspot.com">موقع التطبيق</a>
      <a href="https://github.com/deebhub/Qibla-Muslim">المستودع على جيت هاب</a>
    </div>
    <p class="copy">© 2026 Deeb Hub — قبلة المسلم. صُنع لخدمة المسلمين.</p>
  </div>
</footer>

<script>
window.CITY = ${JSON.stringify({ name: city.name, slug: city.slug, lat: city.lat, lng: city.lng, tz: city.tz })};
</script>
<script src="../prayer.js" defer></script>
</body>
</html>
`;
}

function sitemap(all) {
  const urls = [`${SITE}/`, `${SITE}/privacy.html`, ...all.map(c => `${SITE}/prayer/${c.slug}/`)];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>\n    <loc>${u}</loc>\n  </url>`).join('\n')}
</urlset>
`;
}

fs.mkdirSync(OUT, { recursive: true });
const fonts = fs.readFileSync(new URL('./fonts.css', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('./prayer.css', import.meta.url), 'utf8');
fs.writeFileSync(path.join(OUT, 'prayer.css'), fonts + css);
fs.copyFileSync(new URL('./prayer.js', import.meta.url), path.join(OUT, 'prayer.js'));
for (const city of CITIES) {
  const dir = path.join(OUT, city.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(city, CITIES));
}
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), sitemap(CITIES));
console.log('built', CITIES.map(c => c.slug).join(', '));
