// Hub — servicio (TizenBrew "serviceFile").
// TizenBrew lo ejecuta en la TV con un Node viejo (4.x) dentro de un vm que tiene el objeto `tizen`.
// La página del Hub (servida por TizenBrew en 127.0.0.1:8081) no tiene `tizen`: le pide todo a este servicio.
// Solo ES5 y módulos incluidos en Node.
//
// Seguridad:
// - Escucha solo en 127.0.0.1 y solo responde a pedidos con el header X-Hub (los navegadores lo permiten
//   únicamente desde la página del Hub, tras un preflight CORS).
// - La página nunca manda URLs ni payloads para abrir: manda una clave, y el servicio busca a qué
//   corresponde entre datos que obtuvo él mismo.
// - Toda salida de red tiene timeout y tope de tamaño.
//
// El feed "Seguir viendo" de Samsung (puerto 9013, módulo EBHelper) y el PAYLOAD para abrir cada ítem se
// aprendieron de kingstonbenjamin/tizen-tvhome (MIT), que a su vez lo tomó de AeroTizen (MIT).

var http = require('http');
var fs = require('fs');
var urlMod = require('url');

var PORT = 8098;
var ORIGINS = ['http://127.0.0.1:8081', 'http://localhost:8081'];
var MAX = 3000000;

// storeId: el ID numérico que usan la API REST de la TV (8001) y el feed. names: para encontrar el ID Tizen.
var APPS = {
  netflix: { store: ['3201907018807', '11101200001'], tizen: ['RN1MCdNq8t.Netflix', 'org.tizen.netflix-app'], names: ['netflix'] },
  youtube: { store: ['111299001912'], tizen: ['com.samsung.tv.cobalt-yt', '9Ur5IzDKqV.TizenYouTube'], names: ['youtube'] },
  disney:  { store: ['3201901017640'], tizen: [], names: ['disney+', 'disney plus'] },
  prime:   { store: ['3201910019365', '3201512006785'], tizen: ['evKhCgZelL.AmazonIgnitionLauncher2', 'org.tizen.primevideo'], names: ['prime video', 'amazon prime video'] },
  max:     { store: ['3202301029760'], tizen: [], names: ['hbo max', 'max'] },
  appletv: { store: ['3201807016597'], tizen: [], names: ['apple tv'] },
  spotify: { store: ['3201606009684'], tizen: [], names: ['spotify'] },
  music:   { store: ['3201908019041'], tizen: [], names: ['apple music'] },
  web:     { store: ['3201907018784'], tizen: ['org.tizen.browser'], names: ['internet'] }
};
var FEED_APPS = ['netflix', 'youtube', 'prime', 'disney', 'max', 'appletv'];
var FEED = 'http://127.0.0.1:9013/?module=EBHelper&func=GetItems';

var targets = {}, targetCount = 0;
var feedCache = null, feedAt = 0;
var tizenIds = null;        // nombre en minúsculas -> id Tizen, leído de la TV
var remoteToken = '';
var lastError = '';

// --------------------------------------------------------------- utilidades

