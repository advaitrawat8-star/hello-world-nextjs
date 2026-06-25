'use strict';
/**
 * Crema backend — a small, dependency-light Express API.
 *
 *   GET  /api/health           liveness + version
 *   POST /api/coach            run the Dial-In Coach on a shot { doseIn, yieldOut, timeSec, targetRatio, taste }
 *   GET  /api/beans            list beans
 *   POST /api/beans            create a bean
 *   GET  /api/shots            list shots (scored)
 *   POST /api/shots            log a shot (server scores it via the coach)
 *   DELETE /api/shots/:id      remove a shot
 *   GET  /api/stats            aggregate stats
 *   POST /api/sync             replace beans+shots in one shot (cloud sync from the app)
 *
 * Runs with zero external deps (uses Node's http) so it boots anywhere, but
 * exposes an Express-style router for readability.
 */
const http = require('http');
const { coach } = require('./coach');
const { read, write } = require('./store');

const VERSION = '1.0.0';
const PORT = process.env.PORT || 4000;

function uid(p = '') {
  return p + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

function scoreShot(shot) {
  const res = coach({
    doseIn: shot.doseIn,
    yieldOut: shot.yieldOut,
    timeSec: shot.timeSec,
    targetRatio: shot.targetRatio || 2,
    taste: shot.taste,
  });
  return { ...shot, score: res.score, ratioLabel: res.ratioLabel };
}

function send(res, code, body) {
  const data = JSON.stringify(body);
  res.writeHead(code, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
  });
  res.end(data);
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const p = url.pathname;
  const method = req.method;

  if (method === 'OPTIONS') return send(res, 204, {});

  try {
    if (p === '/api/health' && method === 'GET') {
      return send(res, 200, { ok: true, version: VERSION, service: 'crema-api' });
    }

    if (p === '/api/coach' && method === 'POST') {
      const body = await readBody(req);
      return send(res, 200, coach(body));
    }

    if (p === '/api/beans' && method === 'GET') {
      return send(res, 200, { beans: read().beans });
    }

    if (p === '/api/beans' && method === 'POST') {
      const body = await readBody(req);
      const db = read();
      const bean = { id: uid('b_'), createdAt: Date.now(), ...body };
      db.beans.unshift(bean);
      write(db);
      return send(res, 201, bean);
    }

    if (p === '/api/shots' && method === 'GET') {
      return send(res, 200, { shots: read().shots });
    }

    if (p === '/api/shots' && method === 'POST') {
      const body = await readBody(req);
      const db = read();
      const shot = scoreShot({ id: uid('s_'), createdAt: Date.now(), targetRatio: 2, ...body });
      db.shots.unshift(shot);
      write(db);
      return send(res, 201, shot);
    }

    if (p.startsWith('/api/shots/') && method === 'DELETE') {
      const id = p.split('/').pop();
      const db = read();
      const before = db.shots.length;
      db.shots = db.shots.filter((s) => s.id !== id);
      write(db);
      return send(res, 200, { ok: true, removed: before - db.shots.length });
    }

    if (p === '/api/stats' && method === 'GET') {
      const { shots } = read();
      if (!shots.length) return send(res, 200, { count: 0 });
      const scores = shots.map((s) => s.score || 0);
      const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
      const best = Math.max(...scores);
      const tasteCounts = {};
      shots.forEach((s) => s.taste && (tasteCounts[s.taste] = (tasteCounts[s.taste] || 0) + 1));
      return send(res, 200, { count: shots.length, avg, best, tasteCounts });
    }

    if (p === '/api/sync' && method === 'POST') {
      const body = await readBody(req);
      const db = read();
      if (Array.isArray(body.beans)) db.beans = body.beans;
      if (Array.isArray(body.shots)) db.shots = body.shots.map(scoreShot);
      write(db);
      return send(res, 200, { ok: true, counts: { beans: db.beans.length, shots: db.shots.length } });
    }

    return send(res, 404, { error: 'Not found', path: p });
  } catch (err) {
    return send(res, 500, { error: String(err && err.message ? err.message : err) });
  }
});

server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`☕ Crema API v${VERSION} listening on http://localhost:${PORT}`);
});

module.exports = server;
