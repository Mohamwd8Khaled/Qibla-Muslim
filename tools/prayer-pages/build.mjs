/* مولد صفحات مواقيت الصلاة.
   لإضافة مدينة: ضيف صف في CITIES وشغّل `node build.mjs`.
   كل صفحة بتتولد من نفس القالب، والفرق بينها بيانات المدينة بس. */
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://deebhub.github.io/Qibla-Muslim';
const ASSET_V = '4';
const DL_URL = 'https://github.com/deebhub/Qibla-Muslim/releases/latest/download/com.deebhub.qiblamuslim';
/* شريط تحميل التطبيق: سطر واحد وزر واحد، أعلى كل صفحة وفي آخرها */
const ctaBar = () => `<a class="dlbar" href="${DL_URL}" rel="nofollow">
  <span class="t">مجاني · بدون إنترنت · بدون إعلانات · متكامل</span>
  <span class="b">حمّل التطبيق ⬇</span>
</a>`;
const ctaEnd = () => `<section class="wrap dlend">
  <div class="dlcard">
    <span class="t">مجاني · بدون إنترنت · بدون إعلانات · متكامل</span>
    <a class="btn" href="${DL_URL}" rel="nofollow">حمّل تطبيق قبلة المسلم</a>
  </div>
</section>`;
const OUT = new URL('../../docs/prayer/', import.meta.url).pathname;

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
<link rel="stylesheet" href="../print.css?v=${ASSET_V}" media="print">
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
${ctaBar()}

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

  <section class="prose wrap">
    <h2>مواقيت الصلاة في ${c.name} شهر بشهر</h2>
    <p>جدول الشهر كامل — كل يوم بمواقيته الست — جاهز للطباعة أو الحفظ PDF من غير ما تحتاج أي حاجة تانية:</p>
    <div class="chips">${monthChips(c)}</div>
    <p class="related">السنة كاملة وإمساكية رمضان:</p>
    <div class="chips">${yearChips()}<a href="../../ramadan/1448/${c.slug}/">إمساكية رمضان ١٤٤٨ في ${c.name}</a></div>
  </section>
</main>
${ctaEnd()}

<footer>
  <div class="wrap">
    <div class="links">
      <a href="../../">قبلة المسلم</a>
      <a href="../">مواقيت الصلاة في مدن مصر</a>
      <a href="../../qibla/">اتجاه القبلة</a>
      <a href="../../adhkar/">الأذكار</a>
      <a href="../../names/">أسماء الله الحسنى</a>
      <a href="../../events/">المناسبات</a>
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
${ctaBar()}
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
    <h2>جداول الشهور وإمساكية رمضان</h2>
    <p>كل مدينة ليها جدول شهري كامل — كل يوم بمواقيته الستة — جاهز للطباعة أو الحفظ PDF، وكمان جدول السنة كاملة وإمساكية رمضان ١٤٤٨:</p>
    <div class="chips">${CITIES.map(c => `<a href="${c.slug}/${ymKey(CUR.y, CUR.m)}/">${c.name} — ${monthNameAr(CUR.m)} ${ar(CUR.y)}</a>`).join('')}</div>
    <div class="chips"><a href="../ramadan/">إمساكية رمضان ١٤٤٨ — كل المدن</a></div>
  </section>

  <section class="prose wrap">
    <h2>عن المواقيت</h2>
    <p>كل صفحة بتتحسب في متصفحك من إحداثيات المدينة نفسها، بطريقة الهيئة المصرية العامة للمساحة، وعصر مذهب الشافعي، من غير سيرفر ومن غير مفتاح API. الصفحات بتعرض مواقيت اليوم بتوقيت مصر الرسمي، ومتظبطة مع التوقيت الصيفي.</p>
    <p>اختار المدينة من القايمة فوق، أو حمّل تطبيق قبلة المسلم لو عايز تنبيه قبل كل صلاة واتجاه قبلة بالبوصلة.</p>
  </section>
</main>
${ctaEnd()}
<footer>
  <div class="wrap">
    <div class="links">
      <a href="../">قبلة المسلم</a>
      <a href="../qibla/">اتجاه القبلة</a>
      <a href="../adhkar/">الأذكار</a>
      <a href="../names/">أسماء الله الحسنى</a>
      <a href="../events/">المناسبات</a>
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

function sitemap(urls) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>\n    <loc>${u}</loc>\n  </url>`).join('\n')}
</urlset>
`;
}

/* ============================================================
   الجداول الشهرية والسنوية، وإمساكية رمضان ١٤٤٨.
   كل المواقيت من نفس المحرك اللي في prayer.js — بدون أي API.
   ============================================================ */
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const engine = require('./prayer.js');

const TZ = 'Africa/Cairo';
const MONTHS_AHEAD = 13;
const RAMADAN_START = { y: 2027, m: 2, d: 8 }; /* البداية المتوقعة — الرسمي بالإعلان */
const RAMADAN_DAYS = 30;

const FMT_YMD = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
function ymdInTZ(date) {
  const g = {};
  FMT_YMD.formatToParts(date).forEach(p => { g[p.type] = p.value; });
  return { y: +g.year, m: +g.month, d: +g.day };
}
const CUR = ymdInTZ(new Date());
const CUR_KEY = `${CUR.y}-${CUR.m}-${CUR.d}`;
const addMonths = (y, m, n) => { const i = y * 12 + (m - 1) + n; return { y: Math.floor(i / 12), m: (i % 12) + 1 }; };
const WINDOW = Array.from({ length: MONTHS_AHEAD }, (_, i) => addMonths(CUR.y, CUR.m, i));
const WIN_YEARS = [...new Set(WINDOW.map(w => w.y))];
const ymKey = (y, m) => `${y}-${String(m).padStart(2, '0')}`;
const WINSET = new Set(WINDOW.map(w => ymKey(w.y, w.m)));

const utcDay = (y, m, d) => new Date(Date.UTC(y, m - 1, d));

