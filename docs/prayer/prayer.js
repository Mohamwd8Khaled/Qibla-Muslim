/* قبلة المسلم — حاسبة مواقيت الصلاة واتجاه القبلة
   حساب فلكي كامل داخل المتصفح، بدون أي طلب شبكة وبدون مفاتيح.
   الطريقة الافتراضية: الهيئة المصرية العامة للمساحة (الفجر ١٩٫٥° / العشاء ١٧٫٥°)،
   وعصر المذهب الشافعي (الظل = مثله). */
(function (root) {
  'use strict';

  var DEG = Math.PI / 180;
  function sin(d) { return Math.sin(d * DEG); }
  function cos(d) { return Math.cos(d * DEG); }
  function tan(d) { return Math.tan(d * DEG); }
  function arcsin(x) { return Math.asin(x) / DEG; }
  function arccos(x) { return Math.acos(x) / DEG; }
  function arctan2(y, x) { return Math.atan2(y, x) / DEG; }
  function arccot(x) { return Math.atan(1 / x) / DEG; }
  function fix(a, b) { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; }
  function fixAngle(a) { return fix(a, 360); }
  function fixHour(a) { return fix(a, 24); }

  /* اليوم اليولياني عند منتصف ليل UTC للتاريخ المعطى */
  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  /* ميل الشمس ومعادلة الزمن */
  function sunPosition(jd) {
    var D = jd - 2451545.0;
    var g = fixAngle(357.529 + 0.98560028 * D);
    var q = fixAngle(280.459 + 0.98564736 * D);
    var L = fixAngle(q + 1.915 * sin(g) + 0.020 * sin(2 * g));
    var e = 23.439 - 0.00000036 * D;
    var RA = arctan2(cos(e) * sin(L), cos(L)) / 15;
    return { declination: arcsin(sin(e) * sin(L)), equation: q / 15 - fixHour(RA) };
  }

  /* المواقيت بالساعات بتوقيت UTC، لليوم الميلادي (UTC) والتاريخ المعطى */
  function timesUTC(date, lat, lng, opts) {
    opts = opts || {};
    var fajrAngle = opts.fajrAngle == null ? 19.5 : opts.fajrAngle;
    var ishaAngle = opts.ishaAngle == null ? 17.5 : opts.ishaAngle;
    var asrFactor = opts.asrFactor == null ? 1 : opts.asrFactor;
    var riseSet = 0.833;

    var y = date.getUTCFullYear(), mo = date.getUTCMonth() + 1, da = date.getUTCDate();
    var jDate = julian(y, mo, da) - lng / (15 * 24);

    function midDay(t) { return fixHour(12 - sunPosition(jDate + t).equation); }

    function sunAngleTime(angle, t, ccw) {
      var decl = sunPosition(jDate + t).declination;
      var noon = midDay(t);
      var t2 = (1 / 15) * arccos((-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat)));
      return noon + (ccw ? -t2 : t2);
    }

    function asrTime(t) {
      var decl = sunPosition(jDate + t).declination;
      var angle = -arccot(asrFactor + tan(Math.abs(lat - decl)));
      return sunAngleTime(angle, t, false);
    }

    var seed = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, maghrib: 18, isha: 18 };
    var out = {
      fajr: sunAngleTime(fajrAngle, seed.fajr / 24, true),
      sunrise: sunAngleTime(riseSet, seed.sunrise / 24, true),
      dhuhr: midDay(seed.dhuhr / 24),
      asr: asrTime(seed.asr / 24),
      maghrib: sunAngleTime(riseSet, seed.maghrib / 24, false),
      isha: sunAngleTime(ishaAngle, seed.isha / 24, false)
    };

    var res = {};
    for (var k in out) res[k] = fixHour(out[k] - lng / 15); /* تصحيح خط الطول: توقيت UTC */
    return res;
  }

  /* تحويل ساعة UTC إلى لحظة زمنية حقيقية، مدوّرة لأقرب دقيقة */
  function toInstant(date, hoursUT) {
    var base = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    return new Date(base + Math.round(hoursUT * 60) * 60000);
  }

  /* اتجاه القبلة بالدرجات من الشمال الحقيقي (في اتجاه عقارب الساعة) */
  function qibla(lat, lng) {
    var kLat = 21.4225, kLng = 39.8262; /* الكعبة */
    var dLng = kLng - lng;
    var yy = sin(dLng) * cos(kLat);
    var xx = cos(lat) * sin(kLat) - sin(lat) * cos(kLat) * cos(dLng);
    return fixAngle(Math.atan2(yy, xx) / DEG);
  }

  function dayTimes(date, city, opts) {
    var raw = timesUTC(date, city.lat, city.lng, opts);
    var res = {};
    for (var k in raw) res[k] = toInstant(date, raw[k]);
    return res;
  }

  var engine = { timesUTC: timesUTC, dayTimes: dayTimes, toInstant: toInstant, qibla: qibla, julian: julian };
  root.PrayerEngine = engine;
  if (typeof module !== 'undefined' && module.exports) module.exports = engine;

  /* ---------- العرض في الصفحة ---------- */
  if (typeof document === 'undefined') return;

  var ORDER = [
    { key: 'fajr', name: 'الفجر' },
    { key: 'sunrise', name: 'الشروق' },
    { key: 'dhuhr', name: 'الظهر' },
    { key: 'asr', name: 'العصر' },
    { key: 'maghrib', name: 'المغرب' },
    { key: 'isha', name: 'العشاء' }
  ];

  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }

  function fmtTime(d, tz) {
    return new Intl.DateTimeFormat('ar-EG', {
      timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: true
    }).format(d);
  }

  function startOfCityDay(now, tz) {
    /* تاريخ اليوم في توقيت المدينة، كتاريخ UTC عند منتصف ليل UTC لنفس اليوم */
    var parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(now);
    var g = {};
    parts.forEach(function (p) { g[p.type] = p.value; });
    return new Date(Date.UTC(+g.year, +g.month - 1, +g.day));
  }

  function addDays(date, n) { return new Date(date.getTime() + n * 86400000); }

  function init() {
    var city = root.CITY;
    if (!city) return;
    var tz = city.tz || 'Africa/Cairo';
    var now = new Date();
    var today = startOfCityDay(now, tz);
    var t = dayTimes(today, city);
    var tomorrow = dayTimes(addDays(today, 1), city);

    /* التاريخ الميلادي والهجري */
    var greg = document.getElementById('date-greg');
    var hijri = document.getElementById('date-hijri');
    if (greg) greg.textContent = new Intl.DateTimeFormat('ar-EG', {
      timeZone: tz, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    }).format(now);
    if (hijri) hijri.textContent = new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura', {
      timeZone: tz, day: 'numeric', month: 'long', year: 'numeric'
    }).format(now);

    /* جدول المواقيت */
    var list = document.getElementById('times');
    if (list) {
      list.innerHTML = ORDER.map(function (p) {
        return '<li class="time-row' + (p.key === 'sunrise' ? ' is-sunrise' : '') + '" data-key="' + p.key + '">' +
          '<span class="n">' + p.name + '</span>' +
          '<span class="v">' + fmtTime(t[p.key], tz) + '</span></li>';
      }).join('');
    }

    /* الصلاة القادمة والعدّاد */
    var seq = ORDER.filter(function (p) { return p.key !== 'sunrise'; });
    function nextPrayer(now) {
      for (var i = 0; i < seq.length; i++) {
        if (t[seq[i].key] > now) return { p: seq[i], at: t[seq[i].key] };
      }
      return { p: seq[0], at: tomorrow[seq[0].key] };
    }
    var nameEl = document.getElementById('next-name');
    var inEl = document.getElementById('next-in');
    var atEl = document.getElementById('next-at');

    function tick() {
      var n = nextPrayer(new Date());
      var diff = Math.max(0, Math.round((n.at - new Date()) / 1000));
      var h = Math.floor(diff / 3600), m = Math.floor((diff % 3600) / 60);
      var left = h > 0 ? h + ' س ' + m + ' د' : m + ' د';
      if (nameEl) nameEl.textContent = n.p.name;
      if (inEl) inEl.textContent = 'بعد ' + arNum(left);
      if (atEl) atEl.textContent = fmtTime(n.at, tz);
      var rows = document.querySelectorAll('.time-row');
      for (var i = 0; i < rows.length; i++) {
        rows[i].classList.toggle('is-next', rows[i].getAttribute('data-key') === n.p.key);
      }
    }
    tick();
    setInterval(tick, 20000);

    /* الساعة الحالية بتوقيت المدينة */
    var clock = document.getElementById('clock');
    function tickClock() {
      if (clock) clock.textContent = fmtTime(new Date(), tz);
    }
    tickClock();
    setInterval(tickClock, 20000);

    /* القبلة */
    var q = document.getElementById('qibla');
    if (q) q.textContent = arNum(Math.round(qibla(city.lat, city.lng))) + '°';
  }


  /* ---------- إمساكية رمضان: عدّاد للإفطار أو السحور ---------- */
  if (root.RAMADAN) {
    var rIn = document.getElementById('ram-in');
    var rKind = document.getElementById('ram-kind');
    var rAt = document.getElementById('ram-at');
    var rDays = (root.RAMADAN.days || []).map(function (d) {
      return { n: d.n, hij: d.hij, imsak: new Date(d.imsak), iftar: new Date(d.iftar) };
    });
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var tickRam = function () {
      var now = new Date(), next = null;
      for (var i = 0; i < rDays.length; i++) {
        var d = rDays[i];
        if (now < d.imsak) { next = { kind: 'السحور', at: d.imsak, day: d }; break; }
        if (now < d.iftar) { next = { kind: 'الإفطار', at: d.iftar, day: d }; break; }
      }
      if (!next) {
        if (rIn) rIn.textContent = '—';
        if (rKind) rKind.textContent = 'رمضان ١٤٤٨ خلص (على التاريخ المتوقع)';
        if (rAt) rAt.textContent = '';
        return;
      }
      var diff = Math.max(0, Math.round((next.at - now) / 1000));
      var h = Math.floor(diff / 3600), mi = Math.floor((diff % 3600) / 60), se = diff % 60;
      var txt;
      if (h >= 24) txt = arNum(Math.floor(h / 24)) + ' يوم و' + arNum(h % 24) + ' ساعة';
      else txt = arNum(pad(h)) + ':' + arNum(pad(mi)) + ':' + arNum(pad(se));
      if (rIn) rIn.textContent = txt;
      if (rKind) rKind.textContent = 'باقي على ' + next.kind + ' — ' + next.day.hij;
      if (rAt) rAt.textContent = next.kind + ' ' + fmtTime(next.at, 'Africa/Cairo');
    };
    tickRam();
    setInterval(tickRam, 1000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
