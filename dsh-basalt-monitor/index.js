// Host half of the DSH Basalt monitor bundle.
//
// One polling loop per profile reads Basalt's GET /metrics, keeps the latest
// snapshot in memory, and serves same-origin JSON routes for the Client half.
// The API key never leaves the Host: it is stored in the DSH credential store
// under API_KEY_REF and only attached to the outgoing Basalt request.

const DEFAULT_BASE_URL = 'http://127.0.0.1:8686';
const API_KEY_REF = 'BASALT_MONITOR_API_KEY';
const POLL_INTERVAL_MS = 2000;
const REQUEST_TIMEOUT_MS = 6000;
const ROUTE_STATE = '/basalt-monitor/state';
const ROUTE_CONFIG = '/basalt-monitor/config';
const ROUTE_RECONNECT = '/basalt-monitor/reconnect';
const MAX_BODY_BYTES = 64 * 1024;

export const inject = ['webServer', 'credentials', 'configEditor'];
export const name = 'basalt-monitor';

function failure(code, detail) {
  const error = new Error(detail || code);
  error.code = code;
  return error;
}

function safeDetail(error) {
  if (!error) return '';
  const text = typeof error === 'string' ? error : error.message || String(error);
  return String(text).replace(/\s+/g, ' ').trim().slice(0, 240);
}

function normalizeBaseUrl(input) {
  let text = String(input ?? '').trim();
  if (!text) text = DEFAULT_BASE_URL;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) text = `http://${text}`;
  const scheme = /^([a-z][a-z0-9+.-]*):\/\//i.exec(text);
  if (!scheme || !/^https?$/i.test(scheme[1])) {
    throw failure('invalid-url', 'Basalt address must start with http:// or https://');
  }
  if (!/^https?:\/\/[^\s/?#]+(\/\S*)?$/i.test(text)) {
    throw failure('invalid-url', `Invalid Basalt address: ${text}`);
  }
  return text.replace(/\/+$/, '');
}

function networkCode(error) {
  const candidates = [
    error && error.cause,
    error,
    error && error.cause && Array.isArray(error.cause.errors) ? error.cause.errors[0] : null,
    Array.isArray(error && error.errors) ? error.errors[0] : null,
  ];
  for (const candidate of candidates) {
    if (candidate && typeof candidate.code === 'string' && /^[A-Z0-9_]{2,}$/.test(candidate.code)) {
      return candidate.code;
    }
  }
  return '';
}

function sendJson(res, status, payload) {
  if (res.writableEnded) return;
  const text = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(text);
}

function methodNotAllowed(res, allow) {
  res.setHeader('Allow', allow);
  sendJson(res, 405, { ok: false, error: { code: 'method-not-allowed', detail: `Use ${allow}` } });
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    let done = false;
    const chunks = [];
    req.on('data', (chunk) => {
      if (done) return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        done = true;
        reject(failure('bad-request', 'Request body is too large'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (done) return;
      done = true;
      const text = Buffer.concat(chunks).toString('utf8').trim();
      if (!text) return resolve({});
      try {
        resolve(JSON.parse(text));
      } catch {
        reject(failure('bad-json', 'Request body is not valid JSON'));
      }
    });
    req.on('error', (error) => {
      if (done) return;
      done = true;
      reject(error);
    });
  });
}

async function responseErrorDetail(response) {
  let text = '';
  try {
    text = await response.text();
  } catch {
    return '';
  }
  let detail = text.replace(/\s+/g, ' ').trim();
  try {
    const parsed = JSON.parse(text);
    const value =
      parsed && typeof parsed === 'object'
        ? (parsed.error && typeof parsed.error === 'object' ? parsed.error.message : parsed.error) || parsed.message
        : null;
    if (typeof value === 'string' && value.trim()) detail = value.trim();
  } catch {
    // Not JSON: keep the plain-text excerpt.
  }
  return detail.slice(0, 200);
}