/* فورماتير متخزّن مرة واحدة — إنشاء Intl.DateTimeFormat هو أغلى جزء */
const FMT = {
  t: new Intl.DateTimeFormat('ar-EG', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: true }),
  w: new Intl.DateTimeFormat('ar-EG', { timeZone: TZ, weekday: 'long' }),
  hdm: new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura', { timeZone: TZ, day: 'numeric', month: 'long' }),
  hfull: new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura', { timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric' }),
  mon: new Intl.DateTimeFormat('ar-EG', { timeZone: TZ, month: 'long' }),
  off: new Intl.DateTimeFormat('en-GB', { timeZone: TZ, timeZoneName: 'longOffset' }),
  hm: new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false })
};
const fmtT = d => FMT.t.format(d);
const fmtW = d => FMT.w.format(d);
const fmtHijDM = d => FMT.hdm.format(d);
const fmtHijFull = d => FMT.hfull.format(d);
const MONTH_NAMES = Array.from({ length: 12 }, (_, i) => FMT.mon.format(utcDay(2027, i + 1, 15)));
const monthNameAr = m => MONTH_NAMES[m - 1];
const offsetLabel = d => FMT.off.format(d).replace(/^.*GMT/, 'GMT');
const durMin = mins => mins < 60 ? `${ar(mins)} دقيقة` : `${ar(Math.floor(mins / 60))} س ${ar(mins % 60)} د`;

function dayTimes(city, y, m, d) {
  const base = utcDay(y, m, d);
  const t = engine.dayTimes(base, city);
  return { base, t, imsak: new Date(t.fajr.getTime() - 10 * 60000) };
}
const ROWS_CACHE = new Map();
function monthRows(city, y, m) {
  const ck = `${city.slug}:${y}-${m}`;
  if (ROWS_CACHE.has(ck)) return ROWS_CACHE.get(ck);
  const n = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const rows = [];
  for (let d = 1; d <= n; d++) {
    const { base, t, imsak } = dayTimes(city, y, m, d);
    rows.push({
      d, wd: fmtW(base), hij: fmtHijDM(base), base, imsak,
      fajr: t.fajr, sunrise: t.sunrise, dhuhr: t.dhuhr, asr: t.asr, maghrib: t.maghrib, isha: t.isha,
      isToday: `${y}-${m}-${d}` === CUR_KEY
    });
  }
  ROWS_CACHE.set(ck, rows);
  return rows;
}
/* تغييرات التوقيت الصيفي داخل الشهر، من بيانات المنطقة الزمنية نفسها */
function dstChanges(y, m) {
  const n = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const out = [];
  for (let d = 1; d < n; d++) {
    const a = offsetLabel(utcDay(y, m, d)), b = offsetLabel(utcDay(y, m, d + 1));
    if (a !== b) out.push({ d: d + 1, from: a, to: b });
  }
  return out;
}
function dstSentence(y, m) {
  const ch = dstChanges(y, m);
  if (!ch.length) return '';
  return ch.map(c => ` ويوم ${ar(c.d)} ${monthNameAr(m)} الساعة بتتغير (${c.from} ← ${c.to})، فالمواقيت من اليوم ده بتتحرك ساعة.`).join('');
}
const diffMin = (a, b) => Math.round((a - b) / 60000);
const clockDiff = (a, b) => Math.abs(localMin(a) - localMin(b)); /* فرق الساعة على الساعة، مش بين لحظتين */
const span2 = (first, last) => { const lo = localMin(first) <= localMin(last) ? first : last, hi = lo === first ? last : first; const a = fmtT(lo), b = fmtT(hi); return a === b ? a : `${a} – ${b}`; };
const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2305060a'/%3E%3Cpath d='M22 8a9 9 0 1 0 0 16 8 8 0 1 1 0-16z' fill='%23e8cd85'/%3E%3C/svg%3E";

