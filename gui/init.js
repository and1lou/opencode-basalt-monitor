// Basalt Monitor: the window half of the OpenCode Desktop plugin. It polls
// Basalt's /metrics endpoint and draws the runtime state in a side panel.
const plugin = require("@opencode/plugin");
const ui = require("@opencode/ui");

const REFRESH_SECONDS = 2;
const MAX_REQUESTS = 8;
const CHART_POINTS = 30;

// I18n.T is bound in defineWindow; until then keys pass through unchanged.
let t = (key) => key;

const STATE = {
  idle: { label: "state.idle", variant: "neutral" },
  reading: { label: "state.reading", variant: "accent" },
  generating: { label: "state.generating", variant: "accent" },
  loading: { label: "state.loading", variant: "warning" },
  asleep: { label: "state.asleep", variant: "subtle" },
  error: { label: "state.error", variant: "danger" },
  offline: { label: "state.offline", variant: "neutral" },
};

const num = (v) => typeof v === "number" && Number.isFinite(v);
const pad2 = (n) => String(n).padStart(2, "0");
const int = (n) => (num(n) ? Math.round(n).toLocaleString("en-US") : "—");
const rate = (n) => (num(n) ? (n >= 100 ? n.toFixed(0) : n.toFixed(1)) : "—");
const gib = (bytes) => (num(bytes) ? (bytes / 1024 ** 3).toFixed(1) : "—");
const pct = (v, digits = 0) => (num(v) ? `${(v * 100).toFixed(digits)}%` : "—");
const clock = (seconds) => {
  if (!num(seconds)) return "—";
  const d = new Date(seconds * 1000);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
};
const short = (n) => {
  if (!num(n)) return "—";
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${Math.round(n / 1e3)}k`;
  return String(Math.round(n));
};
const duration = (seconds) => {
  if (!num(seconds) || seconds < 0) return "—";
  if (seconds < 60) return t("duration.seconds", { count: Math.round(seconds) });
  if (seconds < 3600) return t("duration.minutes", { count: Math.floor(seconds / 60) });
  return t("duration.hours", { hours: Math.floor(seconds / 3600), minutes: Math.floor((seconds % 3600) / 60) });
};
const tail = (a, n) => (Array.isArray(a) ? a.slice(-n) : []);
const toneFor = (p) => (p >= 92 ? "danger" : p >= 80 ? "warning" : "accent");

function prefillRate(reqs) {
  for (const r of reqs) {
    const read = num(r.prompt_tokens) ? r.prompt_tokens - (num(r.reused) ? r.reused : 0) : 0;
    if (read >= 512 && num(r.prompt_ms) && r.prompt_ms > 0) return read / (r.prompt_ms / 1000);
  }
  return null;
}

function card(title, children) {
  return ui.col(
    { w: "full", gap: 8, pad: 12, radius: 10, fill: "surface-1", border: "border-weak", borderWidth: 1 },
    [ui.text(title, { size: 12, weight: "semibold", color: "text-weak" }), ...children],
  );
}

function detailGrid(items) {
  return ui.row(
    { w: "full", cols: 2, gap: 8 },
    items.map(([label, value]) =>
      ui.col({ gap: 1 }, [
        ui.text(label, { size: 11, color: "text-weaker" }),
        ui.text(value, { size: 12, weight: "semibold", tabular: true, truncate: true }),
      ]),
    ),
  );
}

function barRow(label, right, value, max, tone) {
  const safeMax = num(max) && max > 0 ? max : 1;
  const safeValue = num(value) ? Math.max(0, Math.min(value, safeMax)) : 0;
  return ui.col({ w: "full", gap: 4 }, [
    ui.row({ w: "full", justify: "between", align: "center", gap: 8 }, [
      ui.text(label, { size: 12, color: "text-weak" }),
      ui.text(right, { size: 12, tabular: true }),
    ]),
    ui.progressBar({ value: safeValue, max: safeMax, tone, height: 6, label }),
  ]);
}

function rateCard(label, value, hint, values, color) {
  const data = tail(values, CHART_POINTS);
  const children = [
    ui.text(label, { size: 11, color: "text-weak" }),
    ui.row({ align: "center", gap: 4 }, [
      ui.metric({ value: num(value) ? value : 0, text: num(value) && value > 0 ? rate(value) : "—", size: 20, weight: "semibold" }),
      ui.text("tok/s", { size: 11, color: "text-weaker" }),
    ]),
  ];
  if (data.length && data.some((v) => num(v))) {
    children.push(
      ui.chart({
        kind: "sparkline",
        w: "full",
        height: 26,
        series: [{ name: label, values: data, color }],
        range: [0, Math.max(1, Math.max(...data) * 1.15)],
      }),
    );
  } else {
    children.push(ui.text(hint, { size: 11, color: "text-weaker", truncate: true }));
  }
  if (data.length && hint) children.push(ui.text(hint, { size: 11, color: "text-weaker", truncate: true }));
  return ui.col(
    { grow: 1, gap: 4, pad: 10, radius: 8, fill: "bg-weak", border: "border-weak", borderWidth: 1 },
    children,
  );
}

function miniStat(label, value) {
  return ui.col({ gap: 2, pad: 8, radius: 8, fill: "bg-weak" }, [
    ui.text(label, { size: 11, color: "text-weaker", truncate: true }),
    ui.text(value, { size: 15, weight: "semibold", tabular: true }),
  ]);
}

function header(snap, state) {
  const eng = (snap && snap.engine) || {};
  const model = eng.model || (snap && snap.models && snap.models[0] && snap.models[0].id) || "Basalt";
  const liveState = state.offline
    ? STATE.offline
    : STATE[(snap && snap.live && snap.live.state) || "idle"] || STATE.idle;
  const meta = [
    eng.version ? `v${eng.version}` : "",
    eng.quant || "",
    eng.kv ? `KV ${eng.kv}` : "",
  ].filter(Boolean).join(" · ");
  const uptime = !state.offline && snap && num(snap.started) ? t("header.uptime", { duration: duration(Date.now() / 1000 - snap.started) }) : "";
  const updated = state.offline
    ? state.lastOk ? t("header.lastUpdatedAt", { time: clock(state.lastOk / 1000) }) : t("header.neverConnected")
    : state.lastOk ? t("header.updatedAt", { time: clock(state.lastOk / 1000) }) : t("header.waiting");
  return ui.row({ w: "full", align: "center", justify: "between", gap: 8 }, [
    ui.col({ gap: 3, grow: 1, shrink: true }, [
      ui.row({ align: "center", gap: 6 }, [
        ui.text(model, { size: 14, weight: "semibold", truncate: true }),
        ui.badge({ text: t(liveState.label), variant: liveState.variant }),
      ]),
      ui.text(meta || "Basalt", { size: 11, color: "text-weak", truncate: true }),
      ui.text([updated, uptime].filter(Boolean).join(" · "), { size: 11, color: "text-weaker", truncate: true }),
    ]),
    ui.row({ gap: 4, align: "center" }, [
      ui.iconButton({
        icon: "sliders",
        label: t("header.settings"),
        help: t("header.settings"),
        variant: "ghost",
        size: "small",
        onPress: () => state.onSettings(),
      }),
      ui.button({
        text: t("header.refresh"),
        icon: "refresh",
        size: "small",
        variant: "ghost",
        loading: state.busy,
        disabled: state.busy,
        onPress: () => state.onRefresh(),
      }),
    ]),
  ]);
}

function liveCard(snap) {
  const live = snap.live || {};
  const eng = snap.engine || {};
  const reqs = Array.isArray(snap.requests) ? snap.requests : [];
  const last = reqs[0] || null;
  const hist = snap.history || {};
  const generating = live.state === "generating";
  const reading = live.state === "reading";
  const decode = num(live.tok_s) ? live.tok_s : last && num(last.decode_tok_s) ? last.decode_tok_s : null;
  const prefill = num(live.prefill_tok_s_mean) && live.prefill_tok_s_mean > 0 ? live.prefill_tok_s_mean : prefillRate(reqs);
  const ctxCap = (live.kv && live.kv.capacity_tokens) || eng.context || 0;
  const ctxUsed =
    (live.kv && live.kv.used_tokens) ||
    (last ? (last.prompt_tokens || 0) + (last.output_tokens || 0) : 0);
  const ctxPct = ctxCap > 0 ? ctxUsed / ctxCap : 0;
  const slots = live.slots || {};
  const active = slots.active ?? 0;
  const total = slots.total ?? 0;
  const queued = live.queued ?? slots.queue_depth ?? 0;

  return card(t("live.title"), [
    ui.row({ w: "full", gap: 8 }, [
      rateCard(
        t("live.decode"),
        decode,
        generating
          ? t("live.decode.generating")
          : last
            ? t("live.decode.last", { time: clock(last.time) })
            : t("live.decode.none"),
        hist.tok_s,
        "accent",
      ),
      rateCard(
        t("live.prefill"),
        prefill,
        reading ? t("live.prefill.reading") : t("live.prefill.last"),
        hist.prefill_tok_s_mean,
        "status-info",
      ),
    ]),
    barRow(
      t("live.context"),
      `${int(ctxUsed)} / ${int(ctxCap)}`,
      ctxUsed,
      ctxCap,
      toneFor(ctxPct),
    ),
    detailGrid([
      [t("live.activeSlots"), `${active} / ${total}`],
      [t("live.queued"), String(queued)],
    ]),
  ]);
}

function hardwareCard(snap) {
  const hw = snap.hardware || {};
  const st = snap.hardware_static || {};
  const eng = snap.engine || {};
  const gpu = Array.isArray(hw.gpus) && hw.gpus[0] ? hw.gpus[0] : {};
  const gst = Array.isArray(st.gpus) && st.gpus[0] ? st.gpus[0] : {};
  const gpuName = gst.name || "GPU";
  const vramUsed = num(gpu.mem_used) ? gpu.mem_used : 0;
  const vramTotal = num(gpu.mem_total) ? gpu.mem_total : 0;
  const vramPct = vramTotal > 0 ? vramUsed / vramTotal : 0;
  const ramUsed = num(hw.ram_used) ? hw.ram_used : 0;
  const ramTotal = num(hw.ram_total) ? hw.ram_total : 0;
  const ramPct = ramTotal > 0 ? ramUsed / ramTotal : 0;
  const util = num(gpu.util) ? gpu.util : 0;
  const parts = gpu.vram_parts || null;

  const children = [
    ui.row({ w: "full", align: "center", justify: "between", gap: 8 }, [
      ui.text(gpuName, { size: 13, weight: "semibold", truncate: true }),
      ui.text(num(gpu.temp) ? `${gpu.temp}°C` : "—", { size: 12, color: "text-weak", tabular: true }),
    ]),
    barRow(t("hardware.gpuUtil"), `${int(util)}%`, util, 100, toneFor(util)),
    barRow(t("hardware.vram"), `${gib(vramUsed)} / ${gib(vramTotal)} GiB`, vramUsed, vramTotal, toneFor(vramPct * 100)),
    barRow(t("hardware.ram"), `${gib(ramUsed)} / ${gib(ramTotal)} GiB`, ramUsed, ramTotal, toneFor(ramPct * 100)),
  ];
  if (parts && (num(parts.experts) || num(parts.kv) || num(parts.other))) {
    children.push(
      ui.text(
        t("hardware.vramParts", { experts: gib(parts.experts), kv: gib(parts.kv), other: gib(parts.other) }),
        { size: 11, color: "text-weaker", wrap: true },
      ),
    );
  }
  children.push(
    detailGrid([
      [t("hardware.power"), num(gpu.power) && num(gpu.power_limit) ? `${Math.round(gpu.power)} / ${Math.round(gpu.power_limit)} W` : "—"],
      [t("hardware.temp"), num(gpu.temp) ? `${gpu.temp} °C` : "—"],
      [t("hardware.experts"), num(eng.expert_slots) && num(eng.expert_total) ? `${int(eng.expert_slots)} / ${int(eng.expert_total)}` : "—"],
      [t("hardware.vramFree"), num(eng.vram_free_mib) ? `${int(eng.vram_free_mib)} MiB` : "—"],
      [t("hardware.pcie"), num(gpu.pcie_gen) && num(gpu.pcie_width) ? `Gen${gpu.pcie_gen} x${gpu.pcie_width}` : "—"],
      [t("hardware.cpu"), num(hw.cpu) ? `${hw.cpu.toFixed(1)}%` : "—"],
    ]),
  );

  return card(t("hardware.title"), children);
}

function totalsCard(snap) {
  const total = snap.totals || {};
  const best = snap.best || {};
  const hit = num(total.prompt) && total.prompt > 0 && num(total.reused) ? total.reused / total.prompt : null;
  const bestDecode = best.decode && num(best.decode.tok_s) ? `${rate(best.decode.tok_s)} tok/s` : "—";
  const bestPrefill = best.prefill && num(best.prefill.tok_s) ? `${rate(best.prefill.tok_s)} tok/s` : "—";
  return card(t("totals.title"), [
    ui.row({ w: "full", cols: 3, gap: 8 }, [
      miniStat(t("totals.requests"), int(total.requests)),
      miniStat(t("totals.output"), short(total.written)),
      miniStat(t("totals.cacheReuse"), pct(hit, 1)),
    ]),
    ui.text(t("totals.inputLine", { prompt: short(total.prompt), reused: short(total.reused) }), { size: 11, color: "text-weaker", wrap: true }),
    ui.text(t("totals.best", { decode: bestDecode, prefill: bestPrefill }), { size: 11, color: "text-weaker", wrap: true }),
  ]);
}

function lastRequestCard(snap) {
  const reqs = Array.isArray(snap.requests) ? snap.requests : [];
  const r = reqs[0];
  if (!r) return null;
  const hit = num(r.prompt_tokens) && r.prompt_tokens > 0 && num(r.reused) ? r.reused / r.prompt_tokens : null;
  return card(t("last.title"), [
    detailGrid([
      [t("last.ttft"), num(r.ttft_s) ? `${r.ttft_s.toFixed(2)} s` : "—"],
      [t("last.duration"), num(r.duration_s) ? `${r.duration_s.toFixed(1)} s` : "—"],
      [t("last.inputTokens"), int(r.prompt_tokens)],
      [t("last.cacheReuse"), pct(hit, 1)],
      [t("last.outputTokens"), int(r.output_tokens)],
      [t("last.decode"), num(r.decode_tok_s) ? `${rate(r.decode_tok_s)} tok/s` : "—"],
    ]),
    ui.text(
      t("last.meta", {
        time: clock(r.time),
        finish: r.finish || t("last.completed"),
        slot: r.slot ?? 0,
        hit: pct(r.hit_rate, 1),
        ssd: pct(r.ssd_share, 1),
      }),
      { size: 11, color: "text-weaker", wrap: true },
    ),
  ]);
}

function requestsCard(snap) {
  const reqs = Array.isArray(snap.requests) ? snap.requests : [];
  if (!reqs.length) return null;
  const rows = reqs.slice(0, MAX_REQUESTS).map((r) => ({
    id: r.id,
    time: clock(r.time),
    prompt: int(r.prompt_tokens),
    output: int(r.output_tokens),
    speed: num(r.decode_tok_s) ? rate(r.decode_tok_s) : "—",
  }));
  return card(t("requests.title"), [
    ui.table({
      columns: [
        { key: "time", title: t("requests.time"), width: 70, mono: true },
        { key: "prompt", title: t("requests.input"), align: "end", mono: true },
        { key: "output", title: t("requests.output"), align: "end", mono: true },
        { key: "speed", title: "tok/s", align: "end", mono: true },
      ],
      rows,
      rowKey: "id",
      compact: true,
      striped: true,
      w: "full",
    }),
  ]);
}

function renderPanel(state) {
  const { snap, error, offline, busy, lastOk } = state;

  if (offline) {
    return ui.col({ w: "full", h: "full", gap: 10, pad: 12, fill: "bg-base", scrollY: true }, [
      header(snap, state),
      ui.col({ w: "full", gap: 10, pad: 24, align: "center" }, [
        ui.text(t("panel.offline"), { size: 13, color: "text-weak" }),
      ]),
    ]);
  }

  const children = [header(snap, state)];

  if (error) {
    children.push(
      ui.col(
        { w: "full", gap: 2, pad: 10, radius: 8, fill: "status-danger-bg" },
        [
          ui.text(snap ? t("panel.refreshFailed") : t("panel.fetchFailed"), {
            size: 12,
            weight: "semibold",
            color: "status-danger",
          }),
          ui.text(error, { size: 11, color: "status-danger", wrap: true }),
        ],
      ),
    );
  }

  if (!snap) {
    if (!error) {
      children.push(
        ui.col({ w: "full", gap: 10, pad: 24, align: "center" }, [
          ui.loader({ size: 20 }),
          ui.text(t("panel.connecting"), { color: "text-weak" }),
        ]),
      );
    }
    return ui.col({ w: "full", h: "full", gap: 10, pad: 12, fill: "bg-base", scrollY: true }, children);
  }

  children.push(liveCard(snap), hardwareCard(snap), totalsCard(snap));
  const last = lastRequestCard(snap);
  if (last) children.push(last);
  const recent = requestsCard(snap);
  if (recent) children.push(recent);

  return ui.col({ w: "full", h: "full", gap: 10, pad: 12, fill: "bg-base", scrollY: true }, children);
}

const DEFAULT_BASE_URL = "http://127.0.0.1:8686";
const SETTINGS_PAGE_ID = "basalt";

function normalizeBaseUrl(input) {
  let text = String(input || "").trim();
  if (!text) text = DEFAULT_BASE_URL;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) text = `http://${text}`;
  const scheme = /^([a-z][a-z0-9+.-]*):\/\//i.exec(text);
  if (!scheme || !/^https?$/i.test(scheme[1])) {
    throw new Error(t("error.urlScheme"));
  }
  if (!/^https?:\/\/[^\s/?#]+(\/\S*)?$/i.test(text)) {
    throw new Error(t("error.urlFormat", { url: text }));
  }
  return text.replace(/\/+$/, "");
}

module.exports = plugin.defineWindow((ctx) => {
  const Http = ctx.GetService("Http");
  const Layout = ctx.GetService("Layout");
  const Store = ctx.GetService("Store");
  const I18n = ctx.GetService("I18n");
  t = (key, args) => I18n.T(key, args);
  let Secrets = null;
  try {
    Secrets = ctx.GetService("Secrets");
  } catch {}
  const useSecrets = !!Secrets && Secrets.Available();

  const changed = ctx.CreateSignal();
  const urlStore = Store.Value("baseUrl", "");
  const keyFallback = Store.Value("apiKey", "");
  const urlEditor = ctx.CreateEditor(urlStore.Get() || DEFAULT_BASE_URL);
  const keyEditor = ctx.CreateEditor("");

  let apiKey = "";
  let keyReady = false;
  let keyError = "";
  let snap = null;
  let error = "";
  let offline = false;
  let lastOk = 0;
  let busy = false;
  let disposed = false;
  let urlTimer = null;

  async function loadKey() {
    try {
      if (useSecrets) {
        apiKey = (await Secrets.GetAsync("apiKey")) || "";
      } else {
        apiKey = keyFallback.Get() || "";
      }
      keyError = "";
    } catch (e) {
      keyError = e && e.message ? e.message : String(e);
    }
    keyReady = true;
    if (apiKey && !keyEditor.Text()) keyEditor.SetText(apiKey);
    changed.Fire();
  }

  async function saveKey(text) {
    const value = String(text || "").trim();
    if (!keyReady || value === apiKey) return;
    apiKey = value;
    try {
      if (useSecrets) {
        if (value) {
          const ok = await Secrets.SetAsync("apiKey", value);
          if (!ok) throw new Error(t("error.secretSave"));
        } else {
          await Secrets.DeleteAsync("apiKey");
        }
      } else {
        keyFallback.Set(value);
      }
      keyError = "";
    } catch (e) {
      keyError = e && e.message ? e.message : String(e);
    }
    changed.Fire();
    void refreshOnce();
  }

  keyEditor.Submitted.Connect((text) => {
    void saveKey(text);
  });
  keyEditor.FocusChanged.Connect((focused) => {
    if (!focused) void saveKey(keyEditor.Text());
  });

  urlEditor.Changed.Connect((text) => {
    urlStore.Set(text);
    changed.Fire();
    if (urlTimer) clearTimeout(urlTimer);
    urlTimer = setTimeout(() => {
      urlTimer = null;
      void refreshOnce();
    }, 400);
  });

  async function refreshOnce() {
    if (busy || disposed || !keyReady) return;
    busy = true;
    changed.Fire();
    try {
      const baseUrl = normalizeBaseUrl(urlStore.Get());
      let res;
      try {
        res = await Http.FetchAsync({
          url: `${baseUrl}/metrics`,
          headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : {},
          timeout: 8,
        });
      } catch (e) {
        res = { ok: false, status: 0, error: e && e.message ? e.message : String(e) };
      }
      if (!res.ok && !res.status) {
        offline = true;
        error = "";
        return;
      }
      offline = false;
      if (!res.ok) {
        const detail = (res.json && res.json.error && res.json.error.message) || res.error || res.text || "";
        if (res.status === 401) {
          throw new Error(t("error.unauthorized"));
        }
        throw new Error(
          detail
            ? t("error.httpDetail", { status: res.status, detail: String(detail).slice(0, 160) })
            : t("error.http", { status: res.status }),
        );
      }
      const data = res.json !== undefined ? res.json : res.text ? JSON.parse(res.text) : null;
      if (!data || typeof data !== "object") throw new Error(t("error.invalidJson"));
      snap = data;
      error = "";
      lastOk = Date.now();
    } catch (e) {
      error = e && e.message ? e.message : String(e);
    } finally {
      busy = false;
      changed.Fire();
    }
  }

  async function loop() {
    await loadKey();
    while (!disposed) {
      if (!offline) await refreshOnce();
      if (disposed) break;
      await task.wait(REFRESH_SECONDS);
    }
  }

  task.spawn(loop);
  ctx.Disposing.Connect(() => {
    disposed = true;
    if (urlTimer) clearTimeout(urlTimer);
  });

  const urlProblem = () => {
    try {
      normalizeBaseUrl(urlEditor.Text());
      return "";
    } catch (e) {
      return e && e.message ? e.message : String(e);
    }
  };

  const keyDescription = () => {
    const where = useSecrets ? t("settings.apiKey.storedInKeychain") : t("settings.apiKey.storedLocally");
    return keyError ? t("settings.apiKey.withError", { where, error: keyError }) : where;
  };

  function renderSettings() {
    const problem = urlProblem();
    return ui.col({ gap: 16, w: "full" }, [
      ui.settingsList({ title: t("settings.section.connection") }, [
        ui.settingsRow(
          {
            id: "basalt-url",
            title: t("settings.url.title"),
            description: problem || t("settings.url.description"),
          },
          ui.field({
            key: "basalt-url-field",
            editor: urlEditor,
            label: t("settings.url.label"),
            placeholder: DEFAULT_BASE_URL,
            mono: true,
            w: 360,
            invalid: !!problem,
          }),
        ),
        ui.settingsRow(
          {
            id: "basalt-api-key",
            title: t("settings.apiKey.title"),
            description: keyDescription(),
          },
          ui.field({
            key: "basalt-api-key-field",
            editor: keyEditor,
            label: t("settings.apiKey.fieldLabel"),
            placeholder: t("settings.apiKey.placeholder"),
            secure: true,
            mono: true,
            w: 360,
          }),
        ),
      ]),
    ]);
  }

  const handles = [];
  function register() {
    for (const h of handles) h.Withdraw();
    handles.length = 0;

    handles.push(
      ctx.AddSettingsPage({
        id: SETTINGS_PAGE_ID,
        icon: "sliders",
        title: "Basalt",
        description: t("settings.page.description"),
        entries: [
          { id: "basalt-url", title: t("settings.entry.url"), keywords: "basalt url host ip port 端口 地址" },
          { id: "basalt-api-key", title: t("settings.entry.apiKey"), keywords: "basalt api key token 密钥" },
        ],
        render: (view) =>
          view.Memo(
            "basalt-settings",
            [changed.Version(), urlEditor.Version(), keyEditor.Version(), I18n.Locale().id].join(":"),
            renderSettings,
          ),
      }),
    );

    handles.push(
      ctx.AddPanel({
        id: "monitor",
        title: "Basalt",
        description: t("panel.description"),
        width: 360,
        mobile: { title: "Basalt", order: 40, kind: "drawer" },
        // Re-check when the tab is opened or focused: offline stops the poll loop.
        onFocus: () => {
          void refreshOnce();
        },
        render: (view) =>
          view.Memo("basalt-monitor", `${changed.Version()}:${I18n.Locale().id}`, () =>
            renderPanel({
              snap,
              error,
              offline,
              busy,
              lastOk,
              onRefresh: () => {
                void refreshOnce();
              },
              onSettings: () => Layout.OpenSettings(SETTINGS_PAGE_ID),
            }),
          ),
      }),
    );

    handles.push(
      ctx.AddCommand({
        id: "open",
        title: t("command.open.title"),
        description: t("command.open.description"),
        keywords: "basalt monitor metrics gpu 模型 监控 量化",
        group: "Basalt",
        slash: { name: "basalt" },
        run: () => Layout.TogglePanel("monitor"),
      }),
    );
  }

  register();
  I18n.Changed.Connect(() => {
    register();
    changed.Fire();
  });
});
