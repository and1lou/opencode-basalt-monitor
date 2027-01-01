# opencode-basalt-monitor

[简体中文](https://github.com/and1lou/opencode-basalt-monitor/blob/main/README.md) | English

An OpenCode Desktop right-sidebar plugin that shows the live status of the local Basalt LLM inference service.

The Basalt service defaults to `http://127.0.0.1:8686`; the plugin requests `GET /metrics` every 2 seconds.

## Features

- Model and status: model name, running state (idle / prefill / generating), version, quantization, KV, uptime
- Speed: decode speed (tok/s) and prefill speed, with a 30-point sparkline
- Hardware: VRAM and GPU usage, context window usage
- Cumulative stats: request count, token count, average speed
- Details of the latest request and a list of recent requests
- When the service is unreachable, shows "Basalt offline" and stops retrying automatically; click "Refresh" in the top-right corner of the panel or change a setting to reconnect
- Settings page **Settings › Basalt**: configure the service address (IP:port or full URL) and API key; the API key is stored in the system credential manager
- Chinese/English UI follows the OpenCode Desktop display language

## Installation

Once published to npm:

```sh
opencode plugin add opencode-basalt-monitor
```

Or add `"opencode-basalt-monitor"` to the `plugins` array in `opencode.json(c)`, restart OpenCode Desktop, and allow the plugin in the prompt. Permissions requested by the plugin:

- `network`: request Basalt's `/metrics`
- `secrets`: read and write the API key through the system credential manager

## Usage

1. Open the **Basalt** panel in the right sidebar, or run `/basalt` to toggle it
2. Open **Settings › Basalt** (or click the settings icon in the top-right corner of the panel)
3. **Service address**: defaults to `http://127.0.0.1:8686`; short forms like `192.168.1.5:8686` are accepted, with `http://` added automatically
4. **API key**: Basalt's Bearer key; saved and applied immediately on Enter or blur

## Requirements

- OpenCode Desktop 2.6+ (GUI plugin contract 1.22)
- Basalt service exposing `GET /metrics`, authenticated via `Authorization: Bearer <key>`

## Development

Load from a local directory (`opencode.json(c)`):

```jsonc
{
  "plugins": ["file:///F:/OpenCodeProject/opencode-basalt-monitor"]
}
```

- `gui/plugin.toml`: GUI manifest (`contract = "1.22"`, `capabilities = ["network", "secrets"]`)
- `gui/init.js`: CommonJS window entry (`plugin.defineWindow`)
- `gui/locales/`: Chinese/English catalogs (`en.json`, `zh.json`)

## License

MIT
