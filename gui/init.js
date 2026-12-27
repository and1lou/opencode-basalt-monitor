// Basalt Monitor: the window half of the OpenCode Desktop plugin. It polls
// Basalt's /metrics endpoint and draws the runtime state in a side panel.
const plugin = require("@opencode/plugin");
const ui = require("@opencode/ui");

const REFRESH_SECONDS = 2;
const MAX_REQUESTS = 8;
const CHART_POINTS = 30;

const STATE = {
  idle: { label: "空闲", variant: "neutral" },
  reading: { label: "预填充", variant: "accent" },
  generating: { label: "生成中", variant: "accent" },
  loading: { label: "加载中", variant: "warning" },
  asleep: { label: "休眠", variant: "subtle" },
  error: { label: "错误", variant: "danger" },
  offline: { label: "离线", variant: "neutral" },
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
  if (seconds < 60) return `${Math.round(seconds)} 秒`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} 分`;
  return `${Math.floor(seconds / 3600)} 时 ${Math.floor((seconds % 3600) / 60)} 分`;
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
  const uptime = !state.offline && snap && num(snap.started) ? `运行 ${duration(Date.now() / 1000 - snap.started)}` : "";
  const updated = state.offline
    ? state.lastOk ? `上次更新于 ${clock(state.lastOk / 1000)}` : "尚未连接成功"
    : state.lastOk ? `更新于 ${clock(state.lastOk / 1000)}` : "等待首次数据";
  return ui.row({ w: "full", align: "center", justify: "between", gap: 8 }, [
    ui.col({ gap: 3, grow: 1, shrink: true }, [
      ui.row({ align: "center", gap: 6 }, [
        ui.text(model, { size: 14, weight: "semibold", truncate: true }),
        ui.badge({ text: liveState.label, variant: liveState.variant }),
      ]),
      ui.text(meta || "Basalt", { size: 11, color: "text-weak", truncate: true }),
      ui.text([updated, uptime].filter(Boolean).join(" · "), { size: 11, color: "text-weaker", truncate: true }),
    ]),
    ui.row({ gap: 4, align: "center" }, [
      ui.iconButton({
        icon: "sliders",
        label: "Basalt 设置",
        help: "Basalt 设置",
        variant: "ghost",
        size: "small",
        onPress: () => state.onSettings(),
      }),
      ui.button({
        text: "刷新",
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

  return card("实时", [
    ui.row({ w: "full", gap: 8 }, [
      rateCard(
        "解码速度",
        decode,
        generating ? "正在生成（最近 2 秒）" : last ? `上次请求 ${clock(last.time)}` : "暂无请求",
        hist.tok_s,
        "accent",
      ),
      rateCard(
        "预填充速度",
        prefill,
        reading ? "正在预填充" : "最近一次真实读取",
        hist.prefill_tok_s_mean,
        "status-info",
      ),
    ]),
    barRow(
      "上下文占用",
      `${int(ctxUsed)} / ${int(ctxCap)}`,
      ctxUsed,
      ctxCap,
      toneFor(ctxPct),
    ),
    detailGrid([
      ["活跃槽位", `${active} / ${total}`],
      ["排队", String(queued)],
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
    barRow("GPU 利用率", `${int(util)}%`, util, 100, toneFor(util)),
    barRow("显存", `${gib(vramUsed)} / ${gib(vramTotal)} GiB`, vramUsed, vramTotal, toneFor(vramPct * 100)),
    barRow("内存", `${gib(ramUsed)} / ${gib(ramTotal)} GiB`, ramUsed, ramTotal, toneFor(ramPct * 100)),
  ];
  if (parts && (num(parts.experts) || num(parts.kv) || num(parts.other))) {
    children.push(
      ui.text(
        `显存组成：专家 ${gib(parts.experts)} · KV ${gib(parts.kv)} · 其他 ${gib(parts.other)} GiB`,
        { size: 11, color: "text-weaker", wrap: true },
      ),
    );
  }
  children.push(
    detailGrid([
      ["功耗", num(gpu.power) && num(gpu.power_limit) ? `${Math.round(gpu.power)} / ${Math.round(gpu.power_limit)} W` : "—"],
      ["温度", num(gpu.temp) ? `${gpu.temp} °C` : "—"],
      ["专家常驻", num(eng.expert_slots) && num(eng.expert_total) ? `${int(eng.expert_slots)} / ${int(eng.expert_total)}` : "—"],
      ["空闲显存", num(eng.vram_free_mib) ? `${int(eng.vram_free_mib)} MiB` : "—"],
      ["PCIe", num(gpu.pcie_gen) && num(gpu.pcie_width) ? `Gen${gpu.pcie_gen} x${gpu.pcie_width}` : "—"],
      ["CPU", num(hw.cpu) ? `${hw.cpu.toFixed(1)}%` : "—"],
    ]),
  );

  return card("硬件", children);
}

function totalsCard(snap) {
  const total = snap.totals || {};
  const best = snap.best || {};
  const hit = num(total.prompt) && total.prompt > 0 && num(total.reused) ? total.reused / total.prompt : null;
  const bestDecode = best.decode && num(best.decode.tok_s) ? `${rate(best.decode.tok_s)} tok/s` : "—";
  const bestPrefill = best.prefill && num(best.prefill.tok_s) ? `${rate(best.prefill.tok_s)} tok/s` : "—";
  return card("累计统计", [
    ui.row({ w: "full", cols: 3, gap: 8 }, [
      miniStat("请求数", int(total.requests)),
      miniStat("输出 tokens", short(total.written)),
      miniStat("缓存复用", pct(hit, 1)),
    ]),
    ui.text(`输入 ${short(total.prompt)} · 复用 ${short(total.reused)}`, { size: 11, color: "text-weaker", wrap: true }),
    ui.text(`最佳解码 ${bestDecode} · 最佳预填充 ${bestPrefill}`, { size: 11, color: "text-weaker", wrap: true }),
  ]);
}

function lastRequestCard(snap) {
  const reqs = Array.isArray(snap.requests) ? snap.requests : [];
  const r = reqs[0];
  if (!r) return null;
  const hit = num(r.prompt_tokens) && r.prompt_tokens > 0 && num(r.reused) ? r.reused / r.prompt_tokens : null;
  return card("上次请求", [
    detailGrid([
      ["首字延迟", num(r.ttft_s) ? `${r.ttft_s.toFixed(2)} s` : "—"],
      ["总耗时", num(r.duration_s) ? `${r.duration_s.toFixed(1)} s` : "—"],
      ["输入 tokens", int(r.prompt_tokens)],
      ["缓存复用", pct(hit, 1)],
      ["输出 tokens", int(r.output_tokens)],
      ["解码速度", num(r.decode_tok_s) ? `${rate(r.decode_tok_s)} tok/s` : "—"],
    ]),
    ui.text(
      `${clock(r.time)} · ${r.finish || "完成"} · 槽位 ${r.slot ?? 0} · 专家命中 ${pct(r.hit_rate, 1)} · SSD ${pct(r.ssd_share, 1)}`,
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
  return card("最近请求", [
    ui.table({
      columns: [
        { key: "time", title: "时间", width: 70, mono: true },
        { key: "prompt", title: "输入", align: "end", mono: true },
        { key: "output", title: "输出", align: "end", mono: true },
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
        ui.text("Basalt 离线", { size: 13, color: "text-weak" }),
      ]),
    ]);
  }

  const children = [header(snap, state)];

  if (error) {
    children.push(
      ui.col(
        { w: "full", gap: 2, pad: 10, radius: 8, fill: "status-danger-bg" },
        [
          ui.text(snap ? "刷新失败，显示上次数据" : "获取 Basalt 数据失败", {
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
          ui.text("正在连接 Basalt…", { color: "text-weak" }),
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
    throw new Error("Basalt 地址必须以 http:// 或 https:// 开头");
  }
  if (!/^https?:\/\/[^\s/?#]+(\/\S*)?$/i.test(text)) {
    throw new Error(`Basalt 地址格式无效：${text}`);
  }
  return text.replace(/\/+$/, "");
}

module.exports = plugin.defineWindow((ctx) => {
  const Http = ctx.GetService("Http");
  const Layout = ctx.GetService("Layout");
  const Store = ctx.GetService("Store");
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
          if (!ok) throw new Error("系统凭据管理器写入失败或不可用");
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
          throw new Error("API Key 无效或未填写（401），请在「设置 › Basalt」中填写 API Key");
        }
        throw new Error(`HTTP ${res.status}${detail ? `：${String(detail).slice(0, 160)}` : ""}`);
      }
      const data = res.json !== undefined ? res.json : res.text ? JSON.parse(res.text) : null;
      if (!data || typeof data !== "object") throw new Error("响应不是有效的 JSON");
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
    const where = useSecrets ? "保存在系统凭据管理器，重启后无需重填" : "系统凭据存储不可用，保存在插件本地存储";
    return keyError ? `${where}（${keyError}）` : where;
  };

  function renderSettings() {
    const problem = urlProblem();
    return ui.col({ gap: 16, w: "full" }, [
      ui.settingsList({ title: "连接" }, [
        ui.settingsRow(
          {
            id: "basalt-url",
            title: "服务地址",
            description: problem || "Basalt 的 IP 和端口，例如 127.0.0.1:8686",
          },
          ui.field({
            key: "basalt-url-field",
            editor: urlEditor,
            label: "Basalt 服务地址",
            placeholder: DEFAULT_BASE_URL,
            mono: true,
            w: 360,
            invalid: !!problem,
          }),
        ),
        ui.settingsRow(
          {
            id: "basalt-api-key",
            title: "API Key",
            description: keyDescription(),
          },
          ui.field({
            key: "basalt-api-key-field",
            editor: keyEditor,
            label: "Basalt API Key",
            placeholder: "输入 API Key，回车或失焦后保存",
            secure: true,
            mono: true,
            w: 360,
          }),
        ),
      ]),
    ]);
  }

  ctx.AddSettingsPage({
    id: SETTINGS_PAGE_ID,
    icon: "sliders",
    title: "Basalt",
    description: "配置 Basalt 监控面板连接的服务地址与 API Key",
    entries: [
      { id: "basalt-url", title: "Basalt 服务地址", keywords: "basalt url host ip port 端口 地址" },
      { id: "basalt-api-key", title: "Basalt API Key", keywords: "basalt api key token 密钥" },
    ],
    render: (view) =>
      view.Memo(
        "basalt-settings",
        [changed.Version(), urlEditor.Version(), keyEditor.Version()].join(":"),
        renderSettings,
      ),
  });

  ctx.AddPanel({
    id: "monitor",
    title: "Basalt",
    description: "Basalt 推理运行监控",
    width: 360,
    mobile: { title: "Basalt", order: 40, kind: "drawer" },
    // Re-check when the tab is opened or focused: offline stops the poll loop.
    onFocus: () => {
      void refreshOnce();
    },
    render: (view) =>
      view.Memo("basalt-monitor", `${changed.Version()}`, () =>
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
  });

  ctx.AddCommand({
    id: "open",
    title: "Basalt: 打开监控面板",
    description: "在右侧边栏查看 Basalt 模型运行状态",
    keywords: "basalt monitor metrics gpu 模型 监控 量化",
    group: "Basalt",
    slash: { name: "basalt" },
    run: () => Layout.TogglePanel("monitor"),
  });
});
