/* مولد صفحات أدوات التطبيق على الويب: القبلة، الأذكار، أسماء الله الحسنى، المناسبات.
   نفس هوية صفحات المواقيت (prayer.css) + مكوّنات جديدة في assets/app.css.
   التشغيل: node tools/app-pages/build.mjs  (بعد tools/prayer-pages/build.mjs) */
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://deebhub.github.io/Qibla-Muslim';
const APP_V = '1';
const DL = 'https://github.com/deebhub/Qibla-Muslim/releases/latest/download/com.deebhub.qiblamuslim';
const ROOT = new URL('../../', import.meta.url).pathname;
const DOCS = path.join(ROOT, 'docs');
const DATA = new URL('./data/', import.meta.url).pathname;

const ar = n => String(n).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]);
const cnt = n => n === 1 ? 'ذكر واحد' : n === 2 ? 'ذكران' : n <= 10 ? `${ar(n)} أذكار` : `${ar(n)} ذكراً`;

const DEG = Math.PI / 180;

const CITIES = [
  { slug: 'cairo', name: 'القاهرة', lat: 30.0444, lng: 31.2357 },
  { slug: 'alexandria', name: 'الإسكندرية', lat: 31.2001, lng: 29.9187 },
  { slug: 'giza', name: 'الجيزة', lat: 30.0131, lng: 31.2089 },
  { slug: 'shubra-el-kheima', name: 'شبرا الخيمة', lat: 30.1286, lng: 31.2422 },
  { slug: 'port-said', name: 'بورسعيد', lat: 31.2653, lng: 32.3019 },
  { slug: 'suez', name: 'السويس', lat: 29.9668, lng: 32.5498 },
  { slug: 'luxor', name: 'الأقصر', lat: 25.6872, lng: 32.6396 },
  { slug: 'mansoura', name: 'المنصورة', lat: 31.0409, lng: 31.3785 },
  { slug: 'el-mahalla-el-kubra', name: 'المحلة الكبرى', lat: 30.9706, lng: 31.1667 },
  { slug: 'tanta', name: 'طنطا', lat: 30.7865, lng: 31.0004 },
  { slug: 'asyut', name: 'أسيوط', lat: 27.1809, lng: 31.1837 },
  { slug: 'ismailia', name: 'الإسماعيلية', lat: 30.5965, lng: 32.2715 },
  { slug: 'fayoum', name: 'الفيوم', lat: 29.3084, lng: 30.8428 },
  { slug: 'zagazig', name: 'الزقازيق', lat: 30.5877, lng: 31.5020 },
  { slug: 'aswan', name: 'أسوان', lat: 24.0889, lng: 32.8998 },
  { slug: 'damietta', name: 'دمياط', lat: 31.4165, lng: 31.8133 },
  { slug: 'damanhur', name: 'دمنهور', lat: 31.0341, lng: 30.4682 },
  { slug: 'minya', name: 'المنيا', lat: 28.1099, lng: 30.7503 },
  { slug: 'beni-suef', name: 'بني سويف', lat: 29.0661, lng: 31.0994 },
  { slug: 'qena', name: 'قنا', lat: 26.1551, lng: 32.7160 }
];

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
const KAABA = { lat: 21.4225, lng: 39.8262 };
const kmToKaaba = c => distanceKm(c, KAABA);

/* ---------- الأصول المشتركة ---------- */
const ctaBar = () => `<a class="dlbar" href="${DL}" rel="nofollow">
  <span class="t">مجاني · بدون إنترنت · بدون إعلانات · متكامل</span>
  <span class="b">حمّل التطبيق ⬇</span>
</a>`;

const ctaEnd = () => `<section class="wrap dlend">
  <div class="dlcard">
    <span class="t">مجاني · بدون إنترنت · بدون إعلانات · متكامل</span>
    <a class="btn" href="${DL}" rel="nofollow">حمّل تطبيق قبلة المسلم</a>
  </div>
</section>`;