export function apply(ctx, config = {}) {
  const entry = ctx.fiber && ctx.fiber.entry;
  const editor = typeof ctx.get === 'function' ? ctx.get('configEditor') : undefined;

  let revision = 0;
  const initialBase = () => {
    try {
      return normalizeBaseUrl(config && config.baseUrl);
    } catch {
      return typeof (config && config.baseUrl) === 'string' && config.baseUrl
        ? config.baseUrl
        : DEFAULT_BASE_URL;
    }
  };
  let state = {
    status: 'connecting',
    error: null,
    baseUrl: initialBase(),
    hasApiKey: false,
    lastOk: null,
    lastAttempt: null,
    revision: 0,
    snap: null,
  };

  let disposed = false;
  let generation = 0;
  let timer = null;
  let inflight = null;

  function publish(patch) {
    revision += 1;
    state = { ...state, ...patch, revision };
  }

  function clearScheduled() {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  }

  function schedule(gen) {
    clearScheduled();
    if (disposed || gen !== generation) return;
    timer = setTimeout(() => {
      timer = null;
      void attempt(gen);
    }, POLL_INTERVAL_MS);
  }

  async function keyInfo() {
    try {
      const info = await ctx.credentials.describe(API_KEY_REF);
      return {
        hasApiKey: Boolean(info && info.configured),
        masked: info && typeof info.masked === 'string' ? info.masked : null,
      };
    } catch {
      return { hasApiKey: false, masked: null };
    }
  }

  async function attempt(gen) {
    if (disposed || gen !== generation) return;

    let baseUrl;
    try {
      baseUrl = normalizeBaseUrl(config && config.baseUrl);
    } catch (error) {
      publish({
        status: 'error',
        error: { code: error.code || 'invalid-url', detail: safeDetail(error) },
        lastAttempt: Date.now(),
      });
      return;
    }

    let key = '';
    try {
      const resolved = await ctx.credentials.resolve(API_KEY_REF);
      key = resolved && typeof resolved.value === 'string' ? resolved.value : '';
    } catch (error) {
      if (disposed || gen !== generation) return;
      publish({
        baseUrl,
        hasApiKey: false,
        status: 'error',
        error: { code: 'credentials', detail: safeDetail(error) },
        lastAttempt: Date.now(),
      });
      return;
    }
    if (disposed || gen !== generation) return;
    publish({ baseUrl, hasApiKey: Boolean(key), lastAttempt: Date.now() });

    const controller = new AbortController();
    inflight = controller;
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(`${baseUrl}/metrics`, {
        method: 'GET',
        headers: key ? { Authorization: `Bearer ${key}` } : {},
        signal: controller.signal,
        cache: 'no-store',
      });
      if (disposed || gen !== generation) return;

      if (!response.ok) {
        const detail = await responseErrorDetail(response);
        if (response.status === 401 || response.status === 403) {
          publish({
            status: 'unauthorized',
            error: { code: 'http', status: response.status, detail: detail || `HTTP ${response.status}` },
          });
        } else {
          publish({
            status: 'error',
            error: {
              code: 'http',
              status: response.status,
              detail: `HTTP ${response.status}${detail ? `: ${detail}` : ''}`,
            },
          });
        }
        // Any failed attempt stops automatic polling. The next attempt only
        // starts from Reconnect or from applying changed settings.
        return;
      }

      let data;
      try {
        data = await response.json();
      } catch (error) {
        publish({ status: 'error', error: { code: 'invalid-json', detail: safeDetail(error) } });
        return;
      }
      if (disposed || gen !== generation) return;
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        publish({ status: 'error', error: { code: 'invalid-json', detail: 'Expected a JSON object' } });
        return;
      }

      const metricKeys = [
        'engine',
        'live',
        'hardware',
        'hardware_static',
        'totals',
        'requests',
        'history',
        'best',
        'started',
        'models',
      ];
      if (!metricKeys.some((key) => data[key] !== undefined)) {
        publish({
          status: 'error',
          error: { code: 'invalid-json', detail: 'Response does not look like Basalt metrics' },
        });
        return;
      }

      publish({ status: 'online', error: null, snap: data, lastOk: Date.now() });
      schedule(gen);
    } catch (error) {
      if (disposed || gen !== generation) return;
      if (error && error.name === 'AbortError') {
        publish({ status: 'offline', error: { code: 'timeout', detail: '' } });
      } else {
        const code = networkCode(error);
        publish({
          status: 'offline',
          error: { code: 'unreachable', detail: code || safeDetail(error) },
        });
      }
      // Network failures deliberately do not schedule another attempt.
    } finally {
      clearTimeout(timeout);
      if (inflight === controller) inflight = null;
    }
  }

  function reconnect() {
    if (disposed) return;
    generation += 1;
    clearScheduled();
    if (inflight) {
      try {
        inflight.abort();
      } catch {
        // Already settled.
      }
      inflight = null;
    }
    publish({ status: 'connecting', error: null, snap: null });
    void attempt(generation);
  }

  async function handleState(req, res) {
    if (req.method !== 'GET') return methodNotAllowed(res, 'GET');
    sendJson(res, 200, state);
  }

  async function handleReconnect(req, res) {
    if (req.method !== 'POST') return methodNotAllowed(res, 'POST');
    reconnect();
    sendJson(res, 200, { ok: true });
  }

  async function handleConfig(req, res) {
    if (req.method === 'GET') {
      const info = await keyInfo();
      sendJson(res, 200, {
        baseUrl: state.baseUrl,
        defaultBaseUrl: DEFAULT_BASE_URL,
        hasApiKey: info.hasApiKey,
        masked: info.masked,
      });
      return;
    }
    if (req.method !== 'POST') return methodNotAllowed(res, 'GET, POST');

    let body;
    try {
      body = await readJson(req);
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        throw failure('bad-request', 'Expected a JSON object');
      }
    } catch (error) {
      sendJson(res, 400, {
        ok: false,
        error: { code: error.code || 'bad-request', detail: safeDetail(error) },
      });
      return;
    }

    try {
      let nextBaseUrl = null;
      let baseChanged = false;
      if (Object.prototype.hasOwnProperty.call(body, 'baseUrl')) {
        nextBaseUrl = normalizeBaseUrl(body.baseUrl);
        let current = null;
        try {
          current = normalizeBaseUrl(config && config.baseUrl);
        } catch {
          current = null;
        }
        baseChanged = nextBaseUrl !== current;
      }

      let nextKey = null;
      let clearKey = false;
      if (body.clearApiKey === true) {
        clearKey = true;
      } else if (body.apiKey !== undefined && body.apiKey !== null) {
        if (typeof body.apiKey !== 'string') throw failure('bad-request', 'apiKey must be a string');
        const value = body.apiKey.trim();
        if (value) nextKey = value;
      }

      if (baseChanged && (!entry || !editor || typeof editor.edit !== 'function')) {
        throw failure('not-writable', 'The profile configuration cannot be edited from this plugin');
      }

      if (clearKey) {
        await ctx.credentials.unset(API_KEY_REF);
      } else if (nextKey !== null) {
        await ctx.credentials.set(API_KEY_REF, nextKey);
      }

      if (baseChanged) {
        await editor.edit(entry, (raw) => ({ ...raw, baseUrl: nextBaseUrl }));
        // Editing an ordinary Config field recomposes the plugin row. The new
        // instance boots with nextBaseUrl and starts its own first attempt.
        sendJson(res, 200, { ok: true, baseUrl: nextBaseUrl, restarted: true });
        return;
      }

      reconnect();
      const info = await keyInfo();
      sendJson(res, 200, {
        ok: true,
        baseUrl: nextBaseUrl !== null ? nextBaseUrl : state.baseUrl,
        hasApiKey: info.hasApiKey,
        masked: info.masked,
      });
    } catch (error) {
      sendJson(res, error && error.code === 'not-writable' ? 409 : 400, {
        ok: false,
        error: { code: (error && error.code) || 'save-failed', detail: safeDetail(error) },
      });
    }
  }

  ctx.effect(
    () => ctx.webServer.register({ kind: 'exact', path: ROUTE_STATE, handler: handleState }),
    'basalt-monitor: state route',
  );
  ctx.effect(
    () => ctx.webServer.register({ kind: 'exact', path: ROUTE_CONFIG, handler: handleConfig }),
    'basalt-monitor: config route',
  );
  ctx.effect(
    () => ctx.webServer.register({ kind: 'exact', path: ROUTE_RECONNECT, handler: handleReconnect }),
    'basalt-monitor: reconnect route',
  );

  ctx.effect(() => {
    disposed = false;
    generation += 1;
    void attempt(generation);
    return () => {
      disposed = true;
      generation += 1;
      clearScheduled();
      if (inflight) {
        try {
          inflight.abort();
        } catch {
          // Already settled.
        }
        inflight = null;
      }
    };
  }, 'basalt-monitor: metrics poller');
}
