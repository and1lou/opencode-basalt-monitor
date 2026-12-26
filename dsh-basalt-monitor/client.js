// Client half of the DSH Basalt monitor bundle: a native right-sidebar tab,
// a conversation-header launcher, and the connection-settings view.
window.__ModuleLoader__.load({
  id: 'dsh-basalt-monitor',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const NS = 'basaltMonitor';
    const KIND = 'basalt-monitor';
    const IMPL_ID = 'dsh-basalt-monitor';
    const CHART_POINTS = 30;
    const MAX_REQUESTS = 8;
    const AUTO_OPEN_KEY = 'dsh-basalt-monitor:auto-opened:v2';

    const DICT = {
      en: {
        title: 'Basalt monitor',
        guideTitle: 'Basalt monitor',
        guideDescription: 'Decode and prefill speed, VRAM, context use, recent requests',
        refresh: 'Refresh',
        reconnect: 'Reconnect',
        reconnecting: 'Connecting…',
        settings: 'Connection settings',
        back: 'Monitor',
        retry: 'Retry',
        liveSection: 'Live',
        hardwareSection: 'Hardware',
        totalsSection: 'Totals',
        lastRequestSection: 'Last request',
        recentRequestsSection: 'Recent requests',
        statusIdle: 'Idle',
        statusReading: 'Prefill',
        statusGenerating: 'Generating',
        statusLoading: 'Loading',
        statusAsleep: 'Asleep',
        statusError: 'Error',
        statusOffline: 'Offline',
        statusConnecting: 'Connecting',
        statusAuth: 'Auth failed',
        statusFault: 'Error',
        updatedAt: 'Updated {time}',
        lastUpdatedAt: 'Last update {time}',
        waitingData: 'Waiting for first data',
        neverConnected: 'Not connected yet',
        uptime: 'Up {duration}',
        decodeSpeed: 'Decode speed',
        prefillSpeed: 'Prefill speed',
        hintGenerating: 'Generating (last 2 s)',
        hintLastRequest: 'Last request {time}',
        hintNoRequests: 'No requests yet',
        hintPrefilling: 'Prefilling now',
        hintPrefillIdle: 'Last measured read',
        contextUsage: 'Context usage',
        activeSlots: 'Active slots',
        queued: 'Queued',
        gpuUtil: 'GPU utilization',
        vram: 'VRAM',
        ram: 'Memory',
        vramParts: 'VRAM: experts {experts} · KV {kv} · other {other} GiB',
        power: 'Power',
        temperature: 'Temperature',
        expertsResident: 'Resident experts',
        freeVram: 'Free VRAM',
        pcie: 'PCIe',
        cpu: 'CPU',
        requestsCount: 'Requests',
        outputTokens: 'Output tokens',
        cacheReuse: 'Cache reuse',
        inputReuse: 'Input {prompt} · reused {reused}',
        bestRates: 'Best decode {decode} · best prefill {prefill}',
        ttft: 'Time to first token',
        totalDuration: 'Total time',
        inputTokens: 'Input tokens',
        decodeRate: 'Decode rate',
        lastRequestMeta: '{time} · {finish} · slot {slot} · expert hit {hit} · SSD {ssd}',
        colTime: 'Time',
        colInput: 'In',
        colOutput: 'Out',
        colSpeed: 'tok/s',
        offlineTitle: 'Basalt offline',
        offlineHint: 'Cannot reach {url}. Automatic retries are stopped.',
        authTitle: 'Authentication failed',
        authHint: 'The Basalt API key is missing or was not accepted (HTTP {status}). Enter a valid key in connection settings.',
        authAction: 'Open connection settings',
        faultTitle: 'Basalt error',
        faultHint: 'The last attempt did not return usable metrics.',
        connectingTitle: 'Connecting to Basalt…',
        settingsTitle: 'Connection settings',
        addressLabel: 'Service address',
        addressHint: 'Basalt IP:port or full URL. Default: http://127.0.0.1:8686',
        apiKeyLabel: 'API key',
        apiKeyPlaceholder: 'Enter the Basalt API key',
        apiKeySaved: 'Saved {masked}. Leave blank to keep it.',
        apiKeySavedUnknown: 'Saved. Leave blank to keep it.',
        apiKeyKeepHint: 'Leave blank to keep the saved key; entering a key replaces it.',
        keyStorageHint: 'The key is stored in the DSH credential store. Only the Host sends it to Basalt; it is never returned to the page.',
        save: 'Save & reconnect',
        saving: 'Saving…',
        clearKey: 'Clear saved key',
        clearKeyHint: 'Removes the saved key from the DSH credential store and reconnects.',
        loadingConfig: 'Loading connection settings…',
        configLoadFailed: 'Could not load settings: {message}',
        configSaveFailed: 'Could not save settings: {message}',
        backendError: 'Monitor backend unavailable: {message}',
        reconnectFailed: 'Reconnect failed: {message}',
        errInvalidUrl: 'Invalid Basalt address.',
        errUnreachable: 'Cannot reach Basalt.',
        errTimeout: 'Basalt did not respond in time.',
        errHttp: 'Basalt returned an error ({detail}).',
        errInvalidJson: 'Basalt returned invalid metrics data.',
        errCredentials: 'Could not read the API key from DSH credentials.',
        errUnknown: 'Unexpected error.',
        errBadRequest: 'Invalid request.',
        errBadJson: 'The request body is not valid JSON.',
        errNotWritable: 'The DSH profile configuration cannot be edited.',
        errSaveFailed: 'Save failed.',
        errMethod: 'Unsupported request method.',
      },
      zh: {
        title: 'Basalt 监控',
        guideTitle: 'Basalt 监控',
        guideDescription: '解码与预填充速度、显存、上下文占用与最近请求',
        refresh: '刷新',
        reconnect: '重新连接',
        reconnecting: '正在连接…',
        settings: '连接设置',
        back: '监控',
        retry: '重试',
        liveSection: '实时',
        hardwareSection: '硬件',
        totalsSection: '累计统计',
        lastRequestSection: '上次请求',
        recentRequestsSection: '最近请求',
        statusIdle: '空闲',
        statusReading: '预填充',
        statusGenerating: '生成中',
        statusLoading: '加载中',
        statusAsleep: '休眠',
        statusError: '错误',
        statusOffline: '离线',
        statusConnecting: '连接中',
        statusAuth: '鉴权失败',
        statusFault: '异常',
        updatedAt: '更新于 {time}',
        lastUpdatedAt: '上次更新于 {time}',
        waitingData: '等待首次数据',
        neverConnected: '尚未连接成功',
        uptime: '已运行 {duration}',
        decodeSpeed: '解码速度',
        prefillSpeed: '预填充速度',
        hintGenerating: '正在生成（最近 2 秒）',
        hintLastRequest: '上次请求 {time}',
        hintNoRequests: '暂无请求',
        hintPrefilling: '正在预填充',
        hintPrefillIdle: '最近一次真实读取',
        contextUsage: '上下文占用',
        activeSlots: '活跃槽位',
        queued: '排队',
        gpuUtil: 'GPU 利用率',
        vram: '显存',
        ram: '内存',
        vramParts: '显存组成：专家 {experts} · KV {kv} · 其他 {other} GiB',
        power: '功耗',
        temperature: '温度',
        expertsResident: '专家常驻',
        freeVram: '空闲显存',
        pcie: 'PCIe',
        cpu: 'CPU',
        requestsCount: '请求数',
        outputTokens: '输出 tokens',
        cacheReuse: '缓存复用',
        inputReuse: '输入 {prompt} · 复用 {reused}',
        bestRates: '最佳解码 {decode} · 最佳预填充 {prefill}',
        ttft: '首字延迟',
        totalDuration: '总耗时',
        inputTokens: '输入 tokens',
        decodeRate: '解码速度',
        lastRequestMeta: '{time} · {finish} · 槽位 {slot} · 专家命中 {hit} · SSD {ssd}',
        colTime: '时间',
        colInput: '输入',
        colOutput: '输出',
        colSpeed: 'tok/s',
        offlineTitle: 'Basalt 离线',
        offlineHint: '无法连接 {url}，已停止自动重试。',
        authTitle: '鉴权失败',
        authHint: 'Basalt API Key 未填写或无效（HTTP {status}）。请在连接设置中填写有效的 API Key。',
        authAction: '打开连接设置',
        faultTitle: 'Basalt 异常',
        faultHint: '最近一次请求没有返回可用的监控数据。',
        connectingTitle: '正在连接 Basalt…',
        settingsTitle: '连接设置',
        addressLabel: '服务地址',
        addressHint: 'Basalt 的 IP:端口 或完整 URL，默认 http://127.0.0.1:8686',
        apiKeyLabel: 'API Key',
        apiKeyPlaceholder: '输入 Basalt API Key',
        apiKeySaved: '已保存 {masked}，留空保持不变。',
        apiKeySavedUnknown: '已保存，留空保持不变。',
        apiKeyKeepHint: '留空保持当前 Key；输入新值会替换已保存的 Key。',
        keyStorageHint: 'API Key 保存在 DSH 凭据存储中，仅由插件后端发送给 Basalt，不会返回给页面。',
        save: '保存并重连',
        saving: '正在保存…',
        clearKey: '清除已保存的 Key',
        clearKeyHint: '将从 DSH 凭据存储中删除已保存的 Key 并重新连接。',
        loadingConfig: '正在读取连接设置…',
        configLoadFailed: '读取连接设置失败：{message}',
        configSaveFailed: '保存连接设置失败：{message}',
        backendError: '监控插件后端不可用：{message}',
        reconnectFailed: '重新连接失败：{message}',
        errInvalidUrl: 'Basalt 地址无效。',
        errUnreachable: '无法连接 Basalt。',
        errTimeout: 'Basalt 响应超时。',
        errHttp: 'Basalt 返回错误（{detail}）。',
        errInvalidJson: 'Basalt 返回的监控数据不是有效的 JSON。',
        errCredentials: '无法从 DSH 凭据存储读取 API Key。',
        errUnknown: '未知错误。',
        errBadRequest: '请求参数无效。',
        errBadJson: '请求内容不是有效的 JSON。',
        errNotWritable: '无法写入 DSH 配置。',
        errSaveFailed: '保存失败。',
        errMethod: '不支持的请求方法。',
      },
    };

    const CSS = `
.dsh-basalt-root{display:flex;flex-direction:column;gap:10px;height:100%;box-sizing:border-box;padding:12px;overflow-y:auto;container-type:inline-size;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-family:inherit;font-size:12px;line-height:1.45;text-align:left}
.dsh-basalt-root *{box-sizing:border-box}
.dsh-basalt-card{display:flex;flex-direction:column;gap:8px;min-width:0;padding:12px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.dsh-basalt-card-title{margin:0;font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary);letter-spacing:.01em}
.dsh-basalt-header{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}
.dsh-basalt-header-main{display:flex;flex:1 1 auto;flex-direction:column;gap:3px;min-width:0}
.dsh-basalt-title-row{display:flex;align-items:center;gap:6px;min-width:0}
.dsh-basalt-model{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:600}
.dsh-basalt-chip{display:inline-flex;align-items:center;flex:0 0 auto;padding:1px 7px;border:1px solid transparent;border-radius:999px;font-size:11px;font-weight:500;line-height:1.55;white-space:nowrap}
.dsh-basalt-chip--brand{color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 24%,transparent)}
.dsh-basalt-chip--success{color:var(--dsw-alias-state-success-primary);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 12%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 24%,transparent)}
.dsh-basalt-chip--warn{color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 12%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 24%,transparent)}
.dsh-basalt-chip--error{color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 12%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 24%,transparent)}
.dsh-basalt-chip--idle{color:var(--dsw-alias-state-idle-primary);background:color-mix(in srgb,var(--dsw-alias-state-idle-primary) 12%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-idle-primary) 24%,transparent)}
.dsh-basalt-meta{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;color:var(--dsw-alias-label-secondary)}
.dsh-basalt-meta--dim{opacity:.85}
.dsh-basalt-actions{display:flex;flex:0 0 auto;align-items:center;gap:4px}
.dsh-basalt-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;height:26px;padding:0 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:11px;line-height:1;white-space:nowrap;cursor:pointer}
.dsh-basalt-btn:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2)}
.dsh-basalt-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.dsh-basalt-btn:disabled{opacity:.55;cursor:default}
.dsh-basalt-btn--icon{width:26px;padding:0}
.dsh-basalt-btn--accent{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 45%,transparent);color:var(--dsw-alias-brand-primary)}
.dsh-basalt-btn--link{height:auto;padding:0;border:0;border-radius:0;color:var(--dsw-alias-label-secondary);text-decoration:underline}
.dsh-basalt-btn--link:hover:not(:disabled){background:none;color:var(--dsw-alias-label-primary)}
.dsh-basalt-btn--danger-link{height:auto;padding:0;border:0;border-radius:0;color:var(--dsw-alias-state-error-primary);text-decoration:underline}
.dsh-basalt-grid2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}
.dsh-basalt-grid3{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr);gap:6px}
.dsh-basalt-rate{display:flex;flex-direction:column;gap:4px;min-width:0;padding:9px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2)}
.dsh-basalt-rate-label{font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsh-basalt-rate-value{display:flex;align-items:baseline;gap:3px;min-width:0}
.dsh-basalt-rate-number{font-size:20px;font-weight:600;line-height:1.15;font-variant-numeric:tabular-nums}
.dsh-basalt-rate-unit{font-size:10px;color:var(--dsw-alias-label-secondary)}
.dsh-basalt-rate-hint{font-size:10px;line-height:1.35;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsh-basalt-bar{display:flex;flex-direction:column;gap:4px;min-width:0}
.dsh-basalt-bar-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px}
.dsh-basalt-bar-label{color:var(--dsw-alias-label-secondary)}
.dsh-basalt-bar-right{font-variant-numeric:tabular-nums;white-space:nowrap}
.dsh-basalt-bar-track{height:6px;border-radius:999px;overflow:hidden;background:var(--dsw-alias-bg-layer-2)}
.dsh-basalt-bar-fill{height:100%;min-width:0;border-radius:inherit;transition:width .25s ease}
.dsh-basalt-grid-detail{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px 10px}
.dsh-basalt-detail{display:flex;flex-direction:column;gap:1px;min-width:0}
.dsh-basalt-detail-label{font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsh-basalt-detail-value{font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.dsh-basalt-row-between{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}
.dsh-basalt-gpu-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;font-weight:600}
.dsh-basalt-temp{flex:0 0 auto;font-size:12px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.dsh-basalt-hint{font-size:11px;line-height:1.5;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.dsh-basalt-mini{display:flex;flex-direction:column;gap:2px;min-width:0;padding:8px;border-radius:8px;background:var(--dsw-alias-bg-layer-2)}
.dsh-basalt-mini-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;color:var(--dsw-alias-label-secondary)}
.dsh-basalt-mini-value{font-size:15px;font-weight:600;line-height:1.25;font-variant-numeric:tabular-nums}
.dsh-basalt-table{display:flex;flex-direction:column}
.dsh-basalt-table-row{display:grid;grid-template-columns:62px minmax(0,1fr) minmax(0,1fr) minmax(0,1fr);gap:6px;align-items:center;padding:4px 0;font-size:11px;font-variant-numeric:tabular-nums}
.dsh-basalt-table-head{color:var(--dsw-alias-label-secondary);border-bottom:1px solid var(--dsw-alias-border-l1);padding-bottom:4px}
.dsh-basalt-table-row+.dsh-basalt-table-row{border-top:1px solid color-mix(in srgb,var(--dsw-alias-border-l1) 65%,transparent)}
.dsh-basalt-table-num{text-align:right}
.dsh-basalt-mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.dsh-basalt-spinner{display:inline-block;flex:0 0 auto;width:14px;height:14px;border:2px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 25%,transparent);border-top-color:var(--dsw-alias-brand-primary);border-radius:50%;animation:dsh-basalt-spin .8s linear infinite}
.dsh-basalt-spinner--large{width:22px;height:22px;border-width:2.5px}
@keyframes dsh-basalt-spin{to{transform:rotate(360deg)}}
.dsh-basalt-center{display:flex;flex-direction:column;align-items:center;gap:10px;padding:28px 12px;text-align:center}
.dsh-basalt-banner{display:flex;flex-direction:column;gap:2px;padding:9px 10px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 30%,transparent);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,transparent);color:var(--dsw-alias-state-error-primary);font-size:11px;line-height:1.5;overflow-wrap:anywhere}
.dsh-basalt-offline{display:flex;flex-direction:column;align-items:center;gap:8px;padding:26px 16px;text-align:center;border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 30%,var(--dsw-alias-border-l1))}
.dsh-basalt-offline-icon{display:flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 12%,transparent)}
.dsh-basalt-offline-title{font-size:15px;font-weight:600;color:var(--dsw-alias-state-error-primary)}
.dsh-basalt-action-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;margin-top:2px}
.dsh-basalt-settings-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.dsh-basalt-settings-title{margin:0;font-size:14px;font-weight:600}
.dsh-basalt-field{display:flex;flex-direction:column;gap:5px}
.dsh-basalt-field-label{font-size:12px;font-weight:600}
.dsh-basalt-input{width:100%;height:32px;padding:0 9px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;outline:none}
.dsh-basalt-input::placeholder{color:var(--dsw-alias-label-secondary);opacity:.75}
.dsh-basalt-input:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 20%,transparent)}
.dsh-basalt-form-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:2px}
@media (prefers-reduced-motion:reduce){.dsh-basalt-spinner{animation-duration:2.4s}.dsh-basalt-bar-fill{transition:none}}
@container (max-width:300px){.dsh-basalt-grid2{grid-template-columns:1fr}}
`;

    // ---------- generic helpers ----------
    const num = (v) => typeof v === 'number' && Number.isFinite(v);
    const pad2 = (n) => String(n).padStart(2, '0');
    const int = (n) => (num(n) ? Math.round(n).toLocaleString('en-US') : '—');
    const rate = (n) => (num(n) ? (n >= 100 ? n.toFixed(0) : n.toFixed(1)) : '—');
    const gib = (bytes) => (num(bytes) ? (bytes / 1024 ** 3).toFixed(1) : '—');
    const pct = (v, digits = 0) => (num(v) ? `${(v * 100).toFixed(digits)}%` : '—');
    const short = (n) => {
      if (!num(n)) return '—';
      if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
      if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
      if (n >= 1e3) return `${Math.round(n / 1e3)}k`;
      return String(Math.round(n));
    };
    const tail = (a, n) => (Array.isArray(a) ? a.slice(-n) : []);
    const clock = (seconds) => {
      if (!num(seconds) || seconds <= 0) return '—';
      const d = new Date(seconds * 1000);
      return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
    };
    const duration = (seconds) => {
      if (!num(seconds) || seconds < 0) return '—';
      const s = Math.floor(seconds);
      if (s < 60) return `${s}s`;
      if (s < 3600) return `${Math.floor(s / 60)}m ${pad2(s % 60)}s`;
      return `${Math.floor(s / 3600)}h ${pad2(Math.floor((s % 3600) / 60))}m`;
    };
    const toneForPct = (p) => (p >= 92 ? 'error' : p >= 80 ? 'warn' : 'brand');
    const TONE = {
      brand: 'var(--dsw-alias-brand-primary)',
      success: 'var(--dsw-alias-state-success-primary)',
      warn: 'var(--dsw-alias-state-warn-primary)',
      error: 'var(--dsw-alias-state-error-primary)',
      idle: 'var(--dsw-alias-state-idle-primary)',
    };

    function format(template, vars) {
      let text = String(template ?? '');
      if (vars) {
        for (const key of Object.keys(vars)) text = text.split(`{${key}}`).join(String(vars[key]));
      }
      return text;
    }
    function activeDict(ctx) {
      try {
        const lang = String(ctx.locale.getSnapshot().active || 'en').toLowerCase();
        return lang.startsWith('zh') ? DICT.zh : DICT.en;
      } catch {
        return DICT.en;
      }
    }
    function text(ctx, key, vars) {
      const dict = activeDict(ctx);
      return format(dict[key] ?? DICT.en[key] ?? key, vars);
    }
    function displayUrl(url) {
      try {
        return new URL(url).host || String(url);
      } catch {
        return String(url || '');
      }
    }
    function routeUrl(path) {
      const raw =
        (typeof document !== 'undefined' && typeof document.baseURI === 'string' && document.baseURI) ||
        (typeof location !== 'undefined' && location.href) ||
        'http://127.0.0.1/';
      try {
        const base = new URL(raw);
        base.search = '';
        base.hash = '';
        if (!base.pathname.endsWith('/')) base.pathname = base.pathname.replace(/[^/]*$/, '');
        return new URL(String(path).replace(/^\/+/, ''), base).href;
      } catch {
        return `/${String(path).replace(/^\/+/, '')}`;
      }
    }
    async function requestJson(path, options = {}) {
      const init = { ...options, cache: 'no-store', headers: { ...(options.headers || {}) } };
      if (init.body !== undefined) init.headers['Content-Type'] = 'application/json';
      let response;
      try {
        response = await fetch(routeUrl(path), init);
      } catch (error) {
        const wrapped = new Error(error && error.message ? error.message : String(error));
        wrapped.code = 'network';
        throw wrapped;
      }
      let data = null;
      try {
        const raw = await response.text();
        if (raw) data = JSON.parse(raw);
      } catch {
        data = null;
      }
      if (!response.ok) {
        const info = data && data.error && typeof data.error === 'object' ? data.error : {};
        const error = new Error(info.detail || `HTTP ${response.status}`);
        error.code = info.code || 'http';
        error.detail = info.detail || `HTTP ${response.status}`;
        error.status = response.status;
        throw error;
      }
      return data;
    }
    function localizedError(code, detail, t) {
      switch (code) {
        case 'invalid-url':
          return t('errInvalidUrl');
        case 'unreachable':
          return t('errUnreachable');
        case 'timeout':
          return t('errTimeout');
        case 'http':
          return t('errHttp', { detail: detail || 'HTTP' });
        case 'invalid-json':
          return t('errInvalidJson');
        case 'credentials':
          return t('errCredentials');
        case 'bad-request':
          return t('errBadRequest') + (detail ? ` (${detail})` : '');
        case 'bad-json':
          return t('errBadJson');
        case 'not-writable':
          return t('errNotWritable');
        case 'method-not-allowed':
          return t('errMethod');
        case 'save-failed':
          return t('errSaveFailed') + (detail ? ` (${detail})` : '');
        default:
          return detail || t('errUnknown');
      }
    }
    function prefillRate(reqs) {
      for (const r of reqs || []) {
        const read = num(r.prompt_tokens) ? r.prompt_tokens - (num(r.reused) ? r.reused : 0) : 0;
        if (read >= 512 && num(r.prompt_ms) && r.prompt_ms > 0) return read / (r.prompt_ms / 1000);
      }
      return null;
    }
    function statusInfo(state, t) {
      const status = state && state.status ? state.status : 'connecting';
      if (status === 'offline') return { label: t('statusOffline'), tone: 'error' };
      if (status === 'unauthorized') return { label: t('statusAuth'), tone: 'error' };
      if (status === 'error') return { label: t('statusFault'), tone: 'error' };
      if (status === 'connecting') return { label: t('statusConnecting'), tone: 'brand' };
      const live = (state.snap && state.snap.live && state.snap.live.state) || 'idle';
      switch (live) {
        case 'reading':
          return { label: t('statusReading'), tone: 'brand' };
        case 'generating':
          return { label: t('statusGenerating'), tone: 'success' };
        case 'loading':
          return { label: t('statusLoading'), tone: 'warn' };
        case 'asleep':
          return { label: t('statusAsleep'), tone: 'idle' };
        case 'error':
          return { label: t('statusError'), tone: 'error' };
        default:
          return { label: t('statusIdle'), tone: 'idle' };
      }
    }

    // ---------- hooks ----------
    function useT(ctx, props) {
      const [, setTick] = React.useState(0);
      React.useEffect(() => {
        let off;
        try {
          off = ctx.locale.subscribe(() => setTick((v) => v + 1));
        } catch {
          off = undefined;
        }
        return () => {
          if (typeof off === 'function') off();
        };
      }, [ctx]);
      return React.useCallback(
        (key, vars) => {
          if (props && typeof props.t === 'function') {
            try {
              const value = props.t(key, vars);
              if (typeof value === 'string' && value !== key) return value;
            } catch {
              // Fall through to the dictionaries registered by this plugin.
            }
          }
          return text(ctx, key, vars);
        },
        [ctx, props && props.t],
      );
    }

    function useMonitorState() {
      const [state, setState] = React.useState(null);
      const [transportError, setTransportError] = React.useState('');
      const [nonce, setNonce] = React.useState(0);
      React.useEffect(() => {
        let alive = true;
        let timer = null;
        let running = false;
        async function pull() {
          if (running || !alive) return;
          running = true;
          try {
            const data = await requestJson('basalt-monitor/state');
            if (alive && data && typeof data === 'object') {
              setState(data);
              setTransportError('');
            }
          } catch (error) {
            if (alive) setTransportError(error && error.message ? error.message : String(error));
          } finally {
            running = false;
            if (alive) {
              if (timer) clearTimeout(timer);
              timer = setTimeout(pull, 1000);
            }
          }
        }
        void pull();
        return () => {
          alive = false;
          if (timer) clearTimeout(timer);
        };
      }, [nonce]);
      return {
        state,
        transportError,
        refresh: React.useCallback(() => setNonce((n) => n + 1), []),
      };
    }

    // ---------- small visual primitives ----------
    function Svg({ size = 14, children, ...rest }) {
      const items = React.Children.toArray(children);
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
          focusable: false,
          ...rest,
        },
        ...items,
      );
    }
    function IconSettings({ size = 14 }) {
      return h(
        Svg,
        { size },
        h('path', { d: 'M4 7h9M17 7h3M4 17h3M11 17h9M4 12h4M12 12h8', key: 'l' }),
        h('circle', { cx: 15, cy: 7, r: 2, key: 'a' }),
        h('circle', { cx: 10, cy: 12, r: 2, key: 'b' }),
        h('circle', { cx: 9, cy: 17, r: 2, key: 'c' }),
      );
    }
    function IconRefresh({ size = 14 }) {
      return h(
        Svg,
        { size },
        h('path', { d: 'M20 7v5h-5', key: 'a' }),
        h('path', { d: 'M4 17v-5h5', key: 'b' }),
        h('path', { d: 'M6.1 8.5A7 7 0 0 1 18.8 9M17.9 15.5A7 7 0 0 1 5.2 15', key: 'c' }),
      );
    }
    function IconArrowLeft({ size = 14 }) {
      return h(Svg, { size }, h('path', { d: 'M15 5l-7 7 7 7', key: 'p' }));
    }
    function IconOffline({ size = 24 }) {
      return h(
        Svg,
        { size, strokeWidth: 1.6 },
        h('path', { d: 'M3 3l18 18', key: 'a' }),
        h('path', { d: 'M8.6 8.7A9.2 9.2 0 0 0 5 11.3M2.2 8.7a13.5 13.5 0 0 1 3.7-2.6M14.4 5.7a13.5 13.5 0 0 1 7.4 3', key: 'b' }),
        h('path', { d: 'M8.7 14.9a5.2 5.2 0 0 1 2.3-1.3M13.3 13.7a5.2 5.2 0 0 1 2 1.2M12 20h.01', key: 'c' }),
      );
    }
    function Spinner({ large = false }) {
      return h('span', { className: `dsh-basalt-spinner${large ? ' dsh-basalt-spinner--large' : ''}`, 'aria-hidden': true });
    }
    function Chip({ tone, children }) {
      return h('span', { className: `dsh-basalt-chip dsh-basalt-chip--${tone}` }, children);
    }
    function StyleTag() {
      return h('style', null, CSS);
    }
    function Card({ title, children }) {
      const items = React.Children.toArray(children);
      return h('section', { className: 'dsh-basalt-card' }, h('h2', { className: 'dsh-basalt-card-title' }, title), ...items);
    }
    function DetailGrid({ items }) {
      return h(
        'div',
        { className: 'dsh-basalt-grid-detail' },
        ...items.map(([label, value]) =>
          h(
            'div',
            { className: 'dsh-basalt-detail', key: label },
            h('span', { className: 'dsh-basalt-detail-label', title: label }, label),
            h('span', { className: 'dsh-basalt-detail-value', title: value }, value),
          ),
        ),
      );
    }
    function BarRow({ label, right, value, max, tone }) {
      const safeMax = num(max) && max > 0 ? max : 1;
      const safeValue = num(value) ? Math.max(0, Math.min(value, safeMax)) : 0;
      const width = Math.max(0, Math.min(100, (safeValue / safeMax) * 100));
      return h(
        'div',
        { className: 'dsh-basalt-bar' },
        h(
          'div',
          { className: 'dsh-basalt-bar-head' },
          h('span', { className: 'dsh-basalt-bar-label' }, label),
          h('span', { className: 'dsh-basalt-bar-right' }, right),
        ),
        h(
          'div',
          { className: 'dsh-basalt-bar-track', role: 'progressbar', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(width) },
          h('div', { className: 'dsh-basalt-bar-fill', style: { width: `${width}%`, background: TONE[tone] || TONE.brand } }),
        ),
      );
    }
    function Sparkline({ values, color }) {
      const data = values
        .filter((v) => num(v))
        .slice(-CHART_POINTS);
      if (data.length < 2) return null;
      const max = Math.max(1, ...data) * 1.15;
      const points = data.map((v, i) => `${(i / (data.length - 1)) * 100},${26 - (Math.max(0, v) / max) * 24}`).join(' ');
      return h(
        'svg',
        { viewBox: '0 0 100 26', preserveAspectRatio: 'none', style: { display: 'block', width: '100%', height: 26, overflow: 'visible' }, 'aria-hidden': true },
        h('polygon', { points: `${points} 100,26 0,26`, fill: color, opacity: 0.1 }),
        h('polyline', { points, fill: 'none', stroke: color, strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', vectorEffect: 'non-scaling-stroke' }),
      );
    }
    function RateCard({ label, value, hint, values, color }) {
      const data = tail(values, CHART_POINTS).filter((v) => num(v));
      const children = [
        h('span', { className: 'dsh-basalt-rate-label', key: 'l' }, label),
        h(
          'span',
          { className: 'dsh-basalt-rate-value', key: 'v' },
          h('span', { className: 'dsh-basalt-rate-number' }, num(value) ? rate(value) : '—'),
          h('span', { className: 'dsh-basalt-rate-unit' }, 'tok/s'),
        ),
      ];
      if (data.length >= 2) {
        children.push(h(Sparkline, { key: 'chart', values: data, color }));
        if (hint) children.push(h('span', { className: 'dsh-basalt-rate-hint', key: 'h', title: hint }, hint));
      } else if (hint) {
        children.push(h('span', { className: 'dsh-basalt-rate-hint', key: 'h', title: hint }, hint));
      }
      return h('div', { className: 'dsh-basalt-rate' }, ...children);
    }
    function MiniStat({ label, value }) {
      return h(
        'div',
        { className: 'dsh-basalt-mini' },
        h('span', { className: 'dsh-basalt-mini-label', title: label }, label),
        h('span', { className: 'dsh-basalt-mini-value' }, value),
      );
    }

    // ---------- dashboard ----------
    function Header({ state, t, onSettings, onReconnect, busy }) {
      const snap = state && state.snap;
      const eng = (snap && snap.engine) || {};
      const model = eng.model || (snap && snap.models && snap.models[0] && snap.models[0].id) || 'Basalt';
      const chip = statusInfo(state, t);
      const meta = [eng.version ? `v${eng.version}` : '', eng.quant || '', eng.kv ? `KV ${eng.kv}` : ''].filter(Boolean).join(' · ');
      const isOnline = Boolean(state && state.status === 'online');
      const lastOk = state && state.lastOk;
      const updated = !state
        ? t('waitingData')
        : isOnline
          ? lastOk
            ? t('updatedAt', { time: clock(lastOk / 1000) })
            : t('waitingData')
          : lastOk
            ? t('lastUpdatedAt', { time: clock(lastOk / 1000) })
            : t('neverConnected');
      const uptime = isOnline && snap && num(snap.started) ? t('uptime', { duration: duration(Date.now() / 1000 - snap.started) }) : '';
      const reconnectLabel = isOnline ? t('refresh') : t('reconnect');
      return h(
        'div',
        { className: 'dsh-basalt-header' },
        h(
          'div',
          { className: 'dsh-basalt-header-main' },
          h(
            'div',
            { className: 'dsh-basalt-title-row' },
            h('span', { className: 'dsh-basalt-model', title: model }, model),
            h(Chip, { tone: chip.tone }, chip.label),
          ),
          h('div', { className: 'dsh-basalt-meta', title: meta || 'Basalt' }, meta || 'Basalt'),
          h('div', { className: 'dsh-basalt-meta dsh-basalt-meta--dim', title: [updated, uptime].filter(Boolean).join(' · ') }, [updated, uptime].filter(Boolean).join(' · ')),
        ),
        h(
          'div',
          { className: 'dsh-basalt-actions' },
          h(
            'button',
            { type: 'button', className: 'dsh-basalt-btn dsh-basalt-btn--icon', title: t('settings'), 'aria-label': t('settings'), onClick: onSettings },
            h(IconSettings, { size: 14 }),
          ),
          h(
            'button',
            { type: 'button', className: 'dsh-basalt-btn dsh-basalt-btn--icon', title: reconnectLabel, 'aria-label': reconnectLabel, disabled: busy, onClick: onReconnect },
            busy ? h(Spinner) : h(IconRefresh, { size: 14 }),
          ),
        ),
      );
    }

    function LiveCard({ snap, t }) {
      const live = snap.live || {};
      const eng = snap.engine || {};
      const reqs = Array.isArray(snap.requests) ? snap.requests : [];
      const last = reqs[0] || null;
      const hist = snap.history || {};
      const generating = live.state === 'generating';
      const reading = live.state === 'reading';
      const decode = num(live.tok_s) ? live.tok_s : last && num(last.decode_tok_s) ? last.decode_tok_s : null;
      const prefill = num(live.prefill_tok_s_mean) && live.prefill_tok_s_mean > 0 ? live.prefill_tok_s_mean : prefillRate(reqs);
      const ctxCap = (live.kv && live.kv.capacity_tokens) || eng.context || 0;
      const ctxUsed = (live.kv && live.kv.used_tokens) || (last ? (last.prompt_tokens || 0) + (last.output_tokens || 0) : 0);
      const ctxPct = ctxCap > 0 ? ctxUsed / ctxCap : 0;
      const slots = live.slots || {};
      const active = slots.active ?? 0;
      const total = slots.total ?? 0;
      const queued = live.queued ?? slots.queue_depth ?? 0;
      return h(
        Card,
        { title: t('liveSection') },
        h(
          'div',
          { className: 'dsh-basalt-grid2' },
          h(RateCard, {
            label: t('decodeSpeed'),
            value: decode,
            hint: generating ? t('hintGenerating') : last ? t('hintLastRequest', { time: clock(last.time) }) : t('hintNoRequests'),
            values: hist.tok_s,
            color: TONE.brand,
          }),
          h(RateCard, {
            label: t('prefillSpeed'),
            value: prefill,
            hint: reading ? t('hintPrefilling') : t('hintPrefillIdle'),
            values: hist.prefill_tok_s_mean,
            color: TONE.success,
          }),
        ),
        h(BarRow, {
          label: t('contextUsage'),
          right: `${int(ctxUsed)} / ${int(ctxCap)}`,
          value: ctxUsed,
          max: ctxCap,
          tone: toneForPct(ctxPct * 100),
        }),
        h(DetailGrid, {
          items: [
            [t('activeSlots'), `${active} / ${total}`],
            [t('queued'), String(queued)],
          ],
        }),
      );
    }

    function HardwareCard({ snap, t }) {
      const hw = snap.hardware || {};
      const st = snap.hardware_static || {};
      const eng = snap.engine || {};
      const gpu = Array.isArray(hw.gpus) && hw.gpus[0] ? hw.gpus[0] : {};
      const gst = Array.isArray(st.gpus) && st.gpus[0] ? st.gpus[0] : {};
      const gpuName = gst.name || 'GPU';
      const vramUsed = num(gpu.mem_used) ? gpu.mem_used : 0;
      const vramTotal = num(gpu.mem_total) ? gpu.mem_total : 0;
      const vramPct = vramTotal > 0 ? vramUsed / vramTotal : 0;
      const ramUsed = num(hw.ram_used) ? hw.ram_used : 0;
      const ramTotal = num(hw.ram_total) ? hw.ram_total : 0;
      const ramPct = ramTotal > 0 ? ramUsed / ramTotal : 0;
      const util = num(gpu.util) ? gpu.util : 0;
      const parts = gpu.vram_parts || null;
      const children = [
        h(
          'div',
          { className: 'dsh-basalt-row-between', key: 'name' },
          h('span', { className: 'dsh-basalt-gpu-name', title: gpuName }, gpuName),
          h('span', { className: 'dsh-basalt-temp' }, num(gpu.temp) ? `${gpu.temp}°C` : '—'),
        ),
        h(BarRow, { key: 'util', label: t('gpuUtil'), right: `${int(util)}%`, value: util, max: 100, tone: toneForPct(util) }),
        h(BarRow, { key: 'vram', label: t('vram'), right: `${gib(vramUsed)} / ${gib(vramTotal)} GiB`, value: vramUsed, max: vramTotal, tone: toneForPct(vramPct * 100) }),
        h(BarRow, { key: 'ram', label: t('ram'), right: `${gib(ramUsed)} / ${gib(ramTotal)} GiB`, value: ramUsed, max: ramTotal, tone: toneForPct(ramPct * 100) }),
      ];
      if (parts && (num(parts.experts) || num(parts.kv) || num(parts.other))) {
        children.push(
          h('div', { className: 'dsh-basalt-hint', key: 'parts' }, t('vramParts', { experts: gib(parts.experts), kv: gib(parts.kv), other: gib(parts.other) })),
        );
      }
      children.push(
        h(DetailGrid, {
          key: 'detail',
          items: [
            [t('power'), num(gpu.power) && num(gpu.power_limit) ? `${Math.round(gpu.power)} / ${Math.round(gpu.power_limit)} W` : '—'],
            [t('temperature'), num(gpu.temp) ? `${gpu.temp} °C` : '—'],
            [t('expertsResident'), num(eng.expert_slots) && num(eng.expert_total) ? `${int(eng.expert_slots)} / ${int(eng.expert_total)}` : '—'],
            [t('freeVram'), num(eng.vram_free_mib) ? `${int(eng.vram_free_mib)} MiB` : '—'],
            [t('pcie'), num(gpu.pcie_gen) && num(gpu.pcie_width) ? `Gen${gpu.pcie_gen} x${gpu.pcie_width}` : '—'],
            [t('cpu'), num(hw.cpu) ? `${hw.cpu.toFixed(1)}%` : '—'],
          ],
        }),
      );
      return h(Card, { title: t('hardwareSection') }, ...children);
    }

    function TotalsCard({ snap, t }) {
      const total = snap.totals || {};
      const best = snap.best || {};
      const hit = num(total.prompt) && total.prompt > 0 && num(total.reused) ? total.reused / total.prompt : null;
      const bestDecode = best.decode && num(best.decode.tok_s) ? `${rate(best.decode.tok_s)} tok/s` : '—';
      const bestPrefill = best.prefill && num(best.prefill.tok_s) ? `${rate(best.prefill.tok_s)} tok/s` : '—';
      return h(
        Card,
        { title: t('totalsSection') },
        h(
          'div',
          { className: 'dsh-basalt-grid3' },
          h(MiniStat, { label: t('requestsCount'), value: int(total.requests) }),
          h(MiniStat, { label: t('outputTokens'), value: short(total.written) }),
          h(MiniStat, { label: t('cacheReuse'), value: pct(hit, 1) }),
        ),
        h('div', { className: 'dsh-basalt-hint' }, t('inputReuse', { prompt: short(total.prompt), reused: short(total.reused) })),
        h('div', { className: 'dsh-basalt-hint' }, t('bestRates', { decode: bestDecode, prefill: bestPrefill })),
      );
    }

    function LastRequestCard({ snap, t }) {
      const reqs = Array.isArray(snap.requests) ? snap.requests : [];
      const r = reqs[0];
      if (!r) return null;
      const hit = num(r.prompt_tokens) && r.prompt_tokens > 0 && num(r.reused) ? r.reused / r.prompt_tokens : null;
      return h(
        Card,
        { title: t('lastRequestSection') },
        h(DetailGrid, {
          items: [
            [t('ttft'), num(r.ttft_s) ? `${r.ttft_s.toFixed(2)} s` : '—'],
            [t('totalDuration'), num(r.duration_s) ? `${r.duration_s.toFixed(1)} s` : '—'],
            [t('inputTokens'), int(r.prompt_tokens)],
            [t('cacheReuse'), pct(hit, 1)],
            [t('outputTokens'), int(r.output_tokens)],
            [t('decodeRate'), num(r.decode_tok_s) ? `${rate(r.decode_tok_s)} tok/s` : '—'],
          ],
        }),
        h(
          'div',
          { className: 'dsh-basalt-hint' },
          t('lastRequestMeta', {
            time: clock(r.time),
            finish: r.finish || '—',
            slot: r.slot ?? 0,
            hit: pct(r.hit_rate, 1),
            ssd: pct(r.ssd_share, 1),
          }),
        ),
      );
    }

    function RecentRequestsCard({ snap, t }) {
      const reqs = Array.isArray(snap.requests) ? snap.requests : [];
      if (!reqs.length) return null;
      const head = h(
        'div',
        { className: 'dsh-basalt-table-row dsh-basalt-table-head', key: 'head' },
        h('span', null, t('colTime')),
        h('span', { className: 'dsh-basalt-table-num' }, t('colInput')),
        h('span', { className: 'dsh-basalt-table-num' }, t('colOutput')),
        h('span', { className: 'dsh-basalt-table-num' }, t('colSpeed')),
      );
      const rows = reqs.slice(0, MAX_REQUESTS).map((r, i) =>
        h(
          'div',
          { className: 'dsh-basalt-table-row', key: r.id ?? `${r.time ?? 'r'}-${i}` },
          h('span', { className: 'dsh-basalt-mono' }, clock(r.time)),
          h('span', { className: 'dsh-basalt-table-num' }, int(r.prompt_tokens)),
          h('span', { className: 'dsh-basalt-table-num' }, int(r.output_tokens)),
          h('span', { className: 'dsh-basalt-table-num' }, num(r.decode_tok_s) ? rate(r.decode_tok_s) : '—'),
        ),
      );
      return h(Card, { title: t('recentRequestsSection') }, h('div', { className: 'dsh-basalt-table' }, head, ...rows));
    }

    // ---------- state-specific views ----------
    function OfflineView({ state, t, onReconnect, onSettings, busy }) {
      const detail = state.error && state.error.detail ? state.error.detail : '';
      const last = state.lastOk ? t('lastUpdatedAt', { time: clock(state.lastOk / 1000) }) : t('neverConnected');
      // Before the first successful connection, configuring the address/key is
      // the more likely next step than retrying the same unreachable address.
      const configureFirst = !state.lastOk;
      return h(
        'div',
        { className: 'dsh-basalt-card dsh-basalt-offline', title: detail || undefined },
        h('div', { className: 'dsh-basalt-offline-icon' }, h(IconOffline, { size: 24 })),
        h('div', { className: 'dsh-basalt-offline-title', role: 'status' }, t('offlineTitle')),
        h('div', { className: 'dsh-basalt-hint' }, t('offlineHint', { url: displayUrl(state.baseUrl) })),
        h('div', { className: 'dsh-basalt-hint dsh-basalt-meta--dim' }, last),
        h(
          'div',
          { className: 'dsh-basalt-action-row' },
          h(
            'button',
            {
              type: 'button',
              className: `dsh-basalt-btn${configureFirst ? '' : ' dsh-basalt-btn--accent'}`,
              onClick: onReconnect,
              disabled: busy,
            },
            busy ? h(Spinner) : h(IconRefresh, { size: 14 }),
            busy ? t('reconnecting') : t('reconnect'),
          ),
          h(
            'button',
            {
              type: 'button',
              className: `dsh-basalt-btn${configureFirst ? ' dsh-basalt-btn--accent' : ''}`,
              onClick: onSettings,
            },
            h(IconSettings, { size: 14 }),
            t('settings'),
          ),
        ),
      );
    }

    function AuthView({ state, t, onSettings, onReconnect, busy }) {
      const status = (state.error && state.error.status) || 401;
      return h(
        'div',
        { className: 'dsh-basalt-card dsh-basalt-offline' },
        h('div', { className: 'dsh-basalt-offline-icon' }, h(IconOffline, { size: 24 })),
        h('div', { className: 'dsh-basalt-offline-title', role: 'status' }, t('authTitle')),
        h('div', { className: 'dsh-basalt-hint' }, t('authHint', { status })),
        state.error && state.error.detail ? h('div', { className: 'dsh-basalt-hint dsh-basalt-mono' }, state.error.detail) : null,
        h(
          'div',
          { className: 'dsh-basalt-action-row' },
          h(
            'button',
            { type: 'button', className: 'dsh-basalt-btn dsh-basalt-btn--accent', onClick: onSettings },
            h(IconSettings, { size: 14 }),
            t('authAction'),
          ),
          h(
            'button',
            { type: 'button', className: 'dsh-basalt-btn', onClick: onReconnect, disabled: busy },
            busy ? h(Spinner) : h(IconRefresh, { size: 14 }),
            busy ? t('reconnecting') : t('reconnect'),
          ),
        ),
      );
    }

    function FaultView({ state, t, onReconnect, onSettings, busy }) {
      const error = state.error || {};
      const message = localizedError(error.code, error.detail, t);
      return h(
        'div',
        { className: 'dsh-basalt-card dsh-basalt-offline' },
        h('div', { className: 'dsh-basalt-offline-icon' }, h(IconOffline, { size: 24 })),
        h('div', { className: 'dsh-basalt-offline-title', role: 'status' }, t('faultTitle')),
        h('div', { className: 'dsh-basalt-hint' }, t('faultHint')),
        h('div', { className: 'dsh-basalt-hint dsh-basalt-mono' }, message),
        h(
          'div',
          { className: 'dsh-basalt-action-row' },
          h(
            'button',
            { type: 'button', className: 'dsh-basalt-btn dsh-basalt-btn--accent', onClick: onReconnect, disabled: busy },
            busy ? h(Spinner) : h(IconRefresh, { size: 14 }),
            busy ? t('reconnecting') : t('reconnect'),
          ),
          h(
            'button',
            { type: 'button', className: 'dsh-basalt-btn', onClick: onSettings },
            h(IconSettings, { size: 14 }),
            t('settings'),
          ),
        ),
      );
    }

    // ---------- settings ----------
    function SettingsView({ t, onDone, onBack }) {
      const [loading, setLoading] = React.useState(true);
      const [loaded, setLoaded] = React.useState(false);
      const [baseUrl, setBaseUrl] = React.useState('');
      const [apiKey, setApiKey] = React.useState('');
      const [hasApiKey, setHasApiKey] = React.useState(false);
      const [masked, setMasked] = React.useState(null);
      const [error, setError] = React.useState('');
      const [busy, setBusy] = React.useState(false);
      const [reloadToken, setReloadToken] = React.useState(0);
      const alive = React.useRef(true);
      React.useEffect(() => {
        alive.current = true;
        (async () => {
          try {
            const cfg = await requestJson('basalt-monitor/config');
            if (!alive.current) return;
            setBaseUrl(cfg && (cfg.baseUrl || cfg.defaultBaseUrl) ? cfg.baseUrl || cfg.defaultBaseUrl : '');
            setHasApiKey(Boolean(cfg && cfg.hasApiKey));
            setMasked(cfg && typeof cfg.masked === 'string' ? cfg.masked : null);
            setLoaded(true);
          } catch (err) {
            if (alive.current) {
              setError(t('configLoadFailed', { message: localizedError(err.code, err.detail || err.message, t) }));
            }
          } finally {
            if (alive.current) setLoading(false);
          }
        })();
        return () => {
          alive.current = false;
        };
      }, [reloadToken]);

      function retryLoad() {
        setError('');
        setLoading(true);
        setReloadToken((value) => value + 1);
      }

      async function save(event) {
        if (event) event.preventDefault();
        if (busy) return;
        setBusy(true);
        setError('');
        try {
          const body = { baseUrl };
          if (apiKey.trim()) body.apiKey = apiKey.trim();
          await requestJson('basalt-monitor/config', { method: 'POST', body: JSON.stringify(body) });
          if (alive.current) onDone();
        } catch (err) {
          if (alive.current) {
            setError(t('configSaveFailed', { message: localizedError(err.code, err.detail || err.message, t) }));
          }
        } finally {
          if (alive.current) setBusy(false);
        }
      }

      async function clearKey() {
        if (busy) return;
        setBusy(true);
        setError('');
        try {
          await requestJson('basalt-monitor/config', { method: 'POST', body: JSON.stringify({ clearApiKey: true }) });
          if (alive.current) onDone();
        } catch (err) {
          if (alive.current) {
            setError(t('configSaveFailed', { message: localizedError(err.code, err.detail || err.message, t) }));
          }
        } finally {
          if (alive.current) setBusy(false);
        }
      }

      const keyPlaceholder = hasApiKey
        ? masked
          ? t('apiKeySaved', { masked })
          : t('apiKeySavedUnknown')
        : t('apiKeyPlaceholder');

      const body = [];
      if (loading) {
        body.push(
          h('div', { className: 'dsh-basalt-center', key: 'loading' }, h(Spinner, { large: true }), h('div', { className: 'dsh-basalt-hint' }, t('loadingConfig'))),
        );
      } else if (loaded) {
        body.push(
          h(
            'form',
            { className: 'dsh-basalt-card', onSubmit: save, key: 'form' },
            h(
              'label',
              { className: 'dsh-basalt-field' },
              h('span', { className: 'dsh-basalt-field-label' }, t('addressLabel')),
              h('input', {
                className: 'dsh-basalt-input dsh-basalt-mono',
                type: 'text',
                name: 'basalt-url',
                value: baseUrl,
                placeholder: 'http://127.0.0.1:8686',
                spellCheck: false,
                autoComplete: 'off',
                'aria-label': t('addressLabel'),
                onChange: (event) => setBaseUrl(event.target.value),
              }),
              h('span', { className: 'dsh-basalt-hint' }, t('addressHint')),
            ),
            h(
              'label',
              { className: 'dsh-basalt-field' },
              h('span', { className: 'dsh-basalt-field-label' }, t('apiKeyLabel')),
              h('input', {
                className: 'dsh-basalt-input dsh-basalt-mono',
                type: 'password',
                name: 'basalt-api-key',
                value: apiKey,
                placeholder: keyPlaceholder,
                spellCheck: false,
                autoComplete: 'off',
                'aria-label': t('apiKeyLabel'),
                onChange: (event) => setApiKey(event.target.value),
              }),
              h('span', { className: 'dsh-basalt-hint' }, t('apiKeyKeepHint')),
              h('span', { className: 'dsh-basalt-hint dsh-basalt-meta--dim' }, t('keyStorageHint')),
            ),
            h(
              'div',
              { className: 'dsh-basalt-form-actions' },
              h(
                'button',
                { type: 'submit', className: 'dsh-basalt-btn dsh-basalt-btn--accent', disabled: busy },
                busy ? h(Spinner) : null,
                busy ? t('saving') : t('save'),
              ),
            ),
          ),
        );
        if (hasApiKey) {
          body.push(
            h(
              'div',
              { className: 'dsh-basalt-card', key: 'clear' },
              h('div', { className: 'dsh-basalt-hint' }, t('clearKeyHint')),
              h(
                'div',
                { className: 'dsh-basalt-form-actions' },
                h('button', { type: 'button', className: 'dsh-basalt-btn dsh-basalt-btn--danger-link', disabled: busy, onClick: clearKey }, t('clearKey')),
              ),
            ),
          );
        }
      }
      return h(
        'div',
        { className: 'dsh-basalt-root' },
        h(StyleTag),
        h(
          'div',
          { className: 'dsh-basalt-settings-head' },
          h(
            'button',
            { type: 'button', className: 'dsh-basalt-btn dsh-basalt-btn--link', onClick: onBack },
            h(IconArrowLeft, { size: 14 }),
            t('back'),
          ),
          h('h2', { className: 'dsh-basalt-settings-title' }, t('settingsTitle')),
          h('span', { style: { width: 1 } }),
        ),
        error ? h('div', { className: 'dsh-basalt-banner', role: 'alert' }, error) : null,
        !loading && !loaded
          ? h(
              'div',
              { className: 'dsh-basalt-action-row' },
              h(
                'button',
                { type: 'button', className: 'dsh-basalt-btn dsh-basalt-btn--accent', onClick: retryLoad },
                h(IconRefresh, { size: 14 }),
                t('retry'),
              ),
            )
          : null,
        ...body,
      );
    }

    // ---------- main right-sidebar body ----------
    function BasaltPanel({ monitorCtx, t: propT }) {
      const ctx = monitorCtx;
      const t = useT(ctx, { t: propT });
      const { state, transportError, refresh } = useMonitorState();
      const [view, setView] = React.useState('monitor');
      const [busy, setBusy] = React.useState(false);
      const [actionError, setActionError] = React.useState('');

      React.useEffect(() => {
        if (!actionError) return undefined;
        const id = setTimeout(() => setActionError(''), 7000);
        return () => clearTimeout(id);
      }, [actionError]);

      async function reconnect() {
        if (busy) return;
        setBusy(true);
        setActionError('');
        try {
          await requestJson('basalt-monitor/reconnect', { method: 'POST', body: '{}' });
          refresh();
        } catch (err) {
          setActionError(t('reconnectFailed', { message: localizedError(err.code, err.detail || err.message, t) }));
        } finally {
          setBusy(false);
        }
      }

      if (view === 'settings') {
        return h(SettingsView, {
          t,
          onBack: () => setView('monitor'),
          onDone: () => {
            setView('monitor');
            refresh();
          },
        });
      }

      const status = state && state.status;
      const children = [];
      if (transportError) {
        children.push(h('div', { className: 'dsh-basalt-banner', role: 'status', key: 'transport' }, t('backendError', { message: transportError })));
      }
      if (actionError) {
        children.push(h('div', { className: 'dsh-basalt-banner', role: 'alert', key: 'action' }, actionError));
      }

      let content;
      if (!state) {
        content = [h('div', { className: 'dsh-basalt-center', key: 'center' }, h(Spinner, { large: true }), h('div', { className: 'dsh-basalt-hint' }, t('connectingTitle')))];
      } else if (status === 'offline') {
        content = [h(OfflineView, { key: 'offline', state, t, onReconnect: reconnect, onSettings: () => setView('settings'), busy })];
      } else if (status === 'unauthorized') {
        content = [h(AuthView, { key: 'auth', state, t, onReconnect: reconnect, onSettings: () => setView('settings'), busy })];
      } else if (status === 'error') {
        content = [h(FaultView, { key: 'fault', state, t, onReconnect: reconnect, onSettings: () => setView('settings'), busy })];
      } else if (!state.snap) {
        content = [h('div', { className: 'dsh-basalt-center', key: 'center' }, h(Spinner, { large: true }), h('div', { className: 'dsh-basalt-hint' }, t('connectingTitle')))];
      } else {
        const snap = state.snap;
        content = [
          h(LiveCard, { key: 'live', snap, t }),
          h(HardwareCard, { key: 'hardware', snap, t }),
          h(TotalsCard, { key: 'totals', snap, t }),
          h(LastRequestCard, { key: 'last', snap, t }),
          h(RecentRequestsCard, { key: 'recent', snap, t }),
        ];
      }

      return h(
        'div',
        { className: 'dsh-basalt-root' },
        h(StyleTag),
        h(Header, { state, t, onSettings: () => setView('settings'), onReconnect: reconnect, busy }),
        ...children,
        ...content,
      );
    }

    return {
      inject: ['slots', 'locale', 'sidebarRightTabs', 'sidebarRight'],
      apply(ctx) {
        ctx.effect(() => {
          const offEn = ctx.locale.register(NS, 'en', DICT.en);
          const offZh = ctx.locale.register(NS, 'zh', DICT.zh);
          return () => {
            try {
              offEn();
            } catch {}
            try {
              offZh();
            } catch {}
          };
        }, 'basalt-monitor: dictionaries');

        ctx.effect(
          () =>
            ctx.sidebarRightTabs.register({
              id: IMPL_ID,
              kind: KIND,
              title: () => text(ctx, 'title'),
              guide: [
                {
                  id: IMPL_ID,
                  order: 30,
                  title: () => text(ctx, 'guideTitle'),
                  description: () => text(ctx, 'guideDescription'),
                },
              ],
            }),
          'basalt-monitor: tab type',
        );

        ctx.effect(
          () =>
            ctx.slots.inject('sidebar.right.pane.tab', () =>
              ctx.slots.register(
                {
                  name: 'sidebar.right.pane.tab',
                  key: IMPL_ID,
                  locale: NS,
                  inject: () => ({ monitorCtx: ctx }),
                },
                BasaltPanel,
              ),
            ),
          'basalt-monitor: tab body',
        );

        // Open the panel once per browser profile on first activation so the
        // monitor is visible immediately after installation. Afterwards the
        // right sidebar's add-tab guide reopens it.
        ctx.effect(() => {
          let timer = null;
          let stopped = false;
          let tries = 0;
          try {
            if (window.localStorage.getItem(AUTO_OPEN_KEY)) return undefined;
          } catch {
            // Storage may be unavailable; still try once.
          }
          const attemptOpen = () => {
            if (stopped) return;
            try {
              ctx.sidebarRight.openTab(KIND);
              try {
                window.localStorage.setItem(AUTO_OPEN_KEY, '1');
              } catch {}
            } catch {
              tries += 1;
              if (tries < 16 && !stopped) timer = setTimeout(attemptOpen, 500);
            }
          };
          timer = setTimeout(attemptOpen, 800);
          return () => {
            stopped = true;
            if (timer) clearTimeout(timer);
          };
        }, 'basalt-monitor: first open');
      },
    };
  },
});