/* قالب الصفحات الجديدة (جداول + إمساكية)، بنفس هوية صفحات المدن */
function shell({ title, desc, url, cssBase, root, prayer, ramadan, body, ld = [] }) {
  const ldHtml = ld.map(o => `<script type="application/ld+json">\n${JSON.stringify(o)}\n</script>`).join('\n');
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
<link rel="icon" type="image/svg+xml" href="${FAVICON}">
<meta property="og:type" content="website">
<meta property="og:locale" content="ar_EG">
<meta property="og:site_name" content="قبلة المسلم">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<link rel="stylesheet" href="${cssBase}prayer.css?v=${ASSET_V}">
<link rel="stylesheet" href="${cssBase}print.css?v=${ASSET_V}" media="print">
${ldHtml}
</head>
<body>
<header class="bar">
  <div class="wrap">
    <a class="brand" href="${root}"><b>قبلة</b> المسلم</a>
    <nav>
      <a href="${prayer}">مدن مصر</a>
      <a href="${ramadan}">رمضان ١٤٤٨</a>
      <a href="${root}">الرئيسية</a>
    </nav>
  </div>
</header>
${ctaBar()}
<main>
${body}
</main>
${ctaEnd()}
<footer>
  <div class="wrap">
    <div class="links">
      <a href="${root}">قبلة المسلم</a>
      <a href="${prayer}">مواقيت الصلاة في مدن مصر</a>
      <a href="${ramadan}">إمساكية رمضان ١٤٤٨</a>
      <a href="${root}qibla/">اتجاه القبلة</a>
      <a href="${root}adhkar/">الأذكار</a>
      <a href="${root}names/">أسماء الله الحسنى</a>
      <a href="${root}events/">المناسبات</a>
      <a href="${root}privacy.html">سياسة الخصوصية</a>
      <a href="https://qiblamuslim.blogspot.com">موقع التطبيق</a>
    </div>
    <p class="copy">© 2026 Deeb Hub — قبلة المسلم. صُنع لخدمة المسلمين.</p>
  </div>
</footer>
</body>
</html>
`;
}

const faqHtml = items => `<div class="faq">${items.map(i => `<h3>${i.q}</h3>\n<p>${i.a}</p>`).join('\n')}</div>`;
const faqLd = items => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: items.map(i => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } }))
});
const crumbsLd = items => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.n, item: it.u }))
});
const printFoot = c => `<p class="print-only print-foot">قبلة المسلم · deebhub.github.io/Qibla-Muslim · حساب فلكي من إحداثيات ${c.name} (${c.latText}° شمال، ${c.lngText}° شرق) · طريقة الهيئة المصرية العامة للمساحة · العصر على مذهب الشافعي</p>`;
const monthChips = (skip, pre = '') => WINDOW.filter(w => ymKey(w.y, w.m) !== skip).map(w => `<a href="${pre}${ymKey(w.y, w.m)}/">${monthNameAr(w.m)} ${ar(w.y)}</a>`).join('');
const yearChips = (pre = '') => WIN_YEARS.map(y => `<a href="${pre}${y}/">${ar(y)}</a>`).join('');
const printBtn = () => `<div class="tools-row print-hide"><button class="btn-sm" type="button" onclick="window.print()">🖨️ اطبع / احفظ PDF</button></div>`;
function monthPage(c, w) {
  const { y, m } = w;
  const rows = monthRows(c, y, m);
  const mName = monthNameAr(m), yAr = ar(y), ym = ymKey(y, m);
  const url = `${SITE}/prayer/${c.slug}/${ym}/`;
  const title = `مواقيت الصلاة في ${c.name} — ${mName} ${yAr}`;
  const desc = `جدول مواقيت الصلاة في ${c.name} لشهر ${mName} ${ar(y)}: الفجر والشروق والظهر والعصر والمغرب والعشاء لكل يوم، بتوقيت مصر الرسمي، محسوبة فلكياً من إحداثيات ${c.name} بطريقة الهيئة المصرية العامة للمساحة، وجاهزة للطباعة أو الحفظ PDF.`;
  const isCur = y === CUR.y && m === CUR.m;
  const first = rows[0], last = rows[rows.length - 1];
  const offset = offsetLabel(first.base);
  const dst = dstSentence(y, m).trim();
  const dstInline = dst ? ' ' + dst : '';
  const fajrShift = clockDiff(last.fajr, first.fajr);
  const ishaShift = clockDiff(last.isha, first.isha);
  const prev = addMonths(y, m, -1), next = addMonths(y, m, 1);
  const prevOk = WINSET.has(ymKey(prev.y, prev.m)), nextOk = WINSET.has(ymKey(next.y, next.m));

  const faq = [
    { q: `إيه وقت الصلاة في ${c.name} في ${mName} ${yAr}؟`,
      a: `الفجر أول الشهر ${fmtT(first.fajr)} وآخر الشهر ${fmtT(last.fajr)}، والظهر ${span2(first.dhuhr, last.dhuhr)}، والعشاء ${fmtT(first.isha)} إلى ${fmtT(last.isha)}. الجدول فوق فيه المواقيت الستة لكل يوم في الشهر.` },
    { q: `هل مواقيت الصلاة في ${c.name} بتتغير خلال الشهر؟`,
      a: `أيوه. الفجر بيتحرك ${ar(fajrShift)} دقيقة والعشاء ${ar(ishaShift)} دقيقة بين أول الشهر وآخره، لأن وقت كل منهما بيتحدد بميل الشمس، وميل الشمس بيتغير يوم بيوم. الظهر بيتغير دقايق قليلة، والمغرب بيتحرك في الاتجاه المعاكس للفجر.` },
    { q: `متى العصر في ${c.name}؟`,
      a: `في ${mName} ${yAr} العصر بيبدأ ${fmtT(first.asr)} في أول الشهر ويوصل ${fmtT(last.asr)} في آخره، على مذهب الشافعي: وقته لما يبقى ظل الشيء قدّه.` },
    { q: `المواقيت دي بتوقيت إيه؟`,
      a: `بتوقيت مصر الرسمي (${offset}).${dst || ' ومفيش تغيير في الساعة خلال الشهر ده.'}` }
  ];

  const rowHtml = rows.map(r => `<tr${r.isToday ? ' class="today"' : ''}><td class="day">${r.wd}</td><td class="date">${ar(r.d)}</td><td class="hij">${r.hij}</td><td data-label="الفجر">${fmtT(r.fajr)}</td><td data-label="الشروق">${fmtT(r.sunrise)}</td><td data-label="الظهر">${fmtT(r.dhuhr)}</td><td data-label="العصر">${fmtT(r.asr)}</td><td data-label="المغرب">${fmtT(r.maghrib)}</td><td data-label="العشاء">${fmtT(r.isha)}</td></tr>`).join('\n        ');

  const todayBlock = isCur ? `
  <section class="wrap sec print-hide">
    <h2 class="sec">أوقات الصلاة اليوم في ${c.name}</h2>
    <p class="sub2">مواقيت النهارده ${fmtW(utcDay(CUR.y, CUR.m, CUR.d))} ${ar(CUR.d)} ${monthNameAr(CUR.m)} ${ar(CUR.y)}، بتوقيت ${c.name}، مع العدّاد للصلاة القادمة.</p>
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
  </section>` : `
  <section class="wrap sec print-hide">
    <h2 class="sec">أوقات الصلاة اليوم في ${c.name}</h2>
    <p>الشهر ده مش الشهر الحالي، فمواقيت النهارده مش في الجدول فوق. مواقيت اليوم الحالي مع العدّاد موجودة في <a href="../">صفحة ${c.name}</a>، وجدول الشهر الحالي هو <a href="../${ymKey(CUR.y, CUR.m)}/">${monthNameAr(CUR.m)} ${ar(CUR.y)}</a>.</p>
  </section>`;

  const body = `
  <section class="hero">
    <div class="wrap">
      <h1>مواقيت الصلاة في <span>${c.name}</span> — ${mName} ${yAr}</h1>
      <p class="sub">الشهر كامل: كل يوم بمواقيته الستة، بتوقيت مصر الرسمي، محسوبة فلكياً من إحداثيات ${c.name}.</p>
      <div class="dates"><b>${ar(rows.length)} يوم</b><span aria-hidden="true">•</span><b>من ${fmtHijFull(first.base)}</b><span aria-hidden="true">•</span><b>إلى ${fmtHijFull(last.base)}</b></div>
      ${printBtn()}
    </div>
  </section>

  <section class="wrap sec">
    <h2 class="sec">جدول مواقيت الصلاة في ${c.name} لشهر ${mName} ${yAr}</h2>
    <p class="sub2">كل المواقيت بتوقيت مصر الرسمي (${offset}).${dstInline}</p>
    <div class="tblwrap">
      <table class="mt">
        <caption>مواقيت الصلاة في ${c.name} — ${mName} ${yAr}</caption>
        <colgroup><col style="width:13%"><col style="width:7%"><col style="width:20%"><col span="6" style="width:10%"></colgroup>
        <thead><tr><th>اليوم</th><th>التاريخ</th><th>هجري</th><th>الفجر</th><th>الشروق</th><th>الظهر</th><th>العصر</th><th>المغرب</th><th>العشاء</th></tr></thead>
        <tbody>
        ${rowHtml}
        </tbody>
      </table>
    </div>
    <p class="note">الطريقة: الهيئة المصرية العامة للمساحة (الفجر عند ١٩٫٥° والعشاء عند ١٧٫٥° تحت الأفق)، والعصر على مذهب الشافعي. الحساب فلكي وبيتم في متصفحك من إحداثيات ${c.name}، بدون سيرفر وبدون مفتاح API.</p>
    ${printFoot(c)}
    <div class="chips print-hide">
      ${prevOk ? `<a href="../${ymKey(prev.y, prev.m)}/">← ${monthNameAr(prev.m)} ${ar(prev.y)}</a>` : ''}
      ${nextOk ? `<a href="../${ymKey(next.y, next.m)}/">${monthNameAr(next.m)} ${ar(next.y)} →</a>` : ''}
      <a href="../${y}/">سنة ${yAr} كاملة</a>
      <a href="../">مواقيت اليوم في ${c.name}</a>
    </div>
  </section>
${todayBlock}

  <section class="wrap sec print-hide">
    <h2 class="sec">متى العصر في ${c.name}؟</h2>
    <p>العصر في ${c.name} خلال ${mName} ${yAr} بيبدأ ${fmtT(first.asr)} في أول الشهر ويوصل ${fmtT(last.asr)} في آخره. الفرق بينهم ${durMin(clockDiff(last.asr, first.asr))}، لأن وقت العصر بيتحدد من طول ظل الشيء، والظل بيتغير مع ميل الشمس يوم بيوم.</p>
    <p>والوقت محسوب على مذهب الشافعي: العصر بيدخل لما يبقى ظل الشيء قدّه بعد الزوال، من غير أي زيادة احتياطية. لو مسجدك بيضيف دقيقتين أو تلاتة احتياطاً، هتلاقي فرق بسيط، وده مش خطأ في الحساب.</p>
  </section>

  <section class="wrap sec print-hide">
    <h2 class="sec">أسئلة شائعة عن مواقيت الصلاة في ${c.name}</h2>
    ${faqHtml(faq)}
  </section>

  <section class="wrap sec print-hide">
    <h2 class="sec">شهور وسنوات تانية</h2>
    <p class="sub2">جداول الشهور الجاية لـ${c.name}، والسنة كاملة، وإمساكية رمضان:</p>
    <div class="chips">${monthChips(ym, '../')}</div>
    <div class="chips">${yearChips('../')}${m === 2 && y === 2027 ? `<a href="../../../ramadan/1448/${c.slug}/">إمساكية رمضان ١٤٤٨ في ${c.name}</a>` : `<a href="../../../ramadan/1448/${c.slug}/">إمساكية رمضان ١٤٤٨</a>`}</div>
  </section>
${isCur ? `<script>\nwindow.CITY = ${JSON.stringify({ name: c.name, slug: c.slug, lat: c.lat, lng: c.lng, tz: c.tz })};\n</script>\n<script src="../../prayer.js?v=${ASSET_V}" defer></script>` : ''}`;

  const ld = [
    crumbsLd([
      { n: 'قبلة المسلم', u: `${SITE}/` },
      { n: 'مواقيت الصلاة في مدن مصر', u: `${SITE}/prayer/` },
      { n: `مواقيت الصلاة في ${c.name}`, u: `${SITE}/prayer/${c.slug}/` },
      { n: `${mName} ${yAr}`, u: url }
    ]),
    {
      '@context': 'https://schema.org', '@type': 'Dataset',
      name: `مواقيت الصلاة في ${c.name} — ${mName} ${ar(y)}`,
      description: `جدول يومي لمواقيت الصلاة الستة في ${c.name} لشهر ${mName} ${ar(y)}، بتوقيت مصر، محسوب فلكياً بطريقة الهيئة المصرية العامة للمساحة.`,
      url, inLanguage: 'ar', isAccessibleForFree: true,
      temporalCoverage: `${y}-${String(m).padStart(2, '0')}`,
      spatialCoverage: { '@type': 'Place', name: `${c.name}، مصر`, geo: { '@type': 'GeoCoordinates', latitude: c.lat, longitude: c.lng } },
      variableMeasured: ['الفجر', 'الشروق', 'الظهر', 'العصر', 'المغرب', 'العشاء'],
      creator: { '@type': 'Organization', name: 'قبلة المسلم', url: `${SITE}/` }
    },
    faqLd(faq)
  ];
  return shell({
    title, desc, url, cssBase: '../../', root: '../../../', prayer: '../../', ramadan: '../../../ramadan/',
    body, ld
  });
}
const localMin = d => {
  const g = {};
  FMT.hm.formatToParts(d).forEach(p => { g[p.type] = p.value; });
  return (+g.hour % 24) * 60 + +g.minute;
};

function yearPage(c, y) {
  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  const data = months.map(m => {
    const rows = monthRows(c, y, m);
    return { m, rows, first: rows[0], last: rows[rows.length - 1] };
  });
  const url = `${SITE}/prayer/${c.slug}/${y}/`;
  const yAr = ar(y);
  const title = `مواقيت الصلاة في ${c.name} — ${yAr}`;
  const desc = `جدول مواقيت الصلاة في ${c.name} لسنة ${y} كاملة، شهر بشهر: الفجر والظهر والعصر والمغرب والعشاء، بتوقيت مصر الرسمي، مع رابط الجدول اليومي لكل شهر، وإمكانية الطباعة.`;
  const linkable = data.filter(d => WINSET.has(ymKey(y, d.m)));

  let asrMin = null, asrMax = null;
  data.forEach(d => d.rows.forEach(r => {
    const v = localMin(r.asr);
    if (!asrMin || v < asrMin.v) asrMin = { v, m: d.m, t: fmtT(r.asr) };
    if (!asrMax || v > asrMax.v) asrMax = { v, m: d.m, t: fmtT(r.asr) };
  }));

  const faq = [
    { q: `إيه مواقيت الصلاة في ${c.name} على مدار سنة ${yAr}؟`,
      a: `الفجر بيتحرك بين ${fmtT(data.reduce((a, d) => localMin(d.first.fajr) < localMin(a) ? d.first.fajr : a, data[0].first.fajr))} و${fmtT(data.reduce((a, d) => localMin(d.first.fajr) > localMin(a) ? d.first.fajr : a, data[0].first.fajr))} على مدار السنة، والعشاء بين ${fmtT(data.reduce((a, d) => localMin(d.first.isha) < localMin(a) ? d.first.isha : a, data[0].first.isha))} و${fmtT(data.reduce((a, d) => localMin(d.first.isha) > localMin(a) ? d.first.isha : a, data[0].first.isha))}. الجدول فوق بيعرض أقرب وأبعد وقت في كل شهر، والجدول اليومي الكامل لكل شهر في صفحته.` },
    { q: `متى العصر في ${c.name} خلال السنة؟`,
      a: `أبعد وقت للعصر هو ${asrMax.t} (في ${monthNameAr(asrMax.m)})، وأقرب وقت ${asrMin.t} (في ${monthNameAr(asrMin.m)}). الفرق بيرجع لميل الشمس: كل ما الشمس تبقى أعلى في السما، الظل بيطول بسرعة أكبر والعصر بيدخل أبدر.` },
    { q: `هل المواقيت بتتغير مع التوقيت الصيفي؟`,
      a: `أيوه. مصر بترجع للتوقيت الصيفي في آخر جمعة من أبريل وترجع للتوقيت الشتوي في آخر خميس من أكتوبر، والساعة بتتقدم أو تتأخر ساعة، فالمواقيت المعروضة بتتحرك معاها. الحساب نفسه ثابت، اللي بيتغير هو التوقيت اللي بيتعرض بيه.` }
  ];

  const rowsHtml = data.map(d => {
    const has = WINSET.has(ymKey(y, d.m));
    return `<tr${d.m === CUR.m && y === CUR.y ? ' class="today"' : ''}><td class="day">${monthNameAr(d.m)}</td><td data-label="الفجر">${span2(d.first.fajr, d.last.fajr)}</td><td data-label="الظهر">${span2(d.first.dhuhr, d.last.dhuhr)}</td><td data-label="العصر">${span2(d.first.asr, d.last.asr)}</td><td data-label="المغرب">${span2(d.first.maghrib, d.last.maghrib)}</td><td data-label="العشاء">${span2(d.first.isha, d.last.isha)}</td><td class="lk">${has ? `<a href="../${ymKey(y, d.m)}/">الجدول</a>` : '—'}</td></tr>`;
  }).join('\n        ');

  const body = `
  <section class="hero">
    <div class="wrap">
      <h1>مواقيت الصلاة في <span>${c.name}</span> — ${yAr}</h1>
      <p class="sub">السنة كاملة، شهر بشهر: أول وآخر يوم في كل شهر، مع الجدول اليومي لكل شهر.</p>
      <div class="dates"><b>${ar(12)} شهر</b><span aria-hidden="true">•</span><b>${fmtHijFull(utcDay(y, 1, 1))}</b><span aria-hidden="true">•</span><b>${fmtHijFull(utcDay(y, 12, 31))}</b></div>
      ${printBtn()}
    </div>
  </section>

  <section class="wrap sec">
    <h2 class="sec">جدول مواقيت الصلاة في ${c.name} سنة ${yAr}</h2>
    <p class="sub2">كل خلية فيها أقرب وقت وأبعد وقت للصلاة خلال الشهر، بتوقيت مصر الرسمي (${offsetLabel(utcDay(y, 6, 1))}). الشهور اللي فيها تغيير توقيت (أبريل وأكتوبر) المواقيت بتتحرك فيها ساعة، فالمدى بيبان أوسع.</p>
    <div class="tblwrap">
      <table class="mt mt-year">
        <caption>مواقيت الصلاة في ${c.name} — ${yAr} (المدى خلال كل شهر)</caption>
        <colgroup><col style="width:12%"><col span="5" style="width:15.5%"><col style="width:10%"></colgroup>
        <thead><tr><th>الشهر</th><th>الفجر</th><th>الظهر</th><th>العصر</th><th>المغرب</th><th>العشاء</th><th>اليومي</th></tr></thead>
        <tbody>
        ${rowsHtml}
        </tbody>
      </table>
    </div>
    <p class="note">الطريقة: الهيئة المصرية العامة للمساحة، والعصر على مذهب الشافعي.${linkable.length < 12 ? ` الجدول اليومي متاح للشهور من ${monthNameAr(linkable[0].m)} ${yAr} لـ${monthNameAr(linkable[linkable.length - 1].m)} ${yAr}.` : ''}</p>
    ${printFoot(c)}
  </section>

  <section class="wrap sec print-hide">
    <h2 class="sec">متى العصر في ${c.name} خلال السنة؟</h2>
    <p>على مدار ${yAr}، أبعد وقت للعصر في ${c.name} هو ${asrMax.t} في ${monthNameAr(asrMax.m)}، وأقرب وقت هو ${asrMin.t} في ${monthNameAr(asrMin.m)}. الفرق ${durMin(asrMax.v - asrMin.v)}، وهو فرق طبيعي في حساب العصر لأن وقته مربوط بطول الظل.</p>
    <p>العشاء كذلك بيتحرك على مدار السنة بين ${fmtT(data.reduce((a, d) => localMin(d.first.isha) < localMin(a) ? d.first.isha : a, data[0].first.isha))} و${fmtT(data.reduce((a, d) => localMin(d.first.isha) > localMin(a) ? d.first.isha : a, data[0].first.isha))}، والفجر بين ${fmtT(data.reduce((a, d) => localMin(d.first.fajr) < localMin(a) ? d.first.fajr : a, data[0].first.fajr))} و${fmtT(data.reduce((a, d) => localMin(d.first.fajr) > localMin(a) ? d.first.fajr : a, data[0].first.fajr))}.</p>
  </section>

  <section class="wrap sec print-hide">
    <h2 class="sec">أسئلة شائعة عن مواقيت الصلاة في ${c.name} سنة ${yAr}</h2>
    ${faqHtml(faq)}
  </section>

  <section class="wrap sec print-hide">
    <h2 class="sec">روابط سريعة</h2>
    <div class="chips">${linkable.map(d => `<a href="../${ymKey(y, d.m)}/">${monthNameAr(d.m)} ${yAr}</a>`).join('')}<a href="../">مواقيت اليوم في ${c.name}</a>${WIN_YEARS.filter(v => v !== y).map(v => `<a href="../${v}/">${ar(v)}</a>`).join('')}<a href="../../../ramadan/1448/${c.slug}/">إمساكية رمضان ١٤٤٨</a></div>
  </section>`;

  const ld = [
    crumbsLd([
      { n: 'قبلة المسلم', u: `${SITE}/` },
      { n: 'مواقيت الصلاة في مدن مصر', u: `${SITE}/prayer/` },
      { n: `مواقيت الصلاة في ${c.name}`, u: `${SITE}/prayer/${c.slug}/` },
      { n: `${yAr}`, u: url }
    ]),
    {
      '@context': 'https://schema.org', '@type': 'Dataset',
      name: `مواقيت الصلاة في ${c.name} — ${ar(y)}`,
      description: `جدول سنوي لمواقيت الصلاة في ${c.name} سنة ${ar(y)}، شهر بشهر، بتوقيت مصر، محسوب فلكياً بطريقة الهيئة المصرية العامة للمساحة.`,
      url, inLanguage: 'ar', isAccessibleForFree: true,
      temporalCoverage: `${y}`,
      spatialCoverage: { '@type': 'Place', name: `${c.name}، مصر`, geo: { '@type': 'GeoCoordinates', latitude: c.lat, longitude: c.lng } },
      variableMeasured: ['الفجر', 'الشروق', 'الظهر', 'العصر', 'المغرب', 'العشاء'],
      creator: { '@type': 'Organization', name: 'قبلة المسلم', url: `${SITE}/` }
    },
    faqLd(faq)
  ];
  return shell({
    title, desc, url, cssBase: '../../', root: '../../../', prayer: '../../', ramadan: '../../../ramadan/',
    body, ld
  });
}
/* ---------------- إمساكية رمضان ١٤٤٨ ---------------- */
const RAM_START_UTC = Date.UTC(RAMADAN_START.y, RAMADAN_START.m - 1, RAMADAN_START.d);
const RAM_START_LABEL = 'الاثنين ٨ فبراير ٢٠٢٧';

function ramadanDays(city) {
  const days = [];
  for (let i = 0; i < RAMADAN_DAYS; i++) {
    const base0 = new Date(RAM_START_UTC + i * 86400000);
    const { base, t, imsak } = dayTimes(city, base0.getUTCFullYear(), base0.getUTCMonth() + 1, base0.getUTCDate());
    days.push({
      n: i + 1, base, imsak, fajr: t.fajr, maghrib: t.maghrib, isha: t.isha,
      hij: fmtHijDM(base), conditional: i === RAMADAN_DAYS - 1,
      fast: diffMin(t.maghrib, imsak)
    });
  }
  return days;
}

function ramadanHub() {
  const url = `${SITE}/ramadan/`;
  const title = 'إمساكية رمضان ١٤٤٨ (٢٠٢٧) — مواعيد السحور والإفطار في مدن مصر';
  const desc = 'إمساكية رمضان ١٤٤٨ لمدن مصر: مواعيد السحور والإمساك والإفطار لكل مدينة، محسوبة فلكياً من إحداثيات كل مدينة. البداية متوقعة ٨ فبراير ٢٠٢٧ وتتأكد بالإعلان الرسمي.';
  const rows = CITIES.map(c => {
    const d = ramadanDays(c)[0];
    return { c, d };
  });
  const faq = [
    { q: 'إمتى يبدأ رمضان ١٤٤٨؟',
      a: `الحساب الفلكي بيحط ١ رمضان ١٤٤٨ يوم ${RAM_START_LABEL}، وده تاريخ متوقع مش نهائي. البداية الرسمية في مصر بتتعلن من دار الإفتاء المصرية بعد رؤية الهلال، وممكن تيجي يوم قبل أو يوم بعد. الجداول هنا مبنية على التاريخ المتوقع، ولو الإعلان طلع يوم مختلف بتتحدّث.` },
    { q: 'إيه الفرق بين الإمساك والفجر؟',
      a: 'الإمساك هو الوقت اللي بيمسك فيه الصايم عن الأكل والشرب، وبنحسبه هنا عشر دقايق قبل الفجر احتياطاً. الفجر هو بداية وقت الصيام شرعاً، وهو مكتوب في عمود لوحده في كل إمساكية.' },
    { q: 'هل الإمساكية بتختلف من مدينة لمدينة؟',
      a: 'أيوه. الفجر والمغرب بيتحسبوا من إحداثيات كل مدينة، فالفرق بين القاهرة وأسوان في نفس اليوم ممكن يوصل ربع ساعة تقريباً.' },
    { q: 'إمساكية رمضان ١٤٤٨ معمولة إزاي؟',
      a: 'بنحسب مواقيت الفجر والمغرب فلكياً من خط عرض وخط طول كل مدينة، بطريقة الهيئة المصرية العامة للمساحة، وبنطرح عشر دقايق قبل الفجر للإمساك. مفيش أي بيانات منشورة بالنسخ ولا API، الحساب بيتم بنفس المحرك اللي في صفحات مواقيت الصلاة.' }
  ];
  const rowsHtml = rows.map(({ c, d }) => `<tr><td class="day"><a href="1448/${c.slug}/">${c.name}</a></td><td>${fmtT(d.imsak)}</td><td>${fmtT(d.fajr)}</td><td>${fmtT(d.maghrib)}</td><td>${durMin(d.fast)}</td></tr>`).join('\n        ');
  const body = `
  <section class="hero">
    <div class="wrap">
      <h1>إمساكية <span>رمضان ١٤٤٨</span></h1>
      <p class="sub">مواعيد السحور والإمساك والإفطار لكل مدينة مصرية، شهر رمضان كامل على صفحة واحدة.</p>
      <div class="dates"><b>١ رمضان ١٤٤٨ ≈ ${RAM_START_LABEL}</b><span aria-hidden="true">•</span><b>٢٩ أو ٣٠ يوم</b></div>
    </div>
  </section>

  <section class="wrap sec">
    <div class="warn">
      <b>التاريخ متوقع</b>
      <p>١ رمضان ١٤٤٨ متوقع يوم ${RAM_START_LABEL} حسب الحساب الفلكي. البداية الرسمية بتتعلن من دار الإفتاء المصرية بعد رؤية الهلال، وممكن تتقدم أو تتأخر يوم. لو الإعلان الرسمي طلع يوم مختلف، كل التواريخ في الصفحات دي بتتزح يوم كامل، والمواقيت بتتحدّث معاها.</p>
    </div>
  </section>

  <section class="wrap sec">
    <h2 class="sec">أول يوم في رمضان ١٤٤٨ لكل مدينة</h2>
    <p class="sub2">السحور (الإمساك) والفجر والإفطار (المغرب) في أول يوم متوقع، وطول الصيام من الإمساك للمغرب.</p>
    <div class="tblwrap">
      <table class="mt">
        <caption>إمساكية أول يوم — رمضان ١٤٤٨ (متوقع)</caption>
        <thead><tr><th>المدينة</th><th>السحور (الإمساك)</th><th>الفجر</th><th>الإفطار</th><th>مدة الصيام</th></tr></thead>
        <tbody>
        ${rowsHtml}
        </tbody>
      </table>
    </div>
    <p class="note">اختار المدينة من الجدول تشوف الإمساكية كاملة لرمضان كله، يوم بيوم، مع عدّاد للإفطار والسحور.</p>
  </section>

  <section class="wrap sec">
    <h2 class="sec">إمساكية كل مدينة</h2>
    <div class="chips">${CITIES.map(c => `<a href="1448/${c.slug}/">${c.name}</a>`).join('')}</div>
  </section>

  <section class="wrap sec">
    <h2 class="sec">أسئلة شائعة عن إمساكية رمضان ١٤٤٨</h2>
    ${faqHtml(faq)}
  </section>`;
  const ld = [
    crumbsLd([
      { n: 'قبلة المسلم', u: `${SITE}/` },
      { n: 'إمساكية رمضان ١٤٤٨', u: url }
    ]),
    {
      '@context': 'https://schema.org', '@type': 'WebPage',
      name: title, description: desc, url, inLanguage: 'ar',
      isPartOf: { '@type': 'WebSite', name: 'قبلة المسلم', url: `${SITE}/` }
    },
    faqLd(faq)
  ];
  return shell({ title, desc, url, cssBase: '../prayer/', root: '../', prayer: '../prayer/', ramadan: './', body, ld });
}

function ramadanCityPage(c) {
  const days = ramadanDays(c);
  const url = `${SITE}/ramadan/1448/${c.slug}/`;
  const title = `إمساكية رمضان ١٤٤٨ في ${c.name} — السحور والإفطار`;
  const desc = `إمساكية رمضان ١٤٤٨ في ${c.name}: مواعيد السحور والإمساك والفجر والإفطار والمغرب لكل يوم في الشهر، بتوقيت مصر، مع عدّاد للإفطار القادم. البداية متوقعة ٨ فبراير ٢٠٢٧ وتتأكد بالإعلان الرسمي.`;
  const first = days[0], last = days[days.length - 2];
  const fastMin = Math.min(...days.map(d => d.fast)), fastMax = Math.max(...days.map(d => d.fast));
  const faq = [
    { q: `إمتى يبدأ رمضان ١٤٤٨ في ${c.name}؟`,
      a: `الحساب الفلكي بيحط ١ رمضان ١٤٤٨ يوم ${RAM_START_LABEL}، وده متوقع مش نهائي. البداية الرسمية بتتعلن من دار الإفتاء المصرية بعد رؤية الهلال، وممكن تتقدم أو تتأخر يوم، وساعتها الإمساكية دي بتتزح يوم كامل.` },
    { q: `إمتى السحور والإفطار في ${c.name} في رمضان ١٤٤٨؟`,
      a: `أول يوم متوقع: الإمساك ${fmtT(first.imsak)}، الفجر ${fmtT(first.fajr)}، والإفطار ${fmtT(first.maghrib)}. آخر يوم: الإمساك ${fmtT(last.imsak)}، الفجر ${fmtT(last.fajr)}، والإفطار ${fmtT(last.maghrib)}. الجدول فوق فيه كل يوم من الشهر.` },
    { q: 'ليه الإمساك قبل الفجر بعشر دقايق؟',
      a: 'عشر دقايق قبل الفجر هي الاحتياط المتعارف عليه في الإمساكيات، عشان الصايم يخلص سحوره قبل ما يدخل الفجر. لو عايز تمسك على الفجر نفسه، وقته مكتوب في عمود الفجر جنب الإمساك.' },
    { q: 'إيه طول الصيام في رمضان ١٤٤٨؟',
      a: `الصيام من الإمساك للمغرب بيتراوح في ${c.name} بين ${durMin(fastMin)} و${durMin(fastMax)} خلال الشهر، حسب موضع الشمس.` }
  ];
  const rowsHtml = days.map(d => `<tr><td class="day">${fmtW(d.base)}</td><td class="hij">${d.conditional ? `${ar(d.n)} رمضان*` : d.hij}</td><td class="date">${ar(d.base.getUTCDate())} ${monthNameAr(d.base.getUTCMonth() + 1)}</td><td data-label="السحور">${fmtT(d.imsak)}</td><td data-label="الفجر">${fmtT(d.fajr)}</td><td data-label="الإفطار">${fmtT(d.maghrib)}</td><td data-label="العشاء">${fmtT(d.isha)}</td><td class="fast" data-label="مدة الصيام">${durMin(d.fast)}</td></tr>`).join('\n        ');

  const ramadanData = {
    name: c.name,
    days: days.map(d => ({
      n: d.n,
      hij: d.conditional ? `${ar(d.n)} رمضان` : d.hij,
      imsak: d.imsak.toISOString(),
      iftar: d.maghrib.toISOString()
    }))
  };

  const body = `
  <section class="hero">
    <div class="wrap">
      <h1>إمساكية رمضان ١٤٤٨ في <span>${c.name}</span></h1>
      <p class="sub">السحور والإمساك والإفطار، يوم بيوم، لشهر رمضان كامل، بتوقيت ${c.name}.</p>
      <div class="dates"><b>١ رمضان ١٤٤٨ ≈ ${RAM_START_LABEL}</b><span aria-hidden="true">•</span><b>${ar(RAMADAN_DAYS)} يوم (٢٩ أو ٣٠ حسب الرؤية)</b></div>
      <div class="cd">
        <span class="lbl">العدّاد</span>
        <span class="big" id="ram-in">—</span>
        <span class="sm" id="ram-kind">—</span>
        <span class="sm" id="ram-at">—</span>
      </div>
      ${printBtn()}
    </div>
  </section>

  <section class="wrap sec">
    <div class="warn">
      <b>التاريخ متوقع</b>
      <p>١ رمضان ١٤٤٨ متوقع يوم ${RAM_START_LABEL} حسب الحساب الفلكي. البداية الرسمية بتتعلن من دار الإفتاء المصرية بعد رؤية الهلال، وممكن تتقدم أو تتأخر يوم. الإمساكية دي مبنية على التاريخ المتوقع، ولو الإعلان الرسمي طلع يوم مختلف بتتزح كل التواريخ يوم كامل. الصف الأخير معروض احتياطاً لأن الشهر ممكن يكون ٢٩ أو ٣٠ يوم.</p>
    </div>
  </section>

  <section class="wrap sec">
    <h2 class="sec">مواعيد السحور والإفطار في ${c.name} — رمضان ١٤٤٨</h2>
    <p class="sub2">الإمساك عشر دقايق قبل الفجر، والإفطار هو المغرب. مدة الصيام محسوبة من الإمساك للمغرب.</p>
    <div class="tblwrap">
      <table class="mt mt-ram">
        <caption>إمساكية رمضان ١٤٤٨ — ${c.name}</caption>
        <colgroup><col style="width:12%"><col style="width:11%"><col style="width:11%"><col span="5" style="width:13.2%"></colgroup>
        <thead><tr><th>اليوم</th><th>رمضان</th><th>الميلادي</th><th>السحور (الإمساك)</th><th>الفجر</th><th>الإفطار</th><th>العشاء</th><th>مدة الصيام</th></tr></thead>
        <tbody>
        ${rowsHtml}
        </tbody>
      </table>
    </div>
    <p class="note">* الصف الأخير احتياطي: رمضان ١٤٤٨ في تقويم أم القرى ٢٩ يوم، والعدد النهائي بيتحدد بالرؤية. الطريقة: الهيئة المصرية العامة للمساحة، والإمساك عشر دقايق قبل الفجر.</p>
    ${printFoot(c)}
  </section>

  <section class="wrap sec print-hide">
    <h2 class="sec">إمتى يبدأ رمضان ١٤٤٨؟</h2>
    <p>الحساب الفلكي بيحط ١ رمضان ١٤٤٨ يوم ${RAM_START_LABEL}، وده تاريخ متوقع. البداية الرسمية في مصر بتتعلن من دار الإفتاء المصرية بعد رؤية الهلال، وممكن تيجي يوم قبل أو يوم بعد. عشان كده بنكتب «متوقع» على التواريخ، وبنبني الإمساكية على التاريخ الفلكي لحد ما يطلع الإعلان الرسمي.</p>
    <p>ولو الإعلان طلع يوم مختلف، كل صف في الجدول بيتزح يوم واحد: اللي مكتوب ١ رمضان يبقى ٢ رمضان، وهكذا. المواقيت نفسها بتتغير بدقايق قليلة بس، لأنها محسوبة من موضع الشمس في ${c.name}.</p>
  </section>

  <section class="wrap sec print-hide">
    <h2 class="sec">أسئلة شائعة عن إمساكية رمضان في ${c.name}</h2>
    ${faqHtml(faq)}
  </section>

  <section class="wrap sec print-hide">
    <h2 class="sec">مدن تانية</h2>
    <div class="chips">${CITIES.filter(o => o.slug !== c.slug).map(o => `<a href="../${o.slug}/">${o.name}</a>`).join('')}<a href="../../">كل المدن</a><a href="../../../prayer/${c.slug}/">مواقيت ${c.name} اليوم</a></div>
  </section>

<script>
window.RAMADAN = ${JSON.stringify(ramadanData)};
</script>
<script src="../../../prayer/prayer.js?v=${ASSET_V}" defer></script>`;

  const ld = [
    crumbsLd([
      { n: 'قبلة المسلم', u: `${SITE}/` },
      { n: 'إمساكية رمضان ١٤٤٨', u: `${SITE}/ramadan/` },
      { n: `${c.name}`, u: url }
    ]),
    {
      '@context': 'https://schema.org', '@type': 'Dataset',
      name: `إمساكية رمضان ١٤٤٨ في ${c.name}`,
      description: `مواعيد السحور والإمساك والإفطار في ${c.name} لشهر رمضان ١٤٤٨ (متوقع من ${RAM_START_LABEL})، محسوبة فلكياً من إحداثيات المدينة.`,
      url, inLanguage: 'ar', isAccessibleForFree: true,
      temporalCoverage: `${RAMADAN_START.y}-${String(RAMADAN_START.m).padStart(2, '0')}/${RAMADAN_START.y}-03`,
      spatialCoverage: { '@type': 'Place', name: `${c.name}، مصر`, geo: { '@type': 'GeoCoordinates', latitude: c.lat, longitude: c.lng } },
      variableMeasured: ['السحور (الإمساك)', 'الفجر', 'المغرب (الإفطار)', 'العشاء'],
      creator: { '@type': 'Organization', name: 'قبلة المسلم', url: `${SITE}/` }
    },
    faqLd(faq)
  ];
  return shell({
    title, desc, url, cssBase: '../../../prayer/', root: '../../../', prayer: '../../../prayer/', ramadan: '../../',
    body, ld
  });
}

/* ---------------- بناء الموقع ---------------- */
const DOCS = new URL('../../docs/', import.meta.url).pathname;
const RAMADAN_OUT = path.join(DOCS, 'ramadan');

fs.mkdirSync(OUT, { recursive: true });
const fonts = fs.readFileSync(new URL('./fonts.css', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('./prayer.css', import.meta.url), 'utf8');
fs.writeFileSync(path.join(OUT, 'prayer.css'), fonts + css);
fs.copyFileSync(new URL('./prayer.js', import.meta.url), path.join(OUT, 'prayer.js'));
fs.copyFileSync(new URL('./print.css', import.meta.url), path.join(OUT, 'print.css'));

const urls = [`${SITE}/`, `${SITE}/privacy.html`, `${SITE}/prayer/`];
fs.writeFileSync(path.join(OUT, 'index.html'), indexPage());
urls.push(...CITIES.map(c => `${SITE}/prayer/${c.slug}/`));

let monthCount = 0, yearCount = 0;
for (const c of CITIES) {
  fs.mkdirSync(path.join(OUT, c.slug), { recursive: true });
  fs.writeFileSync(path.join(OUT, c.slug, 'index.html'), page(c));
  for (const w of WINDOW) {
    const dir = path.join(OUT, c.slug, ymKey(w.y, w.m));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), monthPage(c, w));
    urls.push(`${SITE}/prayer/${c.slug}/${ymKey(w.y, w.m)}/`);
    monthCount++;
  }
  for (const y of WIN_YEARS) {
    const dir = path.join(OUT, c.slug, String(y));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), yearPage(c, y));
    urls.push(`${SITE}/prayer/${c.slug}/${y}/`);
    yearCount++;
  }
}

fs.mkdirSync(path.join(RAMADAN_OUT, '1448'), { recursive: true });
fs.writeFileSync(path.join(RAMADAN_OUT, 'index.html'), ramadanHub());
urls.push(`${SITE}/ramadan/`);
for (const c of CITIES) {
  const dir = path.join(RAMADAN_OUT, '1448', c.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), ramadanCityPage(c));
  urls.push(`${SITE}/ramadan/1448/${c.slug}/`);
}

/* شيل مجلدات الشهور/السنين اللي بقت بره النافذة */
const keep = new Set([...WINDOW.map(w => ymKey(w.y, w.m)), ...WIN_YEARS.map(String)]);
for (const c of CITIES) {
  const dir = path.join(OUT, c.slug);
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory() && /^\d{4}(-\d{2})?$/.test(e.name) && !keep.has(e.name)) {
      fs.rmSync(path.join(dir, e.name), { recursive: true, force: true });
    }
  }
}

fs.writeFileSync(path.join(DOCS, 'sitemap.xml'), sitemap(urls));
console.log(`cities=${CITIES.length} months=${monthCount} years=${yearCount} ramadan=${CITIES.length + 1} urls=${urls.length} window=${ymKey(WINDOW[0].y, WINDOW[0].m)}..${ymKey(WINDOW[WINDOW.length - 1].y, WINDOW[WINDOW.length - 1].m)}`);
