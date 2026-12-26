# Basalt Monitor（DSH 插件）

DeepSeek Harness 右侧边栏插件：实时显示 Basalt 大模型推理服务的运行状态。界面和交互参考了 `opencode-basalt-monitor`，但这里是独立的 DSH 插件实现（Host + Client），不依赖 OpenCode。

## 功能

- **模型与状态**：模型名、运行状态（空闲 / 预填充 / 生成中 / 加载中 / 休眠 / 错误）、版本、量化方式、KV、运行时长
- **实时速度**：解码速度、预填充速度，带最近 30 个点的迷你趋势线
- **上下文与槽位**：上下文占用、活跃槽位、排队数量
- **硬件**：GPU 利用率、显存、内存、温度、功耗、专家常驻、空闲显存、PCIe、CPU
- **累计统计**：请求数、输出 tokens、缓存复用率、最佳解码 / 预填充速度
- **最近请求**：上次请求明细与最近请求列表
- **连接设置**：在面板右上角齿轮里配置 Basalt 服务地址（`IP:端口` 或完整 URL）和 API Key
- **离线处理**：连接失败或超时后显示「Basalt 离线」，**停止自动重试**；只有点「重新连接」或修改设置后才再次尝试

## 打开方式

1. 安装后首次激活会自动在右侧边栏打开 **Basalt 监控** 标签页
2. 关闭后，在右侧边栏标签栏的添加页面（guide）中选择 **Basalt 监控** 即可重新打开

## 安装

从 npm 安装：

```sh
dsh plugin add dsh-basalt-monitor
```

本仓库的 `dsh-basalt-monitor/` 子目录是 DSH 版源码；仓库根目录是 OpenCode Desktop 版。

## 配置

点面板右上角的齿轮打开 **连接设置**：

- **服务地址**：默认 `http://127.0.0.1:8686`，可写 `192.168.1.5:8686` 这类简写（自动补 `http://`），末尾的 `/` 会被去掉
- **API Key**：Basalt 的 Bearer Key。留空保存表示保持当前 Key；输入新值会替换。Key 保存在 DSH 的凭据存储（引用名 `BASALT_MONITOR_API_KEY`），不会出现在 DSH 配置文件中，也不会返回给浏览器；只有 Host 端请求 Basalt `GET /metrics` 时放在 `Authorization: Bearer <key>` 里
- 点击 **保存并重连** 后立即生效

## 状态说明

| 状态 | 含义 | 是否自动重试 |
|---|---|---|
| 空闲 / 预填充 / 生成中 / 加载中 / 休眠 | 正常在线，显示 Basalt 返回的实时状态 | 是（每 2 秒一次 `/metrics`） |
| 连接中 | 首次连接或点「重新连接」后的一次请求进行中 | 仅该次请求 |
| **Basalt 离线** | 连接失败、DNS 失败或 6 秒超时 | **否** |
| 鉴权失败 | Basalt 返回 HTTP 401 / 403，通常是 API Key 未填或无效 | **否** |
| Basalt 异常 | 其他 HTTP 错误、返回非 JSON 或不支持的数据 | **否** |

## 环境要求

- DeepSeek Harness `0.3.0-rc.5` 或兼容的 `0.3.x`（右侧边栏 `sidebarRightTabs` / `sidebarRight` 扩展点）
- Basalt 服务提供 `GET /metrics`，鉴权方式为 `Authorization: Bearer <key>`

## 开发

本目录即本地 bundle：

- `index.js`：Host 端，负责轮询 Basalt、保存地址、读写凭据、提供同源 JSON 路由
- `client.js`：Client 端，注册右侧边栏标签页和设置界面
- `cordis.patch.yml`：bundle 行（id `basalt-monitor`）
- `locale/en.json`、`locale/zh.json`：插件管理器展示用的标题与说明
- `icon.svg`：插件图标

Host 路由（同源、需要 DSH 页面登录态）：

- `GET /basalt-monitor/state`：最近一次状态快照
- `GET /basalt-monitor/config`：服务地址与已保存 Key 的脱敏状态
- `POST /basalt-monitor/config`：保存 `{ baseUrl?, apiKey?, clearApiKey? }`
- `POST /basalt-monitor/reconnect`：手动重新连接

## License

MIT