function hasTizen() { return typeof tizen !== 'undefined' && tizen && tizen.application; }
function rand() { return Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10); }
function remember(v) { if (++targetCount > 5000) { targets = {}; targetCount = 1; } var k = rand(); targets[k] = v; return k; }
function str(v, max) { return typeof v === 'string' ? v.slice(0, max) : typeof v === 'number' ? String(v) : ''; }
function num(v) { var n = parseFloat(v); return isFinite(n) ? n : 0; }
function webUrl(u) { return typeof u === 'string' && /^https?:\/\//.test(u) && u.length < 2000 ? u : ''; }

function request(method, url, headers, body, cb, opts) {
  opts = opts || {};
  var u = urlMod.parse(url), done = false;
  function finish(err, status, text) { if (done) return; done = true; cb(err, status, text); }
  var req = http.request({ method: method, hostname: u.hostname, port: u.port || 80, path: u.path, headers: headers || {} }, function (res) {
    var chunks = [], size = 0;
    res.on('data', function (c) { size += c.length; if (size > MAX) { req.abort(); return finish(new Error('respuesta muy grande')); } chunks.push(c); });
    res.on('end', function () { finish(null, res.statusCode, Buffer.concat(chunks).toString('utf8')); });
  });
  req.setTimeout(opts.timeout || 5000, function () { req.abort(); finish(new Error('timeout')); });
  req.on('error', function (e) { finish(e); });
  if (body) req.write(body);
  req.end();
}

function json(text) { try { return JSON.parse(text); } catch (e) { return null; } }

// --------------------------------------------------------------- apps

function loadTizenIds(cb) {
  if (tizenIds || !hasTizen()) return cb();
  try {
    tizen.application.getAppsInfo(function (list) {
      tizenIds = {};
      (list || []).forEach(function (a) { if (a && a.name && a.id) tizenIds[String(a.name).toLowerCase()] = a.id; });
      cb();
    }, function () { cb(); });
  } catch (e) { cb(); }
}

function tizenCandidates(key) {
  var app = APPS[key], out = app.tizen.slice();
  if (tizenIds) app.names.forEach(function (n) { if (tizenIds[n] && out.indexOf(tizenIds[n]) < 0) out.unshift(tizenIds[n]); });
  return out;
}

// Primero la API REST de la TV (usa los IDs numéricos que ya comprobamos); si falla, la API Tizen.
function launch(key, cb) {
  var app = APPS[key];
  if (!app) return cb(new Error('app desconocida'));
  var i = 0;
  function rest() {
    if (i >= app.store.length) return viaTizen();
    var id = app.store[i++];
    request('POST', 'http://127.0.0.1:8001/api/v2/applications/' + id, {}, null, function (err, status) {
      if (!err && status === 200) return cb(null);
      rest();
    });
  }
  function viaTizen() {
    if (!hasTizen()) return cb(new Error('la TV no respondió'));
    loadTizenIds(function () {
      var ids = tizenCandidates(key), j = 0;
      (function next() {
        if (j >= ids.length) return cb(new Error('no está instalada o no abrió'));
        var id = ids[j++];
        try { tizen.application.launch(id, function () { cb(null); }, next); } catch (e) { next(); }
      })();
    });
  }
  rest();
}

// Ícono original de la app, tal como viene instalado en la tele
var iconCache = {};
function icon(key, cb) {
  if (!APPS[key]) return cb(new Error('app desconocida'));
  if (iconCache[key]) return cb(null, iconCache[key]);
  if (!hasTizen()) return cb(new Error('sin API Tizen'));
  loadTizenIds(function () {
    var ids = tizenCandidates(key), path = '';
    for (var i = 0; i < ids.length && !path; i++) {
      try { var info = tizen.application.getAppInfo(ids[i]); if (info && info.iconPath) path = String(info.iconPath); } catch (e) {}
    }
    if (!path) return cb(new Error('sin ícono'));
    path = path.replace(/^file:\/\//, '');
    fs.readFile(path, function (err, buf) {
      if (err || !buf || buf.length > MAX) return cb(err || new Error('ícono ilegible'));
      var type = /\.jpe?g$/i.test(path) ? 'image/jpeg' : /\.webp$/i.test(path) ? 'image/webp' : 'image/png';
      iconCache[key] = { type: type, buf: buf };
      cb(null, iconCache[key]);
    });
  });
}

// --------------------------------------------------------------- seguir viendo

function minutesLeft(dur, pos) {
  if (!(dur > pos)) return '';
  var m = Math.round((dur - pos) / (dur > 100000 ? 60000 : 60));
  if (m < 1) return '';
  if (m < 60) return 'Quedan ' + m + ' min';
  return 'Quedan ' + Math.floor(m / 60) + ' h ' + (m % 60) + ' min';
}

function feedFor(key, cb) {
  var stores = APPS[key].store, i = 0;
  (function next() {
    if (i >= stores.length) return cb([]);
    var storeId = stores[i++];
    request('GET', FEED + '&_k=' + rand(), { app_id: storeId }, null, function (err, status, text) {
      var records = !err && json(text);
      if (!Array.isArray(records)) return next();
      var seen = {}, out = [];
      records.slice(0, 60).forEach(function (r) {
        if (!r || typeof r !== 'object' || String(r.app_id) !== storeId) return;
        var title = str(r.content_title, 200), cid = str(r.content_id, 300), payload = str(r.payload, 16000);
        if (!title || !cid || !payload || seen[cid]) return;
        seen[cid] = true;
        var dur = num(r.duration), pos = num(r.playback), ts = num(r.timestamp);
        if (ts > 1e11) ts = ts / 1000;
        var parts = [];
        if (num(r.season) && num(r.episode)) parts.push('T' + num(r.season) + ' · E' + num(r.episode));
        var left = minutesLeft(dur, pos); if (left) parts.push(left);
        out.push({
          key: remember({ kind: 'item', app: key, payload: payload }),
          title: title, sub: parts.join(' · '),
          pct: dur > 0 ? Math.min(100, Math.round(pos / dur * 100)) : 0,
          img: webUrl(r.background_url) || webUrl(r.image_url) || webUrl(r.thumbnail_url),
          ts: ts
        });
      });
      if (!out.length) return next();
      out.sort(function (a, b) { return b.ts - a.ts; });
      cb(out.slice(0, 8));
    }, { timeout: 4000 });
  })();
}

function allFeeds(cb) {
  if (feedCache && Date.now() - feedAt < 60000) return cb(feedCache);
  var res = {}, left = FEED_APPS.length;
  FEED_APPS.forEach(function (k) {
    feedFor(k, function (list) {
      if (list.length) res[k] = list;
      if (--left === 0) { feedCache = res; feedAt = Date.now(); cb(res); }
    });
  });
}

function openItem(t, cb) {
  if (!hasTizen()) return cb(new Error('sin API Tizen'));
  loadTizenIds(function () {
    var ids = tizenCandidates(t.app), j = 0;
    var data = [new tizen.ApplicationControlData('PAYLOAD', [JSON.stringify({ values: t.payload })])];
    var control = new tizen.ApplicationControl('http://tizen.org/appcontrol/operation/view', null, null, null, data);
    (function next() {
      if (j >= ids.length) return launch(t.app, cb); // si no hay deep link, al menos abrir la app
      var id = ids[j++];
      try { tizen.application.launchAppControl(control, id, function () { cb(null); }, next); } catch (e) { next(); }
    })();
  });
}

// --------------------------------------------------------------- entradas (experimental)

function inputs(cb) {
  var out = [1, 2, 3].map(function (n) { return { name: 'HDMI ' + n, connected: null }; });
  if (!hasTizen()) return cb(out);
  try {
    tizen.systeminfo.getPropertyValue('VIDEOSOURCE', function (vs) {
      (vs.connected || []).forEach(function (s) { if (s.type === 'HDMI' && out[s.number - 1]) out[s.number - 1].connected = true; });
      (vs.disconnected || []).forEach(function (s) { if (s.type === 'HDMI' && out[s.number - 1]) out[s.number - 1].connected = false; });
      cb(out);
    }, function () { cb(out); });
  } catch (e) { cb(out); }
}

// Manda una tecla por la API de control remoto de la propia TV. La primera vez la TV puede pedir permiso.
function sendKey(key, cb) {
  var WS;
  try { WS = require('ws'); } catch (e) { return cb(new Error('sin cliente WebSocket')); }
  var name = new Buffer('Hub').toString('base64');
  var path = '/api/v2/channels/samsung.remote.control?name=' + name;
  attempt('ws://127.0.0.1:8001' + path, function (err) {
    if (!err) return cb(null);
    attempt('wss://127.0.0.1:8002' + path + (remoteToken ? '&token=' + remoteToken : ''), cb);
  });
  function attempt(u, done) {
    var ws, fin = false, timer;
    function end(e) { if (fin) return; fin = true; clearTimeout(timer); try { ws.close(); } catch (x) {} done(e); }
    try { ws = new WS(u, { rejectUnauthorized: false }); } catch (e) { return done(e); }
    timer = setTimeout(function () { end(new Error('la TV no respondió')); }, 20000);
    ws.on('message', function (m) {
      var j = json(String(m));
      if (!j) return;
      if (j.event === 'ms.channel.connect') {
        if (j.data && j.data.token) remoteToken = String(j.data.token);
        ws.send(JSON.stringify({ method: 'ms.remote.control', params: { Cmd: 'Click', DataOfCmd: key, Option: 'false', TypeOfRemote: 'SendRemoteKey' } }));
        setTimeout(function () { end(null); }, 400);
      } else if (j.event === 'ms.channel.unauthorized' || j.event === 'ms.channel.timeOut') end(new Error('la TV no lo autorizó'));
    });
    ws.on('error', function (e) { end(e); });
    ws.on('close', function () { end(new Error('conexión cerrada')); });
  }
}

// --------------------------------------------------------------- clima (respaldo si la página no llega)

function weather(query, cb) {
  if (!/^[a-zA-Z0-9_=&.,%\-]+$/.test(query) || query.length > 400) return cb(new Error('consulta inválida'));
  request('GET', 'http://api.open-meteo.com/v1/forecast?' + query, {}, null, function (err, status, text) {
    var j = !err && status === 200 && json(text);
    if (!j) return cb(err || new Error('sin clima'));
    cb(null, j);
  }, { timeout: 6000 });
}

// --------------------------------------------------------------- servidor

http.createServer(function (req, res) {
  var origin = req.headers.origin, okOrigin = origin && ORIGINS.indexOf(origin) >= 0;
  function send(code, body) {
    var h = { 'Content-Type': 'application/json; charset=utf-8', 'Vary': 'Origin', 'Cache-Control': 'no-store' };
    if (okOrigin) { h['Access-Control-Allow-Origin'] = origin; h['Access-Control-Allow-Methods'] = 'GET, OPTIONS'; h['Access-Control-Allow-Headers'] = 'X-Hub'; }
    res.writeHead(code, h);
    res.end(JSON.stringify(body));
  }
  function reply(err, extra) {
    if (err) { lastError = String(err.message || err); return send(200, { ok: false, error: lastError }); }
    var b = { ok: true }; if (extra) for (var k in extra) b[k] = extra[k];
    send(200, b);
  }

  if (req.method === 'OPTIONS') return send(204, {});
  if (origin && !okOrigin) return send(403, { ok: false, error: 'origen no permitido' });
  var u = urlMod.parse(req.url, true), p = u.pathname, q = u.query;
  if (p === '/icon') {
    return icon(String(q.app || ''), function (err, ic) {
      if (err) return send(404, { ok: false, error: String(err.message || err) });
      var h = { 'Content-Type': ic.type, 'Cache-Control': 'max-age=86400' };
      if (okOrigin) h['Access-Control-Allow-Origin'] = origin;
      res.writeHead(200, h);
      res.end(ic.buf);
    });
  }
  if (!req.headers['x-hub']) return send(403, { ok: false, error: 'falta X-Hub' });

  try {
    if (p === '/ping') return reply(null, { tizen: !!hasTizen(), node: process.version, error: lastError });
    if (p === '/launch') return launch(String(q.app || ''), reply);
    if (p === '/feed') return allFeeds(function (f) { reply(null, { feed: f }); });
    if (p === '/open') {
      var t = targets[String(q.key || '')];
      if (!t) return reply(new Error('el ítem venció, probá de nuevo'));
      return openItem(t, reply);
    }
    if (p === '/inputs') return inputs(function (list) { reply(null, { inputs: list }); });
    if (p === '/input') {
      var n = parseInt(q.n, 10);
      if (!(n >= 1 && n <= 4)) return reply(new Error('entrada inválida'));
      return sendKey('KEY_HDMI' + n, reply);
    }
    if (p === '/weather') return weather(String(req.url.split('?')[1] || ''), function (err, j) { if (err) return reply(err); send(200, j); });
    send(404, { ok: false, error: 'no existe' });
  } catch (e) {
    reply(e);
  }
}).listen(PORT, '127.0.0.1');
