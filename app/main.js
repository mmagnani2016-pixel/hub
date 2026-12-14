/* Hub — home estilo tvOS para Samsung Tizen (TizenBrew app module).
   Corre en Chromium 69: nada de ?. ni ??, nada de Array.flat ni APIs nuevas. */
(function () {
  'use strict';

  var VERSION = '0.1.0';
  var SVC = 'http://127.0.0.1:8098';
  var DEMO = /demo/.test(location.search);
  var PLACE = { name: 'Recoleta', lat: -34.5875, lon: -58.3974, tz: 'America/Argentina/Buenos_Aires' };

  // ---------------------------------------------------------------- apps

  function pal(base, a, b, c, d) { return { base: base, c: [a, b, c, d] }; }

  var ROWS = [
    [
      { key: 'netflix', name: 'Netflix', cat: 'Series y películas', face: 'linear-gradient(150deg,#1d1d1f 0%,#060606 70%)', glyph: 'netflix', color: '#E50914', size: 96, dot: '#E50914',
        aurora: pal('#0a0303', 'rgba(229,9,20,.72)', 'rgba(150,6,16,.7)', 'rgba(255,90,60,.3)', 'rgba(90,0,12,.8)'),
        sub: 'Series y películas para ver de un tirón.' },
      { key: 'youtube', name: 'YouTube', cat: 'Videos', via: 'tizentube', face: 'linear-gradient(150deg,#232325 0%,#0b0b0c 75%)', glyph: 'youtube', color: '#FF0033', size: 104, dot: '#FF0033',
        aurora: pal('#0a0607', 'rgba(255,0,48,.58)', 'rgba(170,10,24,.6)', 'rgba(255,160,170,.12)', 'rgba(70,0,10,.75)'),
        sub: 'Sin anuncios ni sponsors, gracias a TizenTube.' },
      { key: 'disney', name: 'Disney+', cat: 'Series y películas', face: 'linear-gradient(155deg,#0b1a52 0%,#16328f 55%,#1f73c2 115%)', glyph: 'disney', color: '#fff', w: 196, h: 98, dot: '#38b6ff', mark: 'word',
        aurora: pal('#04092a', 'rgba(36,100,240,.75)', 'rgba(20,205,240,.42)', 'rgba(124,68,220,.55)', 'rgba(6,24,90,.9)'),
        sub: 'Disney, Pixar, Marvel, Star Wars y Nat Geo.' },
      { key: 'prime', name: 'Prime Video', cat: 'Series y películas', face: 'linear-gradient(155deg,#0f2742 0%,#04111f 70%)', glyph: 'prime', color: '#fff', size: 176, dot: '#1FA2F1', mark: 'word',
        aurora: pal('#020912', 'rgba(0,168,225,.6)', 'rgba(22,66,160,.72)', 'rgba(120,220,255,.22)', 'rgba(0,22,60,.88)'),
        sub: 'Películas, series y deportes en vivo.' },
      { key: 'max', name: 'HBO Max', cat: 'Series y películas', face: 'linear-gradient(150deg,#1530ff 0%,#3a1bb4 58%,#170848 100%)', glyph: 'max', color: '#fff', size: 196, dot: '#6f5bff', mark: 'word',
        aurora: pal('#06051f', 'rgba(16,56,255,.72)', 'rgba(130,48,240,.58)', 'rgba(0,190,255,.26)', 'rgba(24,0,96,.8)'),
        sub: 'HBO, Warner Bros. y DC en un solo lugar.' },
      { key: 'appletv', name: 'Apple TV', cat: 'Series y películas', face: 'linear-gradient(160deg,#3a3a3c 0%,#0a0a0b 80%)', glyph: 'appletv', color: '#fff', size: 124, dot: '#d1d1d6', mark: 'word',
        aurora: pal('#070709', 'rgba(255,255,255,.18)', 'rgba(140,140,170,.3)', 'rgba(80,104,160,.36)', 'rgba(10,10,20,.7)'),
        sub: 'Apple TV+ y todo lo que compraste en Apple.' }
    ],
    [
      { key: 'spotify', name: 'Spotify', cat: 'Música y podcasts', face: 'linear-gradient(150deg,#1f1f21 0%,#060606 75%)', glyph: 'spotify', color: '#1ED760', size: 92, dot: '#1ED760',
        aurora: pal('#030a06', 'rgba(30,215,96,.55)', 'rgba(10,110,54,.65)', 'rgba(180,255,205,.14)', 'rgba(0,40,18,.8)'),
        sub: 'Tu música y tus podcasts, en la tele.' },
      { key: 'music', name: 'Apple Music', cat: 'Música', face: 'linear-gradient(160deg,#ff4f6a 0%,#fa233b 55%,#c4122d 110%)', glyph: 'music', color: '#fff', size: 90, dot: '#fa2d48',
        aurora: pal('#14030b', 'rgba(250,35,59,.66)', 'rgba(251,92,116,.42)', 'rgba(170,24,100,.55)', 'rgba(50,0,22,.78)'),
        sub: 'Tus playlists, estaciones y letras en vivo.' },
      { key: 'web', name: 'Internet', cat: 'Navegador', face: 'linear-gradient(155deg,#1ab0d0 0%,#1360a0 60%,#0b2f5c 110%)', glyph: 'web', color: '#fff', size: 86, dot: '#3cc8e8',
        aurora: pal('#020c16', 'rgba(26,176,210,.6)', 'rgba(16,84,150,.7)', 'rgba(120,220,255,.2)', 'rgba(0,22,50,.88)'),
        sub: 'Navegá desde el sillón.' },
      { key: 'inputs', name: 'Entradas', cat: 'Hub', type: 'inputs', face: 'linear-gradient(160deg,#4a4a4f 0%,#1f1f22 80%)', glyph: 'inputs', color: '#fff', size: 88, dot: '#aeaeb2',
        aurora: pal('#060608', 'rgba(140,140,165,.2)', 'rgba(90,100,145,.25)', 'rgba(255,255,255,.06)', 'rgba(0,0,0,.6)'),
        sub: 'Consola, deco o compu: elegí la entrada.' },
      { key: 'settings', name: 'Ajustes', cat: 'Hub', type: 'settings', face: 'linear-gradient(160deg,#9a9aa0 0%,#55555b 60%,#2c2c30 110%)', glyph: 'settings', color: '#fff', size: 88, dot: '#c7c7cc',
        aurora: pal('#070708', 'rgba(165,165,178,.22)', 'rgba(92,92,104,.3)', 'rgba(255,255,255,.07)', 'rgba(0,0,0,.6)'),
        sub: 'Sonidos, salvapantallas y animaciones.' }
    ]
  ];

  // ---------------------------------------------------------------- estado

  var settings = load('hub.settings', { sound: true, saver: 6, motion: 'auto' });
  var state = { zone: 'rows', row: 0, col: 0, heroIdx: 0, sheet: null, sheetIdx: 0, saver: false, launching: false };
  var feed = {};          // key de app -> [{ key, title, sub, pct, img }]
  var svcOk = false;
  var weather = load('hub.weather', null);
  var lastInput = Date.now();
  var tiles = [[], []];

  function $(id) { return document.getElementById(id); }
  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function app() { return ROWS[state.row][state.col]; }

  // ---------------------------------------------------------------- escenario

  var stage = $('stage'), S = 1, OX = 0, OY = 0;
  function fit() {
    var w = window.innerWidth, h = window.innerHeight;
    S = Math.min(w / 1920, h / 1080);
    OX = (w - 1920 * S) / 2; OY = (h - 1080 * S) / 2;
    stage.style.transform = S === 1 ? '' : 'translate(' + OX + 'px,' + OY + 'px) scale(' + S + ')';
  }
  window.addEventListener('resize', fit);
  fit();

  function glyphSvg(a, scale) {
    var g = window.GLYPHS[a.glyph];
    var w = (a.w || a.size) * (scale || 1), h = (a.h || a.size) * (scale || 1);
    return '<svg viewBox="' + g.vb + '" width="' + w + '" height="' + h + '" style="color:' + a.color + '" aria-hidden="true">' + g.svg + '</svg>';
  }

  function build() {
    ROWS.forEach(function (row, r) {
      var el = $('row' + r);
      row.forEach(function (a, c) {
        var t = document.createElement('div');
        t.className = 'tile';
        t.innerHTML =
          '<div class="shadow"></div>' +
          '<div class="card"><div class="tilt">' +
            '<div class="face" style="background:' + a.face + '"></div>' +
            '<div class="glyph">' + glyphSvg(a) + '</div>' +
            '<div class="gloss"></div><div class="sheen"></div>' +
          '</div></div>' +
          '<div class="name">' + esc(a.name) + '</div>';
        el.appendChild(t);
        tiles[r][c] = t;
      });
    });
  }

  // ---------------------------------------------------------------- fondo

  var auroraLayers = [$('auroraA'), $('auroraB')], auroraOn = -1, auroraKey = '';
  function paintAurora(el, p) {
    el.style.background = p.base;
    var blobs = el.getElementsByTagName('i');
    for (var i = 0; i < blobs.length; i++) {
      blobs[i].style.background = 'radial-gradient(closest-side,' + p.c[i] + ',rgba(0,0,0,0))';
    }
  }
  function setAurora(key, p) {
    if (key === auroraKey && auroraOn >= 0 && auroraLayers[auroraOn].className.indexOf('on') >= 0) return;
    auroraKey = key;
    var next = auroraOn === 0 ? 1 : 0;
    paintAurora(auroraLayers[next], p);
    auroraLayers[next].classList.add('on');
    if (auroraOn >= 0) auroraLayers[auroraOn].classList.remove('on');
    auroraOn = next;
  }

  var shots = [$('shotA'), $('shotB')], shotOn = -1, shotSrc = '';
  var soft = $('soft'), softCtx = soft.getContext('2d');
  var tiny = document.createElement('canvas'); tiny.width = 24; tiny.height = 14;
  var tinyCtx = tiny.getContext('2d');

  function setShot(src) {
    if (!src) {
      if (shotOn >= 0) shots[shotOn].classList.remove('on');
      shotOn = -1; shotSrc = '';
      softCtx.clearRect(0, 0, soft.width, soft.height);
      return Promise.resolve(false);
    }
    if (src === shotSrc) return Promise.resolve(true);
    shotSrc = src;
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        if (shotSrc !== src) return resolve(false);
        var next = shotOn === 0 ? 1 : 0, el = shots[next], im = el.getElementsByTagName('img')[0];
        im.src = src;
        el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
        if (shotOn >= 0) shots[shotOn].classList.remove('on');
        shotOn = next;
        try { // desenfoque barato: achicar a 24x14 y volver a agrandar
          tinyCtx.drawImage(img, 0, 0, tiny.width, tiny.height);
          softCtx.clearRect(0, 0, soft.width, soft.height);
          softCtx.drawImage(tiny, 0, 0, soft.width, soft.height);
        } catch (e) {}
        resolve(true);
      };
      img.onerror = function () { if (shotSrc === src) shotSrc = ''; resolve(false); };
      img.src = src;
    });
  }

  function grain() {
    var c = document.createElement('canvas'); c.width = c.height = 160;
    var x = c.getContext('2d'), d = x.createImageData(160, 160);
    for (var i = 0; i < d.data.length; i += 4) {
      var v = Math.random() * 255 | 0;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
    }
    x.putImageData(d, 0, 0);
    $('grain').style.backgroundImage = 'url(' + c.toDataURL('image/png') + ')';
  }

  // ---------------------------------------------------------------- top shelf

  var heroTimer = null, heroAuto = null, textTimer = null;

  function items() { var a = app(); return (state.row === 0 && feed[a.key]) || []; }

  // Marca grande en el top shelf: se recorta el viewBox al contorno real del dibujo
  function paintMark(a) {
    var m = $('mark');
    if (!a) { m.classList.remove('on'); m.innerHTML = ''; return; }
    var word = a.mark === 'word';
    m.innerHTML = '<span class="mk' + (word ? '' : ' icon') + '">' + glyphSvg(a) + '</span>' + (word ? '' : '<span class="nm">' + esc(a.name) + '</span>');
    m.classList.add('on');
    var svg = m.getElementsByTagName('svg')[0];
    try {
      var bb = svg.getBBox();
      if (bb.width > 0 && bb.height > 0) {
        var ratio = bb.width / bb.height;
        var h = word ? Math.min(124, 460 / ratio) : 112;
        svg.setAttribute('viewBox', bb.x + ' ' + bb.y + ' ' + bb.width + ' ' + bb.height);
        svg.setAttribute('height', h);
        svg.setAttribute('width', Math.round(h * ratio));
      }
    } catch (e) {}
  }

  var lastText = '';
  function writeText(kicker, dot, title, sub, pct, markApp) {
    var sig = [kicker, title, sub, pct, markApp ? markApp.key : ''].join('|');
    if (sig === lastText) return;
    lastText = sig;
    var box = $('heroText');
    clearTimeout(textTimer);
    box.classList.add('out');
    textTimer = setTimeout(function () {
      $('kicker').innerHTML = '<b style="background:' + dot + '"></b>' + esc(kicker);
      var t = $('title'); t.textContent = title; t.className = markApp ? 'hidden' : title.length > 22 ? 'long' : '';
      paintMark(markApp || null);
      $('sub').textContent = sub || '';
      var p = $('progress');
      if (pct > 0) { p.classList.add('on'); p.firstChild.style.width = '0'; setTimeout(function () { p.firstChild.style.width = pct + '%'; }, 60); }
      else p.classList.remove('on');
      box.classList.remove('out');
    }, 190);
  }

  function renderHero() {
    var a = app(), list = items();
    if (state.heroIdx >= list.length) state.heroIdx = 0;
    if (!list.length) {
      setAurora(a.key, a.aurora);
      setShot('');
      writeText(a.cat, a.dot, a.name, a.sub, 0, a);
    } else {
      var it = list[state.heroIdx];
      setAurora(a.key, a.aurora); // queda detrás mientras carga la foto
      setShot(it.img).then(function (ok) { if (!ok && !it.img) setShot(''); });
      writeText(a.name + ' · Seguir viendo', a.dot, it.title, it.sub, it.pct);
    }
    renderDots(list.length);
    renderHint(list.length);
    clearInterval(heroAuto);
    if (list.length > 1 && state.zone === 'rows') {
      heroAuto = setInterval(function () {
        if (state.sheet || state.saver || state.zone !== 'rows') return;
        state.heroIdx = (state.heroIdx + 1) % items().length;
        renderHero();
      }, 9000);
    }
  }

  function scheduleHero() {
    clearTimeout(heroTimer);
    heroTimer = setTimeout(renderHero, 150);
  }

  function renderDots(n) {
    var d = $('dots');
    if (n < 2) { d.classList.remove('on'); d.innerHTML = ''; return; }
    var h = '';
    for (var i = 0; i < n; i++) h += '<i class="' + (i === state.heroIdx ? 'on' : '') + '"></i>';
    d.innerHTML = h; d.classList.add('on');
  }

  function renderHint(n) {
    var h = $('hint');
    if (state.zone === 'hero') h.innerHTML = '<span class="key">OK</span>Reproducir<span class="key">◀ ▶</span>Cambiar<span class="key">▼</span>Volver';
    else if (n && state.row === 0) h.innerHTML = '<span class="key">OK</span>Abrir<span class="key">▲</span>Seguir viendo';
    else h.innerHTML = '<span class="key">OK</span>Abrir';
    h.classList.add('on');
  }

  // ---------------------------------------------------------------- foco

  function focus(r, c, quiet) {
    var prev = tiles[state.row][state.col];
    if (prev) prev.classList.remove('f', 'press', 'bumpL', 'bumpR', 'bumpU', 'bumpD');
    var rowChanged = r !== state.row;
    state.row = r; state.col = c;
    var t = tiles[r][c];
    void t.offsetWidth;
    t.classList.add('f');
    stage.classList.toggle('deep', r === 1);
    $('bg').classList.toggle('deep', r === 1);
    if (rowChanged || !quiet) state.heroIdx = 0;
    scheduleHero();
  }

  function bump(dir) {
    var t = tiles[state.row][state.col];
    var cls = 'bump' + dir;
    t.classList.remove(cls); void t.offsetWidth; t.classList.add(cls);
    setTimeout(function () { t.classList.remove(cls); }, 380);
    sound('bump');
  }

  function enterHero() {
    state.zone = 'hero';
    stage.classList.add('heroFocus');
    tiles[state.row][state.col].classList.remove('f');
    clearInterval(heroAuto);
    renderHint(items().length);
    sound('move');
  }
  function leaveHero() {
    state.zone = 'rows';
    stage.classList.remove('heroFocus');
    focus(state.row, state.col, true);
    sound('move');
  }

  // ---------------------------------------------------------------- teclas

  var KEY = { LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40, OK: 13, BACK: 10009, ESC: 27, BKSP: 8, YELLOW: 405, BLUE: 406 };
  var lastKeyAt = 0;

  document.addEventListener('keydown', function (e) {
    var k = e.keyCode;
    if ([37, 38, 39, 40, 13, 8, 27, 10009].indexOf(k) >= 0) e.preventDefault();
    lastInput = Date.now();
    if (state.saver) { hideSaver(); return; }
    if (state.launching) return;
    var now = Date.now();
    if (e.repeat && now - lastKeyAt < 115) return; // mantener apretado: paso firme, no metralleta
    lastKeyAt = now;
    unlockAudio();

    if (state.sheet) return sheetKey(k);
    if (k === KEY.YELLOW) return openSheet('settings');
    if (k === KEY.BLUE) return showSaver();

    if (state.zone === 'hero') return heroKey(k);

    var row = ROWS[state.row];
    if (k === KEY.LEFT) { if (state.col > 0) { focus(state.row, state.col - 1); sound('move'); } else bump('L'); }
    else if (k === KEY.RIGHT) { if (state.col < row.length - 1) { focus(state.row, state.col + 1); sound('move'); } else bump('R'); }
    else if (k === KEY.DOWN) { if (state.row === 0) { focus(1, Math.min(state.col, ROWS[1].length - 1)); sound('move'); } else bump('D'); }
    else if (k === KEY.UP) {
      if (state.row === 1) { focus(0, Math.min(state.col, ROWS[0].length - 1)); sound('move'); }
      else if (items().length) enterHero();
      else bump('U');
    }
    else if (k === KEY.OK) activate();
    else if (k === KEY.BACK || k === KEY.ESC || k === KEY.BKSP) {
      if (state.row === 1) { focus(0, 0); sound('back'); }
      else if (state.col !== 0) { focus(0, 0); sound('back'); }
    }
  });

  document.addEventListener('keyup', function (e) {
    if (e.keyCode !== 13 || state.zone !== 'rows' || state.sheet) return;
    var t = tiles[state.row][state.col]; if (t) t.classList.remove('press');
  });

  function heroKey(k) {
    var n = items().length;
    if (k === KEY.LEFT) { if (state.heroIdx > 0) { state.heroIdx--; renderHero(); sound('move'); } else sound('bump'); }
    else if (k === KEY.RIGHT) { if (state.heroIdx < n - 1) { state.heroIdx++; renderHero(); sound('move'); } else sound('bump'); }
    else if (k === KEY.DOWN || k === KEY.BACK || k === KEY.ESC || k === KEY.BKSP) leaveHero();
    else if (k === KEY.OK) openItem(items()[state.heroIdx]);
  }

  // ---------------------------------------------------------------- abrir cosas

  function activate() {
    var a = app(), t = tiles[state.row][state.col];
    t.classList.add('press');
    sound('select');
    setTimeout(function () { t.classList.remove('press'); }, 160);
    if (a.type === 'settings') return openSheet('settings');
    if (a.type === 'inputs') return openSheet('inputs');
    launchAnim(t, a, function (done) {
      var p = a.via === 'tizentube'
        ? openTizenTube().catch(function () { return svc('/launch?app=youtube'); })
        : svc('/launch?app=' + a.key);
      p.then(function (r) { if (r && r.ok === false) throw new Error(r.error || 'no'); done(true); })
       .catch(function (err) { done(false); toast('No pude abrir ' + a.name + (svcOk ? '' : ': el servicio de Hub no está corriendo') + '.'); });
    });
  }

  function openItem(it) {
    if (!it) return;
    sound('select');
    var t = tiles[state.row][state.col];
    launchAnim(t, app(), function (done) {
      svc('/open?key=' + encodeURIComponent(it.key))
        .then(function (r) { if (r && r.ok === false) throw new Error(); done(true); })
        .catch(function () { done(false); toast('Ese contenido ya no está disponible. Probá abrir la app.'); });
    });
  }

  // El ícono crece hasta llenar la pantalla; al volver, se achica de nuevo hacia su lugar
  var launchFrom = null;
  function launchAnim(tile, a, run) {
    var L = $('launch'), card = tile.querySelector('.card');
    var r = card.getBoundingClientRect();
    var x = (r.left - OX) / S, y = (r.top - OY) / S, w = r.width / S, h = r.height / S;
    launchFrom = 'translate(' + x + 'px,' + y + 'px) scale(' + (w / 1920) + ',' + (h / 1080) + ')';
    state.launching = true;
    L.className = '';
    L.style.transition = 'none';
    L.style.background = a.face;
    L.style.transform = launchFrom;
    L.style.borderRadius = Math.round(20 * 1920 / w) + 'px';
    $('launchGlyph').innerHTML = glyphSvg(a, 1920 / w);
    void L.offsetWidth;
    L.style.transition = '';
    L.className = 'go';
    L.style.transform = 'translate(0,0) scale(1,1)';
    L.style.borderRadius = '0px';
    setTimeout(function () { L.classList.add('full'); }, 260);
    setTimeout(function () {
      run(function (ok) {
        if (ok) { setTimeout(function () { if (!document.hidden) returnAnim(); }, 4000); return; }
        returnAnim();
      });
    }, 480);
  }
  function returnAnim() {
    var L = $('launch');
    if (L.className.indexOf('go') < 0) { state.launching = false; return; }
    L.classList.remove('full');
    L.style.transform = launchFrom;
    L.style.borderRadius = '140px';
    setTimeout(function () { L.className = ''; state.launching = false; }, 520);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    lastInput = Date.now();
    setTimeout(returnAnim, 150);
    refreshFeed();
  });

  // TizenTube es un módulo de TizenBrew: se le pide al servicio de TizenBrew que lo active y se navega a YouTube TV
  function openTizenTube() {
    return new Promise(function (resolve, reject) {
      var ws;
      try { ws = new WebSocket('ws://127.0.0.1:8081'); } catch (e) { return reject(e); }
      var timer = setTimeout(function () { try { ws.close(); } catch (e) {} reject(new Error('timeout')); }, 5000);
      ws.onopen = function () { ws.send(JSON.stringify({ type: 4 })); };
      ws.onerror = function () { clearTimeout(timer); reject(new Error('ws')); };
      ws.onmessage = function (ev) {
        var m; try { m = JSON.parse(ev.data); } catch (e) { return; }
        if (m.type !== 4 || !Array.isArray(m.payload)) return;
        var mdl = m.payload.filter(function (x) { return /tizentube/i.test(x.fullName || ''); })[0];
        clearTimeout(timer);
        if (!mdl) { ws.close(); return reject(new Error('TizenTube no está instalado')); }
        ws.send(JSON.stringify({ type: 5, payload: mdl }));
        setTimeout(function () { location.href = mdl.appPath; resolve({ ok: true }); }, 350);
      };
    });
  }

  // ---------------------------------------------------------------- servicio

  function svc(path) {
    return new Promise(function (resolve, reject) {
      var done = false;
      var t = setTimeout(function () { if (!done) { done = true; reject(new Error('timeout')); } }, 6000);
      fetch(SVC + path, { headers: { 'X-Hub': VERSION } })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (!done) { done = true; clearTimeout(t); resolve(j); } })
        .catch(function (e) { if (!done) { done = true; clearTimeout(t); reject(e); } });
    });
  }

  function refreshFeed() {
    if (DEMO) { feed = demoFeed(); scheduleHero(); return; }
    svc('/feed').then(function (j) {
      svcOk = true;
      feed = (j && j.feed) || {};
      scheduleHero();
    }).catch(function () { svcOk = false; });
  }

  function demoFeed() {
    function pic(s) { return 'https://picsum.photos/seed/' + s + '/1920/1080'; }
    return {
      netflix: [
        { key: 'd1', title: 'Ejemplo de serie', sub: 'T2 · E5 · Quedan 23 min', pct: 64, img: pic('hub-nf-1') },
        { key: 'd2', title: 'Película de ejemplo con nombre largo', sub: 'Quedan 1 h 12 min', pct: 21, img: pic('hub-nf-2') },
        { key: 'd3', title: 'Documental', sub: 'E3 · Quedan 40 min', pct: 35, img: pic('hub-nf-3') }
      ],
      youtube: [
        { key: 'd4', title: 'Un video que dejaste por la mitad', sub: 'Quedan 8 min', pct: 48, img: pic('hub-yt-1') }
      ]
    };
  }

  // ---------------------------------------------------------------- hora y clima

  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function two(n) { return n < 10 ? '0' + n : '' + n; }
  function dateText(d) { var s = DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()]; return s.charAt(0).toUpperCase() + s.slice(1); }

  var lastClock = '';
  function tickClock() {
    var d = new Date(), hm = two(d.getHours()) + ':' + two(d.getMinutes());
    if (hm === lastClock) return;
    lastClock = hm;
    $('time').textContent = hm; $('saverTime').textContent = hm;
    $('date').textContent = dateText(d); $('saverDate').textContent = dateText(d);
  }

  function wDesc(c) {
    if (c === 0) return 'Despejado';
    if (c === 1) return 'Mayormente despejado';
    if (c === 2) return 'Parcialmente nublado';
    if (c === 3) return 'Nublado';
    if (c === 45 || c === 48) return 'Niebla';
    if (c >= 51 && c <= 57) return 'Llovizna';
    if (c >= 61 && c <= 67) return 'Lluvia';
    if (c >= 71 && c <= 77) return 'Nieve';
    if (c >= 80 && c <= 82) return 'Chaparrones';
    if (c >= 95) return 'Tormenta';
    return '';
  }
  function wIcon(c, day) {
    var s = '<svg viewBox="0 0 32 32" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
    var cloud = function (dy) { return '<path transform="translate(0 ' + dy + ')" d="M10 25h13a5.5 5.5 0 0 0 .4-11A8 8 0 0 0 8.6 15.2 5 5 0 0 0 10 25z"/>'; };
    var sun = function (cx, cy, r) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 1.85) + '" stroke-dasharray="2.4 ' + ((2 * Math.PI * r * 1.85) / 8 - 2.4).toFixed(2) + '"/>'; };
    var moon = '<path d="M20.5 4.5a10.5 10.5 0 1 0 7 15.2A8.6 8.6 0 0 1 20.5 4.5z"/>';
    var body;
    if (c === 0 || c === 1) body = day ? sun(16, 16, 5.5) : moon;
    else if (c === 2) body = (day ? '<g opacity=".9">' + sun(11, 11, 3.6) + '</g>' : '<path d="M14 3.5a7 7 0 1 0 5 10 5.7 5.7 0 0 1-5-10z"/>') + cloud(2);
    else if (c === 3) body = cloud(0);
    else if (c === 45 || c === 48) body = '<path d="M5 12h22M8 17h18M5 22h20M10 27h14"/>';
    else if (c >= 95) body = cloud(-4) + '<path d="M17 22l-3.5 5h4.5l-3 4.5"/>';
    else if (c >= 71 && c <= 77) body = cloud(-4) + '<path d="M11 26h.01M16 28h.01M21 26h.01"/>';
    else body = cloud(-4) + '<path d="M11.5 25l-1.5 3.5M16.5 25L15 28.5M21.5 25L20 28.5"/>';
    return s + body + '</svg>';
  }

  function paintWeather() {
    if (!weather) return;
    var ic = wIcon(weather.code, weather.day), txt = wDesc(weather.code);
    $('wicon').innerHTML = ic;
    $('wtemp').textContent = Math.round(weather.temp) + '°';
    $('wdesc').textContent = txt + ' · ' + PLACE.name;
    $('saverWeather').innerHTML = ic + Math.round(weather.temp) + '° · ' + txt + ' en ' + PLACE.name;
  }

  function fetchWeather() {
    var q = 'latitude=' + PLACE.lat + '&longitude=' + PLACE.lon + '&current=temperature_2m,weather_code,is_day&timezone=' + encodeURIComponent(PLACE.tz);
    function use(j) {
      if (!j || !j.current) throw new Error('clima');
      weather = { temp: j.current.temperature_2m, code: j.current.weather_code, day: j.current.is_day === 1, at: Date.now() };
      save('hub.weather', weather);
      paintWeather();
    }
    fetch('https://api.open-meteo.com/v1/forecast?' + q).then(function (r) { return r.json(); }).then(use)
      .catch(function () { svc('/weather?' + q).then(use).catch(function () {}); });
  }

  // ---------------------------------------------------------------- panel lateral

  var sheetOpts = [];

  function openSheet(kind) {
    state.sheet = kind; state.sheetIdx = 0;
    stage.classList.add('sheetOpen');
    $('sheet').classList.add('on');
    sound('select');
    renderSheet();
    if (kind === 'inputs') {
      svc('/inputs').then(function (j) { inputState = (j && j.inputs) || null; if (state.sheet === 'inputs') renderSheet(); }).catch(function () {});
    }
  }
  function closeSheet() {
    state.sheet = null;
    stage.classList.remove('sheetOpen');
    $('sheet').classList.remove('on');
    sound('back');
  }

  var inputState = null;
  var SAVER_STEPS = [3, 6, 12, 0];
  var MOTION = { auto: 'Automáticas', full: 'Completas', lite: 'Livianas' };

  function renderSheet() {
    if (state.sheet === 'settings') {
      $('sheetTitle').textContent = 'Ajustes';
      sheetOpts = [
        { label: 'Sonidos de navegación', value: settings.sound ? 'Sí' : 'No', act: function () { settings.sound = !settings.sound; } },
        { label: 'Salvapantallas', value: settings.saver ? 'A los ' + settings.saver + ' min' : 'Nunca', act: function () { settings.saver = SAVER_STEPS[(SAVER_STEPS.indexOf(settings.saver) + 1) % SAVER_STEPS.length]; } },
        { label: 'Animaciones', value: MOTION[settings.motion], act: function () { settings.motion = settings.motion === 'auto' ? 'full' : settings.motion === 'full' ? 'lite' : 'auto'; applyMotion(); } },
        { label: 'Ver el salvapantallas', value: '', act: function () { closeSheet(); setTimeout(showSaver, 300); } },
        { label: 'Clima', value: 'Recoleta, CABA', dim: true }
      ];
      $('sheetFoot').innerHTML = 'Hub ' + VERSION + (svcOk ? '' : ' · servicio sin conexión') + (perfLite ? ' · modo liviano activo' : '') +
        '<br>Clima: Open-Meteo. Botón amarillo: Ajustes. Botón azul: salvapantallas.';
    } else {
      $('sheetTitle').textContent = 'Entradas';
      sheetOpts = [1, 2, 3].map(function (n) {
        var st = inputState && inputState[n - 1];
        var v = !st || st.connected == null ? '' : st.connected ? 'Conectada' : 'Libre';
        return { label: 'HDMI ' + n, value: v, act: function () { switchInput(n); } };
      });
      $('sheetFoot').innerHTML = 'Experimental. Si tu TV no deja cambiar la entrada desde acá, usá el botón <b>SOURCE</b> del control.';
    }
    $('sheetList').innerHTML = sheetOpts.map(function (o, i) {
      return '<div class="opt' + (i === state.sheetIdx ? ' f' : '') + (o.dim ? ' dim' : '') + '">' + esc(o.label) + '<span>' + esc(o.value) + '</span></div>';
    }).join('');
  }

  function sheetKey(k) {
    if (k === KEY.UP) { if (state.sheetIdx > 0) { state.sheetIdx--; sound('move'); } else sound('bump'); renderSheet(); }
    else if (k === KEY.DOWN) { if (state.sheetIdx < sheetOpts.length - 1) { state.sheetIdx++; sound('move'); } else sound('bump'); renderSheet(); }
    else if (k === KEY.OK) {
      var o = sheetOpts[state.sheetIdx];
      if (o && o.act) { o.act(); save('hub.settings', settings); sound('select'); if (state.sheet) renderSheet(); }
    }
    else if (k === KEY.BACK || k === KEY.ESC || k === KEY.BKSP || k === KEY.LEFT || k === KEY.YELLOW) closeSheet();
  }

  function switchInput(n) {
    toast('Cambiando a HDMI ' + n + '…');
    svc('/input?n=' + n).then(function (r) {
      if (!r || r.ok === false) throw new Error((r && r.error) || 'no');
      closeSheet();
    }).catch(function () { toast('Tu TV no dejó cambiar a HDMI ' + n + ' desde acá. Usá el botón SOURCE.'); });
  }

  // ---------------------------------------------------------------- salvapantallas

  var SAVER_PAL = pal('#02030a', 'rgba(40,70,200,.45)', 'rgba(110,40,190,.35)', 'rgba(20,170,200,.22)', 'rgba(0,10,40,.8)');
  function showSaver() {
    if (state.saver) return;
    state.saver = true;
    paintAurora($('saverAurora'), SAVER_PAL);
    $('saver').classList.add('on');
  }
  function hideSaver() { state.saver = false; $('saver').classList.remove('on'); }

  setInterval(function () {
    tickClock();
    if (!state.saver && settings.saver && !document.hidden && Date.now() - lastInput > settings.saver * 60000) showSaver();
  }, 1000);

  // ---------------------------------------------------------------- sonidos

  var ac = null;
  function unlockAudio() {
    if (ac || !settings.sound) return;
    try { var C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); } catch (e) { ac = null; }
  }
  function sound(kind) {
    if (!settings.sound || !ac) return;
    try {
      var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      var spec = {
        move:   ['sine', 2100, 1650, .035, .045],
        select: ['triangle', 780, 380, .07, .13],
        bump:   ['sine', 190, 130, .08, .09],
        back:   ['sine', 1300, 820, .04, .07]
      }[kind];
      if (!spec) return;
      o.type = spec[0];
      o.frequency.setValueAtTime(spec[1], t);
      o.frequency.exponentialRampToValueAtTime(spec[2], t + spec[4]);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(spec[3], t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + spec[4]);
      o.connect(g); g.connect(ac.destination);
      o.start(t); o.stop(t + spec[4] + 0.02);
    } catch (e) {}
  }

  // ---------------------------------------------------------------- rendimiento

  var perfLite = false;
  function applyMotion() {
    var lite = settings.motion === 'lite' || (settings.motion === 'auto' && perfLite);
    document.documentElement.classList.toggle('lite', lite);
  }
  function measure() {
    var n = 0, start = 0, last = 0, slow = 0;
    function f(ts) {
      if (!start) start = last = ts;
      else { if (ts - last > 40) slow++; last = ts; }
      if (++n < 90) return requestAnimationFrame(f);
      var avg = (last - start) / (n - 1);
      perfLite = avg > 30 || slow > 25;
      applyMotion();
    }
    requestAnimationFrame(f);
  }

  // ---------------------------------------------------------------- aviso

  var toastTimer = null;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, 3800);
  }

  // ---------------------------------------------------------------- arranque

  if (/[?&]shot/.test(location.search)) document.documentElement.classList.add('shot-mode');
  build();
  grain();
  tickClock();
  paintWeather();
  fetchWeather();
  setInterval(fetchWeather, 15 * 60000);
  var at = /[?&]at=(\d),(\d)/.exec(location.search);
  focus(at ? +at[1] : 0, at ? +at[2] : 0);
  clearTimeout(heroTimer);
  renderHero();
  if (/[?&]hero/.test(location.search)) setTimeout(enterHero, 600);
  var sh = /[?&]sheet=(\w+)/.exec(location.search);
  if (sh) setTimeout(function () { openSheet(sh[1]); }, 300);
  if (/[?&]saver/.test(location.search)) setTimeout(showSaver, 300);
  applyMotion();
  setTimeout(measure, 1200);
  svc('/ping').then(function () { svcOk = true; refreshFeed(); }).catch(function () { svcOk = false; if (DEMO) refreshFeed(); });
  setInterval(refreshFeed, 5 * 60000);
})();