const NAV = (up = '') => `<nav>
      <a href="${up}prayer/">المواقيت</a>
      <a href="${up}qibla/">القبلة</a>
      <a href="${up}adhkar/">الأذكار</a>
      <a href="${up}names/">الأسماء الحسنى</a>
    </nav>`;

const FOOTER = up => `<footer>
  <div class="wrap">
    <div class="links">
      <a href="${up}">قبلة المسلم</a>
      <a href="${up}prayer/">مواقيت الصلاة</a>
      <a href="${up}qibla/">اتجاه القبلة</a>
      <a href="${up}adhkar/">الأذكار</a>
      <a href="${up}names/">أسماء الله الحسنى</a>
      <a href="${up}events/">المناسبات</a>
      <a href="${up}ramadan/">رمضان</a>
      <a href="${up}privacy.html">سياسة الخصوصية</a>
    </div>
    <p class="copy">© 2026 Deeb Hub — قبلة المسلم. صُنع لخدمة المسلمين.</p>
  </div>
</footer>`;

function shell({ up, title, desc, url, body, css = '', js = '', bodyClass = '' }) {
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
<link rel="stylesheet" href="${up}prayer/prayer.css?v=4">
<link rel="stylesheet" href="${up}assets/app.css?v=${APP_V}">
${css}
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
<header class="bar">
  <div class="wrap">
    <a class="brand" href="${up}"><b>قبلة</b> المسلم</a>
    ${NAV(up)}
  </div>
</header>
${ctaBar()}
<main>
${body}
</main>
${ctaEnd()}
${FOOTER(up)}
${js}
</body>
</html>
`;
}

const write = (rel, html) => {
  const p = path.join(DOCS, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html);
  return `${SITE}/${rel.replace(/index\.html$/, '')}`;
};

/* ---------- القبلة ---------- */
function qiblaIndex() {
  const cards = CITIES.map(c => {
    const q = Math.round(qibla(c.lat, c.lng));
    return `<a class="city" href="${c.slug}/"><strong>${c.name}</strong><span>القبلة ${ar(q)}° • ${ar(kmToKaaba(c))} كم للكعبة</span></a>`;
  }).join('\n      ');
  const body = `
  <section class="hero">
    <div class="wrap">
      <h1>اتجاه <span>القبلة</span> في مدن مصر</h1>
      <p class="sub">درجة القبلة من كل مدينة محسوبة من إحداثياتها إلى الكعبة، وبوصلة تتحرك مع موبايلك.</p>
    </div>
  </section>
  <section class="wrap">
    <div class="citygrid">
      ${cards}
    </div>
  </section>
  <section class="prose wrap">
    <h2>إزاي تستخدم الصفحة</h2>
    <p>اختار مدينتك، وهتلاقي درجة القبلة من مكانك بالظبط، وبوصلة بتلف مع الموبايل لو المتصفح بيدعم حساس الاتجاه. لو مش بيدعمه، الصفحة بتقولك الدرجة وإزاي توجّه نفسك بيها من غير بوصلة.</p>
    <p>الدرجة محسوبة بمعادلة الدائرة العظمى من إحداثيات المدينة إلى إحداثيات الكعبة (${ar(21.4225).replace('.', '٫')}° شمال، ${ar(39.8262).replace('.', '٫')}° شرق)، وبتتقاس من الشمال الحقيقي في اتجاه عقارب الساعة.</p>
  </section>`;
  return shell({
    up: '../',
    title: 'اتجاه القبلة في مدن مصر — درجة القبلة وبوصلة — قبلة المسلم',
    desc: 'اتجاه القبلة من عشرين مدينة مصرية بالدرجات: القاهرة والإسكندرية والجيزة وأسيوط وأسوان وغيرها، مع بوصلة تعمل من حساس الموبايل ومسافة كل مدينة للكعبة.',
    url: `${SITE}/qibla/`,
    body
  });
}

function qiblaPage(c) {
  const q = Math.round(qibla(c.lat, c.lng));
  const km = kmToKaaba(c);
  const near = CITIES.filter(o => o.slug !== c.slug)
    .map(o => ({ o, km: distanceKm(c, o) })).sort((a, b) => a.km - b.km).slice(0, 4).map(x => x.o);
  const chips = near.map(o => `<a href="../${o.slug}/">${o.name}</a>`).join('') + '<a href="../">كل المدن</a>';
  const body = `
  <section class="hero">
    <div class="wrap">
      <h1>اتجاه القبلة من <span>${c.name}</span></h1>
      <p class="sub">القبلة من ${c.name} على <b>${ar(q)}°</b> من الشمال الحقيقي، في اتجاه الجنوب الشرقي تقريباً.</p>
      <div class="compass" id="compass">
        <svg viewBox="0 0 200 200" aria-hidden="true" class="rose">
          <circle cx="100" cy="100" r="94" class="ring"/>
          <circle cx="100" cy="100" r="78" class="ring2"/>
          <text x="100" y="24" class="dir">ش</text>
          <text x="100" y="188" class="dir">ج</text>
          <text x="184" y="106" class="dir">ق</text>
          <text x="16" y="106" class="dir">غ</text>
          <g id="needle" class="needle">
            <polygon points="100,26 110,104 100,96 90,104" class="needle-kaaba"/>
            <polygon points="100,174 90,96 100,104 110,96" class="needle-s"/>
          </g>
        </svg>
        <div class="compass-txt">
          <span class="deg" id="deg">${ar(q)}°</span>
          <span class="lbl">من الشمال الحقيقي</span>
          <span class="state" id="state">البوصلة بتتفعّل لما تسمح للمتصفح بحساس الاتجاه.</span>
        </div>
      </div>
      <button class="btn-sm" id="enable" type="button" hidden>فعّل البوصلة</button>
      <p class="now" id="fallback">متصفحك ممكن مايدعمش البوصلة. في الحالة دي: ${ar(q)} درجة من الشمال الحقيقي — يعني لو الشمال على يمينك وأنت واقف، القبلة قدامك بميل ${ar(q)} درجة ناحية اليمين.</p>
    </div>
  </section>

  <section class="grid wrap">
    <article class="card">
      <h2>الدرجة والمسافة</h2>
      <p>القبلة من ${c.name} على <strong>${ar(q)} درجة</strong> من الشمال الحقيقي، والمسافة بينها وبين الكعبة حوالي <strong>${ar(km)} كم</strong>.</p>
      <p>الدرجة محسوبة من إحداثيات المدينة (${ar(c.lat).replace('.', '٫')}° شمال، ${ar(c.lng).replace('.', '٫')}° شرق) إلى إحداثيات الكعبة، وبتتقاس من الشمال الحقيقي مش المغناطيسي.</p>
    </article>
    <article class="card">
      <h2>لو الموبايل مش بيدعم البوصلة</h2>
      <p>حط الموبايل على سطح مستوي، وافتح تطبيق بوصلة، وخلي الشمال الحقيقي عندك معروف، وبعدين لف لحد ما تلاقي الزاوية <strong>${ar(q)}°</strong>. أو استخدم الظل: في مصر، القبلة تقريباً ناحية الجنوب الشرقي في كل المدن.</p>
      <p>في الصحرا أو بره المدن، اتأكد إن البوصلة متظبطة على الشمال الحقيقي (True North) مش المغناطيسي، لأن الفرق بينهم في مصر حوالي ٤ إلى ٥ درجات.</p>
    </article>
  </section>

  <section class="prose wrap">
    <h2>عن القبلة من ${c.name}</h2>
    <p>القبلة هي اتجاه الكعبة المشرفة، وهي شرط في صحة الصلاة لمن يقدر على استقبالها. والاتجاه من ${c.name} بيتحدد بالحساب الجغرافي، لأنه على مسافة ${ar(km)} كم من الكعبة، فالميل بسيط وثابت تقريباً في كل أحياء المدينة.</p>
    <p>التطبيق بيستخدم نفس الحساب ده مع بوصلة الموبايل، وبيشتغل بدون إنترنت.</p>
    <p class="related">مدن قريبة:</p>
    <div class="chips">${chips}</div>
  </section>`;
  return shell({
    up: '../../',
    title: `اتجاه القبلة من ${c.name} — ${ar(q)} درجة من الشمال — قبلة المسلم`,
    desc: `اتجاه القبلة من ${c.name}: ${q} درجة من الشمال الحقيقي، والمسافة للكعبة ${km} كم. بوصلة تعمل من حساس الموبايل، وطريقة تحديد القبلة لو الجهاز مش بيدعم البوصلة.`,
    url: `${SITE}/qibla/${c.slug}/`,
    body,
    js: `<script>window.QIBLA_CITY = ${JSON.stringify({ name: c.name, lat: c.lat, lng: c.lng, bearing: q })};</script>
<script src="../../assets/qibla.js?v=${APP_V}" defer></script>`
  });
}

/* ---------- الأذكار ---------- */
const adhkar = JSON.parse(fs.readFileSync(path.join(DATA, 'adhkar.json'), 'utf8'));
const bySlug = Object.fromEntries(adhkar.sections.map(s => [s.slug, s]));
const FEATURED = ['morning-evening', 'sleeping', 'salam', 'waking-up'];

function adhkarIndex() {
  const featured = FEATURED.map(s => bySlug[s]).filter(Boolean);
  const rest = adhkar.sections.filter(s => !FEATURED.includes(s.slug));
  const item = s => `<a class="city" href="${s.slug}/" data-s="${s.ar}"><strong>${s.ar}</strong><span>${cnt(s.items.length)}</span></a>`;
  const body = `
  <section class="hero">
    <div class="wrap">
      <h1>أذكار <span>حصن المسلم</span></h1>
      <p class="sub">أذكار الصباح والمساء، والنوم، وبعد الصلاة، وباقي أبواب حصن المسلم — كل باب في صفحة، وكل ذكر بمصدره.</p>
    </div>
  </section>
  <section class="wrap">
    <h2 class="sec">الأبواب الأساسية</h2>
    <div class="citygrid">${featured.map(item).join('\n      ')}</div>
  </section>
  <section class="wrap">
    <h2 class="sec">كل الأبواب</h2>
    <p class="sub2">${ar(adhkar.sections.length)} باباً من حصن المسلم — اكتب في الخانة عشان توصل لباب بسرعة.</p>
    <input class="find" id="find" type="search" placeholder="دوّر على باب… مثال: السفر، الوضوء، الطعام" aria-label="ابحث في الأبواب">
    <div class="citygrid" id="grid">${rest.map(item).join('\n      ')}</div>
  </section>
  <section class="prose wrap">
    <h2>عن المحتوى</h2>
    <p>الأذكار منقولة من كتاب <strong>حصن المسلم من أذكار الكتاب والسنة</strong> للشيخ سعيد بن علي بن وهف القحطاني، وكل ذكر مذكور جنبه تخريجه من المصدر (البخاري، مسلم، أبو داود، الترمذي، وغيره).</p>
    <p>النصوص منقولة كما هي من غير زيادة ولا تعديل، والتخريج مختصر من تخريج الكتاب نفسه.</p>
  </section>
  <script>
  (function(){
    var f = document.getElementById('find'), g = document.getElementById('grid');
    if (!f || !g) return;
    var cards = Array.prototype.slice.call(g.querySelectorAll('a.city'));
    f.addEventListener('input', function(){
      var q = f.value.trim();
      cards.forEach(function(c){
        var s = c.getAttribute('data-s') || '';
        c.style.display = (!q || s.indexOf(q) > -1) ? '' : 'none';
      });
    });
  })();
  </script>`;
  return shell({
    up: '../',
    title: 'أذكار الصباح والمساء وحصن المسلم كامل — قبلة المسلم',
    desc: 'أذكار الصباح والمساء وأذكار النوم وبعد الصلاة وباقي أبواب حصن المسلم، كل باب في صفحة، وكل ذكر بتخريجه من الكتاب والسنة.',
    url: `${SITE}/adhkar/`,
    body
  });
}

function adhkarPage(s, idx) {
  const prev = adhkar.sections[idx - 1], next = adhkar.sections[idx + 1];
  const items = s.items.map((it, i) => {
    const paras = it.text.map(t => `<p class="dh">${t}</p>`).join('\n        ');
    const rep = it.repeat > 1 ? `<span class="rep">تُقال ${ar(it.repeat)} ${it.repeat === 2 ? 'مرتين' : it.repeat <= 10 ? 'مرات' : 'مرة'}</span>` : '';
    const ref = it.ref
      ? `<span class="ref">التخريج: ${it.ref.split('؛ ').map(x => `<bdi>${x}</bdi>`).join('؛ ')}</span>`
      : `<span class="ref">التخريج: مذكور في المصدر تحت هذا الباب</span>`;
    return `<article class="dhikr">
        <div class="dhikr-top"><span class="num">${ar(i + 1)}</span>${rep}</div>
        ${paras}
        ${ref}
      </article>`;
  }).join('\n      ');
  const nav = [
    prev ? `<a href="../${prev.slug}/">→ ${prev.ar}</a>` : '',
    next ? `<a href="../${next.slug}/">${next.ar} ←</a>` : ''
  ].filter(Boolean).join('');
  const body = `
  <section class="hero">
    <div class="wrap">
      <h1><span>${s.ar}</span></h1>
      <p class="sub">${cnt(s.items.length)} من حصن المسلم، بتخريج كل ذكر من المصدر.</p>
    </div>
  </section>
  <section class="wrap">
    <div class="dhikrs">
      ${items}
    </div>
  </section>
  <section class="prose wrap">
    <p class="note">المصدر: ${adhkar.source}. النص منقول كما هو، والتخريج مختصر من تخريج الكتاب.</p>
    <div class="chips"><a href="../">كل أبواب الأذكار</a>${nav}</div>
  </section>`;
  return shell({
    up: '../../',
    title: `${s.ar} — حصن المسلم — قبلة المسلم`,
    desc: `${s.ar}: ${s.items.length} ${s.items.length === 1 ? 'ذكر' : 'أذكار'} من حصن المسلم بالنص الكامل والتخريج من الكتاب والسنة.`,
    url: `${SITE}/adhkar/${s.slug}/`,
    body
  });
}

/* ---------- أسماء الله الحسنى ---------- */
const namesData = JSON.parse(fs.readFileSync(path.join(DATA, 'names.json'), 'utf8'));
const NAMES = namesData.names;

function namesIndex() {
  const cards = NAMES.map(n => `<a class="name" href="${n.slug}/"><b>${n.name}</b><span>${n.meaning || ''}</span></a>`).join('\n      ');
  const body = `
  <section class="hero">
    <div class="wrap">
      <h1>أسماء الله <span>الحسنى</span></h1>
      <p class="sub">التسعة والتسعون اسماً، كل اسم في صفحة بمعناه ودليله من القرآن والسنة.</p>
      <p class="ayah">﴿وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَىٰ فَادْعُوهُ بِهَا﴾</p>
    </div>
  </section>
  <section class="wrap">
    <div class="namegrid">
      ${cards}
    </div>
  </section>
  <section class="prose wrap">
    <h2>عن القائمة</h2>
    <p>قال النبي ﷺ: «إن لله تسعةً وتسعين اسماً، مائةً إلا واحداً، من أحصاها دخل الجنة» — رواه البخاري (٢٧٣٦) ومسلم (٢٦٧٧).</p>
    <p>العدد ثابت في الحديث، لكن تعيين الأسماء التسعة والتسعين بعينها مختلف فيه بين العلماء؛ فمنهم من سردها كما في رواية الترمذي (٣٥٠٧)، ومنهم من عدّ غيرها. والصفحات هنا مبنية على قائمة منصة «حُسنى» المبنية على الكتاب والسنة، وكل اسم بدليله.</p>
    <p>المعاني والأدلة منقولة من منصة HUSNA حُسنى بترخيص CC BY 4.0، مع ذكر رابط الاسم الأصلي في كل صفحة.</p>
  </section>`;
  return shell({
    up: '../',
    title: 'أسماء الله الحسنى التسعة والتسعون — بالمعنى والدليل — قبلة المسلم',
    desc: 'أسماء الله الحسنى التسعة والتسعون، كل اسم في صفحة بمعناه اللغوي والشرعي ودليله من القرآن والسنة، مع تخريج الأحاديث.',
    url: `${SITE}/names/`,
    body
  });
}

function namePage(n, idx) {
  const prev = NAMES[idx - 1], next = NAMES[idx + 1];
  const quran = n.quran.length
    ? `<ul class="refs">${n.quran.map(r => `<li><span class="src">﴿${r.text}﴾</span><span class="loc">${r.surah} — الآية ${ar(r.ayah)}</span></li>`).join('')}</ul>`
    : '<p class="note">لم يُذكر لهذا الاسم شاهد قرآني في المصدر.</p>';
  const hadith = n.hadith.length
    ? `<ul class="refs">${n.hadith.map(h => `<li><span class="src">«${h.text}»</span><span class="loc">${h.source || ''}</span></li>`).join('')}</ul>`
    : '<p class="note">لم يُذكر لهذا الاسم حديث في المصدر.</p>';
  const quotes = (n.scholars || []).filter(s => (s.quote || s.text || '').trim());
  const scholars = quotes.length
    ? `<h2>من كلام العلماء</h2>${quotes.map(s => `<blockquote>${s.quote || s.text}<cite>${s.name || ''}</cite></blockquote>`).join('')}`
    : '';
  const nav = [
    prev ? `<a href="../${prev.slug}/">→ ${prev.name}</a>` : '',
    next ? `<a href="../${next.slug}/">${next.name} ←</a>` : ''
  ].filter(Boolean).join('');
  const body = `
  <section class="hero">
    <div class="wrap">
      <p class="kicker">من أسماء الله الحسنى</p>
      <h1><span>${n.name}</span></h1>
      <p class="sub">${n.translit ? n.translit + ' • ' : ''}${n.root ? 'جذر الاسم: ' + n.root : ''}</p>
    </div>
  </section>
  <section class="wrap">
    <article class="card mean">
      <h2>المعنى</h2>
      <p><strong>${n.meaning || ''}</strong></p>
      ${n.ling ? `<p class="lbl">لغةً: ${n.ling}</p>` : ''}
      ${n.shariah ? `<p class="lbl">شرعاً: ${n.shariah}</p>` : ''}
      ${n.explanation ? `<p class="expl">${n.explanation}</p>` : ''}
    </article>
    <article class="card">
      <h2>الدليل من القرآن</h2>
      ${quran}
    </article>
    <article class="card">
      <h2>الدليل من السنة</h2>
      ${hadith}
    </article>
    ${scholars ? `<article class="card">${scholars}</article>` : ''}
  </section>
  <section class="prose wrap">
    <p class="note">المصدر: ${namesData.source} — بترخيص CC BY 4.0.</p>
    <p class="note" dir="ltr"><a href="${n.url}" rel="nofollow noopener" target="_blank">${n.url}</a></p>
    <div class="chips"><a href="../">كل الأسماء</a>${nav}</div>
  </section>`;
  return shell({
    up: '../../',
    title: `${n.name} — من أسماء الله الحسنى — المعنى والدليل — قبلة المسلم`,
    desc: `معنى اسم الله ${n.name} ودليله من القرآن والسنة${n.meaning ? ': ' + n.meaning : ''}.`,
    url: `${SITE}/names/${n.slug}/`,
    body
  });
}

/* ---------- المناسبات 1448 ---------- */
const TZ = 'Africa/Cairo';
function hijriMap(y0, m0, d0, y1, m1, d1) {
  const map = new Map();
  const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric' });
  for (let t = Date.UTC(y0, m0 - 1, d0); t <= Date.UTC(y1, m1 - 1, d1); t += 86400000) {
    const dt = new Date(t);
    const parts = {};
    fmt.formatToParts(dt).forEach(p => { parts[p.type] = p.value; });
    const hy = parseInt(parts.year.replace(/[^0-9]/g, ''), 10);
    const key = `${hy}-${parseInt(parts.month, 10)}-${parseInt(parts.day, 10)}`;
    if (!map.has(key)) map.set(key, dt);
  }
  return map;
}

const HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
const EVENTS = [
  { m: 1, d: 1, name: 'أول السنة الهجرية', note: 'أول أيام شهر محرم، بداية السنة الهجرية.', src: 'التقويم الهجري — تقويم أم القرى', expected: true },
  { m: 1, d: 10, name: 'يوم عاشوراء', note: 'يُسنّ صيامه، ويكفّر سنةً ماضية.', src: 'رواه مسلم (١١٦٢)', expected: true },
  { m: 7, d: 27, name: 'الإسراء والمعراج', note: 'ذكرى الإسراء والمعراج. اليوم متعارف عليه بين الناس، ولم يثبت تعيينه بحديث صحيح.', src: 'الإسراء: ١؛ البخاري (٣٤٩)', expected: true },
  { m: 9, d: 1, name: 'أول رمضان', note: 'بداية صيام شهر رمضان.', src: 'البقرة: ١٨٥', expected: true },
  { m: 9, d: 27, name: 'ليلة القدر (الأرجى)', note: 'أرجى ليلة يتحراها الناس، وليلة القدر في العشر الأواخر كلها.', src: 'رواه البخاري (٢٠١٧)', expected: true },
  { m: 10, d: 1, name: 'عيد الفطر', note: 'أول أيام شوال، ويحرم صيامه.', src: 'رواه البخاري (٩٥٣) ومسلم (١١٣١)', expected: true },
  { m: 12, d: 1, name: 'أول ذي الحجة', note: 'بداية العشر الأوائل من ذي الحجة، وهي أفضل أيام العمل.', src: 'رواه البخاري (٩٦٩)', expected: true },
  { m: 12, d: 9, name: 'يوم عرفة', note: 'صيامه يكفّر سنتين، وهو يوم الحج الأكبر.', src: 'رواه مسلم (١١٦٢)', expected: true },
  { m: 12, d: 10, name: 'عيد الأضحى', note: 'يوم النحر، ويحرم صيامه.', src: 'رواه أبو داود (٢٤١٩)', expected: true }
];

function eventsPage() {
  const map = hijriMap(2026, 5, 1, 2027, 7, 31);
  const fmtG = new Intl.DateTimeFormat('ar-EG', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const rows = EVENTS.map(e => {
    const dt = map.get(`1448-${e.m}-${e.d}`);
    if (!dt) return null;
    return { ...e, dt, g: fmtG.format(dt), hij: `${ar(e.d)} ${HIJRI_MONTHS[e.m - 1]} ١٤٤٨` };
  }).filter(Boolean).sort((a, b) => a.dt - b.dt);

  const start = map.get('1448-1-1'), end = map.get('1449-1-1');
  const rowsHtml = rows.map(r => `<tr>
        <td class="day" data-label="المناسبة"><b>${r.name}</b>${r.expected ? '<span class="exp">متوقع</span>' : ''}</td>
        <td data-label="الميلادي">${r.g}</td>
        <td data-label="الهجري" class="hij">${r.hij}</td>
        <td data-label="الدليل" class="src">${r.src}</td>
      </tr>`).join('\n      ');

  const body = `
  <section class="hero">
    <div class="wrap">
      <h1>مناسبات <span>سنة ١٤٤٨</span></h1>
      <p class="sub">التواريخ الميلادية للمناسبات الهجرية في سنة ١٤٤٨، محسوبة من نفس محرك التقويم اللي بيشتغل في الموقع.</p>
      ${start && end ? `<div class="dates"><b>من ${fmtG.format(start)}</b><span aria-hidden="true">•</span><b>إلى ${fmtG.format(new Date(end.getTime() - 86400000))}</b></div>` : ''}
    </div>
  </section>
  <section class="wrap">
    <div class="tblwrap">
      <table class="mt evt">
        <caption>المناسبات الهجرية سنة ١٤٤٨ — بتوقيت مصر</caption>
        <thead><tr><th>المناسبة</th><th>الميلادي</th><th>الهجري</th><th>الدليل</th></tr></thead>
        <tbody>
      ${rowsHtml}
        </tbody>
      </table>
    </div>
    <div class="warn">
      <b>ليه فيه «متوقع»؟</b>
      <p>التواريخ دي محسوبة على تقويم أم القرى الحسابي، والشهور الهجرية في مصر بتتحدد برؤية الهلال. فبداية رمضان والشوال وذي الحجة ممكن تختلف يوم قبل أو بعد عن الحساب، وبالتالي عيد الفطر وعرفة وعيد الأضحى كمان. اعتمد على إعلان دار الإفتاء في بلدك.</p>
    </div>
  </section>
  <section class="prose wrap">
    <h2>طريقة الحساب</h2>
    <p>التواريخ الميلادية لكل يوم هجري محسوبة في المتصفح من تقويم أم القرى (islamic-umalqura) اللي بيدعمه المتصفح نفسه، وبنفس المحرك اللي بيظهر بيه التاريخ الهجري في صفحات المواقيت. مفيش تواريخ مكتوبة بالإيد ولا مخزّنة.</p>
    <p>الأدلة المذكورة جنب كل مناسبة هي مصادرها من القرآن أو السنة، واليوم المتعارف عليه من غير دليل قاطع مكتوب جنبه كده صريح.</p>
  </section>`;
  return shell({
    up: '../',
    title: 'المناسبات الهجرية سنة ١٤٤٨ بالتواريخ الميلادية — قبلة المسلم',
    desc: 'مناسبات سنة ١٤٤٨ الهجرية بالتواريخ الميلادية: عاشوراء، رمضان، ليلة القدر، عيد الفطر، عرفة، عيد الأضحى، مع دليل كل مناسبة وتنبيه على التواريخ المتوقعة.',
    url: `${SITE}/events/`,
    body
  });
}

/* ---------- التنفيذ ---------- */
const urls = [];
urls.push(write('qibla/index.html', qiblaIndex()));
for (const c of CITIES) urls.push(write(`qibla/${c.slug}/index.html`, qiblaPage(c)));
urls.push(write('adhkar/index.html', adhkarIndex()));
adhkar.sections.forEach((s, i) => urls.push(write(`adhkar/${s.slug}/index.html`, adhkarPage(s, i))));
urls.push(write('names/index.html', namesIndex()));
NAMES.forEach((n, i) => urls.push(write(`names/${n.slug}/index.html`, namesPageSafe(n, i))));
urls.push(write('events/index.html', eventsPage()));

function namesPageSafe(n, i) { return namePage(n, i); }

/* أصول جديدة */
fs.mkdirSync(path.join(DOCS, 'assets'), { recursive: true });
fs.copyFileSync(new URL('./app.css', import.meta.url).pathname, path.join(DOCS, 'assets/app.css'));
fs.copyFileSync(new URL('./qibla.js', import.meta.url).pathname, path.join(DOCS, 'assets/qibla.js'));

/* دمج خريطة الموقع */
const smPath = path.join(DOCS, 'sitemap.xml');
let existing = [];
if (fs.existsSync(smPath)) {
  existing = [...fs.readFileSync(smPath, 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
}
const all = [...new Set([...existing, ...urls])];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${all.map(u => `  <url>\n    <loc>${u}</loc>\n  </url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(smPath, sitemap);
console.log('app pages written:', urls.length, '| sitemap urls:', all.length);
