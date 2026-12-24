/* مولد صفحات مواقيت الصلاة.
   لإضافة مدينة: ضيف صف في CITIES وشغّل `node build.mjs`.
   كل صفحة بتتولد من نفس القالب، والفرق بينها بيانات المدينة بس. */
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://deebhub.github.io/Qibla-Muslim';
const ASSET_V = '2';
const OUT = new URL('./dist/', import.meta.url).pathname;

const CITIES = [
  { slug: 'cairo', name: 'القاهرة', lat: 30.0444, lng: 31.2357, latText: '٣٠٫٠٤٤٤', lngText: '٣١٫٢٣٥٧',
    place: 'عاصمة مصر وأكبر مدنها، على النيل عند مدخل الدلتا' },
  { slug: 'alexandria', name: 'الإسكندرية', lat: 31.2001, lng: 29.9187, latText: '٣١٫٢٠٠١', lngText: '٢٩٫٩١٨٧',
    place: 'على ساحل البحر المتوسط في شمال مصر' },
  { slug: 'giza', name: 'الجيزة', lat: 30.0131, lng: 31.2089, latText: '٣٠٫٠١٣١', lngText: '٣١٫٢٠٨٩',
    place: 'على الضفة الغربية للنيل مقابل القاهرة، وفيها أهرامات الجيزة' },
  { slug: 'shubra-el-kheima', name: 'شبرا الخيمة', lat: 30.1286, lng: 31.2422, latText: '٣٠٫١٢٨٦', lngText: '٣١٫٢٤٢٢',
    place: 'في جنوب شرق الدلتا، ملاصقة للقاهرة من ناحية الشمال' },
  { slug: 'port-said', name: 'بورسعيد', lat: 31.2653, lng: 32.3019, latText: '٣١٫٢٦٥٣', lngText: '٣٢٫٣٠١٩',
    place: 'على مدخل قناة السويس من ناحية البحر المتوسط' },
  { slug: 'suez', name: 'السويس', lat: 29.9668, lng: 32.5498, latText: '٢٩٫٩٦٦٨', lngText: '٣٢٫٥٤٩٨',
    place: 'على الطرف الجنوبي لقناة السويس، عند خليج السويس' },
  { slug: 'luxor', name: 'الأقصر', lat: 25.6872, lng: 32.6396, latText: '٢٥٫٦٨٧٢', lngText: '٣٢٫٦٣٩٦',
    place: 'في جنوب الصعيد على ضفتي النيل، وفيها معابد الكرنك والأقصر' },
  { slug: 'mansoura', name: 'المنصورة', lat: 31.0409, lng: 31.3785, latText: '٣١٫٠٤٠٩', lngText: '٣١٫٣٧٨٥',
    place: 'في شرق الدلتا على فرع دمياط من النيل' },
  { slug: 'el-mahalla-el-kubra', name: 'المحلة الكبرى', lat: 30.9706, lng: 31.1667, latText: '٣٠٫٩٧٠٦', lngText: '٣١٫١٦٦٧',
    place: 'في وسط الدلتا على فرع دمياط، ومن أكبر مدن الغزل والنسيج في مصر' },
  { slug: 'tanta', name: 'طنطا', lat: 30.7865, lng: 31.0004, latText: '٣٠٫٧٨٦٥', lngText: '٣١٫٠٠٠٤',
    place: 'في وسط الدلتا، ومن أكبر مدنها' },
  { slug: 'asyut', name: 'أسيوط', lat: 27.1809, lng: 31.1837, latText: '٢٧٫١٨٠٩', lngText: '٣١٫١٨٣٧',
    place: 'في وسط الصعيد على النيل' },
  { slug: 'ismailia', name: 'الإسماعيلية', lat: 30.5965, lng: 32.2715, latText: '٣٠٫٥٩٦٥', lngText: '٣٢٫٢٧١٥',
    place: 'على قناة السويس في شرق الدلتا' },
  { slug: 'fayoum', name: 'الفيوم', lat: 29.3084, lng: 30.8428, latText: '٢٩٫٣٠٨٤', lngText: '٣٠٫٨٤٢٨',
    place: 'جنوب غرب القاهرة، في منخفض الفيوم' },
  { slug: 'zagazig', name: 'الزقازيق', lat: 30.5877, lng: 31.5020, latText: '٣٠٫٥٨٧٧', lngText: '٣١٫٥٠٢٠',
    place: 'في شرق الدلتا، وهي عاصمة محافظة الشرقية' },
  { slug: 'aswan', name: 'أسوان', lat: 24.0889, lng: 32.8998, latText: '٢٤٫٠٨٨٩', lngText: '٣٢٫٨٩٩٨',
    place: 'في أقصى جنوب مصر على النيل، عند السد العالي' },
  { slug: 'damietta', name: 'دمياط', lat: 31.4165, lng: 31.8133, latText: '٣١٫٤١٦٥', lngText: '٣١٫٨١٣٣',
    place: 'على ساحل البحر المتوسط عند مصب فرع دمياط' },
  { slug: 'damanhur', name: 'دمنهور', lat: 31.0341, lng: 30.4682, latText: '٣١٫٠٣٤١', lngText: '٣٠٫٤٦٨٢',
    place: 'في غرب الدلتا، وهي عاصمة محافظة البحيرة' },
  { slug: 'minya', name: 'المنيا', lat: 28.1099, lng: 30.7503, latText: '٢٨٫١٠٩٩', lngText: '٣٠٫٧٥٠٣',
    place: 'في شمال الصعيد على النيل' },
  { slug: 'beni-suef', name: 'بني سويف', lat: 29.0661, lng: 31.0994, latText: '٢٩٫٠٦٦١', lngText: '٣١٫٠٩٩٤',
    place: 'في شمال الصعيد على النيل، جنوب القاهرة' },
  { slug: 'qena', name: 'قنا', lat: 26.1551, lng: 32.7160, latText: '٢٦٫١٥٥١', lngText: '٣٢٫٧١٦٠',
    place: 'في جنوب الصعيد على النيل، شمال الأقصر' }
].map(c => ({ ...c, tz: 'Africa/Cairo' }));

