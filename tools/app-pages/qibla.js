/* بوصلة القبلة — بتستخدم حساس اتجاه الجهاز لو المتصفح بيدعمه،
   ولو مش بيدعمه بتسيب الدرجة والتعليمات المكتوبة في الصفحة زي ما هي. */
(function () {
  'use strict';
  var city = window.QIBLA_CITY;
  if (!city) return;

  var needle = document.getElementById('needle');
  var state = document.getElementById('state');
  var enable = document.getElementById('enable');
  var deg = document.getElementById('deg');
  var bearing = Number(city.bearing) || 0;
  var started = false;
  var gotEvent = false;
  var listening = false;

  function setState(txt) { if (state) state.textContent = txt; }

  /* البوصلة بتبدأ مشيرة ناحية القبلة، وبعد كده بتلف مع الجهاز */
  if (needle) needle.style.transform = 'rotate(' + bearing + 'deg)';

  function rotate(heading) {
    if (!needle) return;
    var rot = bearing - heading;
    needle.style.transform = 'rotate(' + rot + 'deg)';
  }

  function onOrientation(e) {
    var heading = null;
    if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) {
      heading = e.webkitCompassHeading; /* iOS: الدرجة من الشمال، في اتجاه عقارب الساعة */
    } else if (e.absolute === true && typeof e.alpha === 'number') {
      heading = 360 - e.alpha; /* alpha عكس عقارب الساعة من الشمال */
    } else if (typeof e.alpha === 'number' && e.alpha !== null) {
      heading = 360 - e.alpha;
    }
    if (heading === null) return;
    gotEvent = true;
    rotate(heading);
    setState('البوصلة شغالة — لف الموبايل لحد ما السهم الذهبي يبقى قصادك.');
  }

  function listen() {
    if (listening) return;
    listening = true;
    if ('ondeviceorientationabsolute' in window) {
      window.addEventListener('deviceorientationabsolute', onOrientation, true);
    }
    window.addEventListener('deviceorientation', onOrientation, true);
    setTimeout(function () {
      if (!gotEvent) {
        setState('المتصفح مش بيبعت قراءة بوصلة. استخدم الدرجة المكتوبة فوق مع بوصلة عادية.');
      }
    }, 2500);
  }

  function start() {
    if (started) return;
    started = true;
    if (enable) enable.hidden = true;
    listen();
    setState('بنقرأ حساس الاتجاه…');
  }

  if (typeof window.DeviceOrientationEvent === 'undefined') {
    setState('المتصفح ده مش بيدعم بوصلة الجهاز — الدرجة المكتوبة هي الحل.');
    return;
  }

  if (typeof window.DeviceOrientationEvent.requestPermission === 'function') {
    /* iOS: لازم إذن من ضغطة المستخدم */
    if (enable) {
      enable.hidden = false;
      enable.addEventListener('click', function () {
        window.DeviceOrientationEvent.requestPermission().then(function (res) {
          if (res === 'granted') start();
          else setState('الإذن مرفوض. الدرجة المكتوبة فوق تكفي: ' + bearing + '°.');
        }).catch(function () {
          setState('مش قادرين نطلب إذن البوصلة. استخدم الدرجة المكتوبة: ' + bearing + '°.');
        });
      });
    }
  } else {
    start();
  }

  /* زرار إعادة التفعيل لو الجهاز بعت قراءة وبعدين وقف */
  window.addEventListener('orientationchange', function () { gotEvent = false; });
})();
