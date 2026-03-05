# Rage Bait Transformer

Chrome extension that detects rage bait in your social media feeds and rewrites it in-place as content about what you actually want to learn.

"Rage bait" was Oxford's 2025 Word of the Year. Nobody's building the antidote — so we did.

Built as a vibe coding project with Claude Code.

## How It Works

1. You tell the extension what you want to learn about (distributed systems, Stoic philosophy, whatever)
2. As you scroll, it scans each post for rage bait using Groq's fast inference
3. Rage bait gets rewritten in-place as a short lesson on your chosen topic
4. A badge shows it was transformed — click it to see the original

## Supported Sites

- Twitter / X
- Reddit
- Facebook
- Threads
- LinkedIn

Each site can be toggled on/off in the settings.

## Install

This is a plain Chrome Extension (MV3) with no build step.

1. Clone the repo
2. Go to `chrome://extensions/`
3. Enable "Developer mode" (top right)
4. Click "Load unpacked" and select this directory
5. Click the extension icon → Settings
6. Enter your [Groq API key](https://console.groq.com) (free) and your learning topic
7. Open Twitter/X (or any supported site) and scroll

## Project Structure

```
manifest.json          # MV3 extension manifest
scripts/
  content.js           # Content script — detects posts, replaces rage bait
  content.css          # Styles for transformed posts and badges
  background.js        # Service worker — calls Groq API
options/
  options.html         # Settings page
  options.js           # Settings logic
```

## License

MIT
