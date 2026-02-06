# krea-cli

> **Disclaimer:** This is an unofficial, community-built CLI tool. It is not affiliated with, endorsed by, or maintained by Krea AI.

CLI tool for [Krea AI](https://krea.ai) image/video generation and enhancement.

## Setup

```bash
npm install -g krea-cli
export KREA_API_KEY=your_key_here
```

## Usage

### Image generation

```bash
krea image flux -p "a cat in space"
krea image gpt-image -p "logo design" --width 1536 --height 1024
krea image flux-pro -p "portrait" --steps 30 --guidance 7.5
```

### Video generation

```bash
krea video veo-3.1 -p "ocean waves crashing" --duration 8
krea video kling-2.6 -p "timelapse" --mode pro --aspect-ratio 16:9
```

### Image enhancement

```bash
krea enhance topaz --image-url "https://example.com/photo.jpg" --scale 4
krea enhance bloom --image-url "https://example.com/old-photo.jpg"
```

### List available models

```bash
krea models              # all models
krea models image        # image models only
krea models video        # video models only
krea models --sort cost  # sort by compute units
krea models --json       # JSON output
```

## Global options

| Option | Description |
|---|---|
| `--json` | Structured JSON output |
| `--no-poll` | Return job ID immediately |
| `--timeout <ms>` | Max poll wait (default: 300000) |

## Output

- Default: asset URLs printed one per line (pipeable)
- `--json`: full job response as JSON
- `--no-poll`: job ID only (or `{id, status}` with `--json`)

## Exit codes

| Code | Meaning |
|---|---|
| 0 | Success |
| 1 | General error |
| 2 | Auth error (401) |
| 3 | Insufficient credits (402) |
| 4 | Rate limited (429) |

## Development

```bash
npm install
npm run build
npm run typecheck
npm test
```

## License

MIT