const DEG = Math.PI / 180;
const sin = d => Math.sin(d * DEG), cos = d => Math.cos(d * DEG);
const ar = n => String(n).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]);

function qibla(lat, lng) {
  const kLat = 21.4225, kLng = 39.8262;
  const dLng = (kLng - lng) * DEG;
  const y = Math.sin(dLng) * Math.cos(kLat * DEG);
  const x = Math.cos(lat * DEG) * Math.sin(kLat * DEG) - Math.sin(lat * DEG) * Math.cos(kLat * DEG) * Math.cos(dLng);
  return ((Math.atan2(y, x) / DEG) + 360) % 360;
}
function distanceKm(a, b) {
  const R = 6371;
  const dLat = (b.lat - a.lat) * DEG, dLng = (b.lng - a.lng) * DEG;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * DEG) * Math.cos(b.lat * DEG) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}
function toKaabaKm(c) { return distanceKm(c, { lat: 21.4225, lng: 39.8262 }); }

/* فرق الظهر عن القاهرة بالدقايق، من خط الطول (تقدير مقبول للمقارنة) */
function dhuhrOffset(c, ref) {
  const perDegree = 4; /* دقيقة لكل درجة طول */
  return Math.round((ref.lng - c.lng) * perDegree);
}

const cairo = CITIES.find(c => c.slug === 'cairo');
const neighbours = c => CITIES.filter(o => o.slug !== c.slug)
  .map(o => ({ o, km: distanceKm(c, o) })).sort((a, b) => a.km - b.km).slice(0, 4).map(x => x.o);

function cityNote(c) {
  const q = Math.round(qibla(c.lat, c.lng));
  const km = toKaabaKm(c);
  const off = dhuhrOffset(c, cairo);
  let offsetLine;
  if (c.slug === 'cairo') {
    offsetLine = 'وهي المرجع اللي بنقارن بيه باقي المدن، لأنها في وسط خطوط الطول المصرية تقريباً.';
  } else if (off > 0) {
    offsetLine = `ولأنها غرب القاهرة، الظهر فيها بيتأخر عنها بحوالي ${ar(off)} دقايق.`;
  } else if (off < 0) {
    offsetLine = `ولأنها شرق القاهرة، الظهر فيها بييجي قبلها بحوالي ${ar(-off)} دقايق.`;
  } else {
    offsetLine = 'وخط طولها قريب من خط طول القاهرة، فالظهر فيها في نفس وقت الظهر في القاهرة تقريباً.';
  }
  return `${c.name} ${c.place}. المسافة بينها وبين الكعبة حوالي ${ar(km)} كم، والقبلة منها على ${ar(q)} درجة من الشمال الحقيقي. ${offsetLine}`;
}

