(function () {
  "use strict";
  var tg = window.Telegram && window.Telegram.WebApp;
  try {
    if (tg) {
      tg.ready();
      tg.expand();
      if (tg.isVersionAtLeast("6.1")) {
        tg.setHeaderColor("#000000");
        tg.setBackgroundColor("#000000");
      }
      if (tg.isVersionAtLeast("7.10")) tg.setBottomBarColor("#000000");
    }
  } catch (e) { console.warn(e); }

  var FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  var stage = document.getElementById("stage");
  var replay = document.getElementById("replay");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var ctx = document.createElement("canvas").getContext("2d");
  var builtSize = "";

  // класична параметрична крива серця, x: -16..16, y вниз: -12..17
  var shape = [];
  for (var i = 0; i < 360; i++) {
    var t = i / 360 * 2 * Math.PI;
    shape.push([
      16 * Math.pow(Math.sin(t), 3),
      -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
    ]);
  }
  var minY = Math.min.apply(null, shape.map(function (p) { return p[1]; }));
  var maxY = Math.max.apply(null, shape.map(function (p) { return p[1]; }));

  // відрізки горизонталі y, що лежать усередині серця
  function spans(y) {
    var xs = [];
    shape.forEach(function (a, i) {
      var b = shape[(i + 1) % shape.length];
      if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
    });
    xs.sort(function (m, n) { return m - n; });
    var out = [];
    for (var i = 0; i + 1 < xs.length; i += 2) out.push([xs[i], xs[i + 1]]);
    return out;
  }

  function layout(width, height) {
    var phrases = window.PHRASES;
    var scale = Math.min((width - 4) / 32, height / (maxY - minY));
    var base = Math.max(8.5, Math.min(15, scale * 0.85));
    var rows = Math.max(8, Math.floor((maxY - minY) * scale / (base * 1.55)));
    var rowH = (maxY - minY) * scale / rows;
    var top = (height - rows * rowH) / 2;
    var cx = width / 2, cy = height / 2;
    var next = 0, words = [];

    for (var r = 0; r < rows; r++) {
      var y = top + (r + 0.5) * rowH;
      spans(minY + (r + 0.5) * rowH / scale).forEach(function (s) {
        var left = cx + s[0] * scale, right = cx + s[1] * scale;
        var row = [], used = 0;
        for (var miss = 0; miss < phrases.length;) {
          var text = phrases[next % phrases.length];
          var size = base * [1, 0.85, 1.1, 0.92][next % 4];
          next++;
          ctx.font = "700 " + size + "px " + FONT;
          var w = ctx.measureText(text).width + 1;
          var gap = row.length ? base * 0.7 : 0;
          if (used + gap + w <= right - left) {
            row.push({ text: text, size: size, w: w, y: y });
            used += gap + w;
            miss = 0;
          } else miss++;
        }
        if (!row.length) row.push({ text: "♥", size: base, w: base * 0.8, y: y });
        var free = right - left - row.reduce(function (n, o) { return n + o.w; }, 0);
        var x = row.length > 1 ? left : left + free / 2;
        row.forEach(function (o, i) {
          o.x = x;
          x += o.w + (row.length > 1 ? free / (row.length - 1) : 0);
          o.edge = i === 0 || i === row.length - 1;
          // кут за годинниковою стрілкою від верху: порядок контуру
          o.angle = (Math.atan2(o.x + o.w / 2 - cx, cy - o.y) + 2 * Math.PI) % (2 * Math.PI);
          words.push(o);
        });
      });
    }
    return words;
  }

  function build(animate) {
    try {
      var width = stage.clientWidth, height = stage.clientHeight;
      if (!width || !height || !window.PHRASES || !window.PHRASES.length) return;
      var words = layout(width, height);
      var edge = words.filter(function (o) { return o.edge; })
        .sort(function (a, b) { return a.angle - b.angle; });
      var inner = words.filter(function (o) { return !o.edge; });
      var fragment = document.createDocumentFragment();

      edge.concat(inner).forEach(function (o, i) {
        var el = document.createElement("span");
        el.className = "w";
        el.textContent = o.text;
        el.setAttribute("aria-hidden", "true");
        el.style.cssText = "left:" + o.x + "px;top:" + o.y + "px;font-size:" + o.size + "px;font-family:" + FONT;
        if (animate) {
          // спочатку контур (~4 с), потім заповнення (~3.5 с)
          var delay = i < edge.length
            ? i / edge.length * 4
            : 4 + (i - edge.length) / inner.length * 3.5;
          el.style.animationDelay = delay + "s";
        } else {
          el.style.animation = "none";
        }
        fragment.appendChild(el);
      });

      stage.textContent = "";
      stage.appendChild(fragment);
      builtSize = width + "x" + height;
    } catch (e) {
      console.error(e); // запасний текст лишається на екрані
    }
  }

  function label() {
    replay.textContent = reduced.matches ? "Повторить с анимацией" : "Повторить";
  }

  document.getElementById("start").addEventListener("click", function (event) {
    event.preventDefault();
    document.body.classList.add("opened");
    replay.hidden = false;
    label();
    build(!reduced.matches);
  });

  replay.addEventListener("click", function () {
    stage.classList.add("motion"); // явне прохання показати анімацію
    build(true);
  });

  // поворот або зміна висоти: перебудовуємо без повторної анімації
  var timer;
  function onResize() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (builtSize && builtSize !== stage.clientWidth + "x" + stage.clientHeight) build(false);
    }, 150);
  }
  if (window.ResizeObserver) new ResizeObserver(onResize).observe(stage);
  else window.addEventListener("resize", onResize);
})();