function page(c) {
  const q = Math.round(qibla(c.lat, c.lng));
  const km = toKaabaKm(c);
  const url = `${SITE}/prayer/${c.slug}/`;
  const near = neighbours(c);
  const title = `مواقيت الصلاة في ${c.name} اليوم — قبلة المسلم`;
  const desc = `مواقيت الصلاة اليوم في ${c.name} بتوقيت مصر: الفجر والشروق والظهر والعصر والمغرب والعشاء، مع التاريخ الهجري واتجاه القبلة من ${c.name} (${q}°)، محسوبة بطريقة الهيئة المصرية العامة للمساحة.`;
  const nearChips = near.map(o => `<a href="../${o.slug}/">${o.name}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<meta name="theme-color" content="#05060a">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2305060a'/%3E%3Cpath d='M22 8a9 9 0 1 0 0 16 8 8 0 1 1 0-16z' fill='%23e8cd85'/%3E%3C/svg%3E">
<meta property="og:type" content="website">
<meta property="og:locale" content="ar_EG">
<meta property="og:site_name" content="قبلة المسلم">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<link rel="stylesheet" href="../prayer.css?v=${ASSET_V}">
</head>
<body>
<header class="bar">
  <div class="wrap">
    <a class="brand" href="../../"><b>قبلة</b> المسلم</a>
    <nav>
      <a href="../">مدن مصر</a>
      <a href="../../">الرئيسية</a>
    </nav>
  </div>
</header>

<main>
  <section class="hero">
    <div class="wrap">
      <h1>مواقيت الصلاة في <span>${c.name}</span></h1>
      <p class="sub">مواقيت اليوم بتوقيت ${c.name}، محسوبة فلكياً من إحداثيات المدينة.</p>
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
      <p class="now">الوقت الآن في ${c.name}: <b id="clock">—</b></p>
      <noscript><p class="now">المواقيت بتتحسب في متصفحك، فمحتاج تفعّل الجافاسكريبت عشان تظهر.</p></noscript>
    </div>
  </section>

  <section class="grid wrap">
    <article class="card">
      <h2>اتجاه القبلة من ${c.name}</h2>
      <span class="qibla-num" id="qibla">${ar(q)}°</span>
      <p>القبلة من ${c.name} على <strong>${ar(q)} درجة</strong> من الشمال الحقيقي، يعني في اتجاه الجنوب الشرقي. الرقم محسوب من إحداثيات المدينة (${c.latText}° شمال، ${c.lngText}° شرق) إلى إحداثيات الكعبة، والمسافة بين ${c.name} والكعبة حوالي <strong>${ar(km)} كم</strong>.</p>
    </article>
    <article class="card">
      <h2>طريقة الحساب</h2>
      <p>المواقيت محسوبة بطريقة <strong>الهيئة المصرية العامة للمساحة</strong>: الفجر لما تكون الشمس ${ar(19.5).replace('.', '٫')} درجة تحت الأفق، والعشاء لما تكون ${ar(17.5).replace('.', '٫')} درجة تحت الأفق، بعد المغرب.</p>
      <p>والعصر على <strong>مذهب الشافعي</strong>: وقته لما يبقى ظل الشيء قدّه، والظل بيتقاس من وقت الزوال (الظهر) مش من الشروق، وده التعريف القياسي المتعارف عليه من غير أي تعديل مضاف على النتيجة.</p>
      <p>الحساب فلكي وبيتم في متصفحك من إحداثيات ${c.name}، من غير سيرفر ومن غير مفتاح API، فالصفحة بتفضل شغالة حتى لو أي خدمة وقعت.</p>
    </article>
    <article class="card">
      <h2>المواقيت على موبايلك</h2>
      <p>نفس الحساب اللي في الصفحة دي موجود في تطبيق قبلة المسلم، ومعاه تنبيه قبل كل صلاة، وأذان، واتجاه القبلة بالبوصلة، ويعمل بدون إنترنت.</p>
      <a class="btn" href="../../">حمّل التطبيق</a>
    </article>
  </section>

  <section class="prose wrap">
    <h2>عن مواقيت الصلاة في ${c.name}</h2>
    <p>${cityNote(c)}</p>
    <p>المواقيت بتتحسب لحظة بلحظة من موضع الشمس في سماء ${c.name}، فبتتغير كل يوم بدقايق. الفرق بينها وبين إعلانات المساجد المحلية ممكن يكون دقيقة أو دقيقتين، وده بيرجع لطريقة الحساب أو للتعديل اللي المسجد بيضيفه احتياطاً، مش لخطأ في الحساب.</p>
    <p>التاريخ الهجري المعروض على تقويم أم القرى. والوقت المعروض بتوقيت مصر الرسمي، ومتظبط مع التوقيت الصيفي تلقائياً، فمش محتاج تعدّل أي حاجة في الصيف.</p>
    <p class="related">مدن قريبة:</p>
    <div class="chips">${nearChips}<a href="../">كل مدن مصر</a></div>
  </section>
</main>

<footer>
  <div class="wrap">
    <div class="links">
      <a href="../../">قبلة المسلم</a>
      <a href="../">مواقيت الصلاة في مدن مصر</a>
      <a href="../../privacy.html">سياسة الخصوصية</a>
      <a href="https://qiblamuslim.blogspot.com">موقع التطبيق</a>
      <a href="https://github.com/deebhub/Qibla-Muslim">المستودع على جيت هاب</a>
    </div>
    <p class="copy">© 2026 Deeb Hub — قبلة المسلم. صُنع لخدمة المسلمين.</p>
  </div>
</footer>

<script>
window.CITY = ${JSON.stringify({ name: c.name, slug: c.slug, lat: c.lat, lng: c.lng, tz: c.tz })};
</script>
<script src="../prayer.js?v=${ASSET_V}" defer></script>
</body>
</html>
`;
}

function indexPage() {
  const url = `${SITE}/prayer/`;
  const title = 'مواقيت الصلاة في مدن مصر — قبلة المسلم';
  const desc = 'مواقيت الصلاة اليوم في عشرين مدينة مصرية: القاهرة والإسكندرية والجيزة وأسيوط وأسوان وغيرها، بتوقيت كل مدينة، مع التاريخ الهجري واتجاه القبلة.';
  const cards = CITIES.map(c => `<a class="city" href="${c.slug}/"><strong>${c.name}</strong><span>القبلة ${ar(Math.round(qibla(c.lat, c.lng)))}° • ${ar(toKaabaKm(c))} كم للكعبة</span></a>`).join('\n      ');
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<meta name="theme-color" content="#05060a">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2305060a'/%3E%3Cpath d='M22 8a9 9 0 1 0 0 16 8 8 0 1 1 0-16z' fill='%23e8cd85'/%3E%3C/svg%3E">
<meta property="og:type" content="website">
<meta property="og:locale" content="ar_EG">
<meta property="og:site_name" content="قبلة المسلم">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<link rel="stylesheet" href="prayer.css?v=${ASSET_V}">
</head>
<body>
<header class="bar">
  <div class="wrap">
    <a class="brand" href="../"><b>قبلة</b> المسلم</a>
    <nav><a href="../">الرئيسية</a></nav>
  </div>
</header>
<main>
  <section class="hero">
    <div class="wrap">
      <h1>مواقيت الصلاة في <span>مدن مصر</span></h1>
      <p class="sub">اختار مدينتك تشوف مواقيت اليوم فيها، والتاريخ الهجري، واتجاه القبلة بالدرجات.</p>
    </div>
  </section>
  <section class="wrap">
    <div class="citygrid">
      ${cards}
    </div>
  </section>
  <section class="prose wrap">
    <h2>عن المواقيت</h2>
    <p>كل صفحة بتتحسب في متصفحك من إحداثيات المدينة نفسها، بطريقة الهيئة المصرية العامة للمساحة، وعصر مذهب الشافعي، من غير سيرفر ومن غير مفتاح API. الصفحات بتعرض مواقيت اليوم بتوقيت مصر الرسمي، ومتظبطة مع التوقيت الصيفي.</p>
    <p>اختار المدينة من القايمة فوق، أو حمّل تطبيق قبلة المسلم لو عايز تنبيه قبل كل صلاة واتجاه قبلة بالبوصلة.</p>
  </section>
</main>
<footer>
  <div class="wrap">
    <div class="links">
      <a href="../">قبلة المسلم</a>
      <a href="../privacy.html">سياسة الخصوصية</a>
      <a href="https://qiblamuslim.blogspot.com">موقع التطبيق</a>
      <a href="https://github.com/deebhub/Qibla-Muslim">المستودع على جيت هاب</a>
    </div>
    <p class="copy">© 2026 Deeb Hub — قبلة المسلم. صُنع لخدمة المسلمين.</p>
  </div>
</footer>
</body>
</html>
`;
}

function sitemap() {
  const urls = [`${SITE}/`, `${SITE}/privacy.html`, `${SITE}/prayer/`, ...CITIES.map(c => `${SITE}/prayer/${c.slug}/`)];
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
fs.writeFileSync(path.join(OUT, 'index.html'), indexPage());
for (const city of CITIES) {
  const dir = path.join(OUT, city.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(city));
}
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), sitemap());
console.log('built', CITIES.length, 'cities:', CITIES.map(c => c.slug).join(', '));
