# Bubble

[Open Bubble](https://adam-yung.github.io/chevron/)

![A smiling frog and two daisies in a soap bubble on a pink pond](src/editions/bubble-preview.webp)

Type to search, press **Shift** to open your sites or click the frog to reveal the controls. **Escape** takes you back to the pond. The picture button switches between **Petal pond**, **Mint spring** and **Firefly dusk**. The layers button changes layouts.

Move your cursor around the pond and watch the frog follow it with both eyes. Hover over the frog to see it raise its magnifying glass. Start typing and it jumps from the lily pad to the top of search. It hops from side to side as you page through sites and follows you across Settings tabs, including the macro editor. Press **Escape** to send it home. Each landing throws up a little splash and ripples at its feet.

Two little fish explore the whole pond and dart ahead when a ripple reaches them. Watch the bees land on the daisies and lotus, fold their wings and rest before taking off. Tap near a bee to see it scatter pollen.

Drag the bubble across the water and release it. Ripples follow the outline as it stretches into a search bar or lifts into a results panel. Each keystroke sends a small wave from the text cursor. Tap the water to rock the lily pads, or tap the sleeping frog for a surprise.

Turn on reduced motion in your system settings or set animation speed to zero for a still pond.

## Other start pages

| [Horizon](src/editions/horizon-preview.webp) | [Folio](src/editions/folio-preview.webp) | [Signal](src/editions/signal-preview.webp) |
|---|---|---|
| ![A twilight lake behind the clock](src/editions/horizon-preview.webp) | ![A landscape print and a directory on cream paper](src/editions/folio-preview.webp) | ![An orange dot matrix clock and waveform](src/editions/signal-preview.webp) |
| Cycle through three landscapes or hide the controls for a quiet clock. Typing brings search back. | Pick a print ink and browse a directory of your sites. The greeting changes with the time of day. | Switch between three interactive waveforms, launch sites from raised keys and start a 25-minute focus session. |

You can switch layouts in **Settings → Appearance → Start page** too. Search, history and saved sites follow you. The original Sleeve Patch layout is still available there.

A fresh install opens Bubble. Use `?edition=bubble`, `?edition=horizon`, `?edition=folio` or `?edition=signal` to select a specific layout. A link overrides the saved choice.

Run `npm ci` and `npm run dev` for local development. For a portable copy, run `npm run build` and open `dist/index.html`. All artwork, fonts, icons and configuration are included.

## What You Can Do

### Search smarter
Start typing and Bubble shows suggestions from Google autocomplete and your personal history. Press Enter to search. That's it — no clicking, no menus.

### Launch anything with macros
Set up short triggers for your most-visited sites. Type `git` and press Enter to go straight to GitHub. Type `so?how to center a div` to search Stack Overflow directly. Macros are fully customizable with colors, icons, and keyboard shortcuts.

### Get instant answers
No need to open a calculator app or Google a conversion:

| You type | You get |
|---|---|
| `2 * (3 + 4)`, `sqrt(2)`, `5!` | `14`, `1.414213562`, `120` — copied to clipboard on Enter |
| `15% of 80`, `80 - 20%` | `12`, `64` |
| `100 EUR to USD` | Live exchange rate, no API key needed |
| `5kg in lb`, `10 km in mi`, `72 f to c` | Weight, length, temperature, volume, area, speed, data size, duration |
| `255 in hex` | `0xff` |
| `time in tokyo`, `3pm london to new york` | Time zones, offline |

Type a web address (`github.com/you`, `localhost:3000`) and Enter goes straight there. Alt+Enter or Cmd+Enter opens any result in a
new tab.

### Ask AI inline
Double-tap Space to stream an answer from ChatGPT, Ollama, LM Studio, or any OpenAI-compatible endpoint. The response appears beside your query. Press Esc to return to suggestions.

### See the weather at a glance
A minimal weather chip shows current conditions. Click it for a 5-day forecast. Powered by OpenWeatherMap (free tier).

### Browse your macros visually
Choose **All sites**, tap Shift, right-click or scroll up to open the grid. Type to filter, move with the arrows and press Enter to open a site. Shift plus a card’s letter opens it directly. Star and reorder entries in **Settings → Macros** to change which sites appear first.

### Stay in control
Press `?` to see every keyboard shortcut. Open Settings to configure everything from search engines to animation behavior. Export your macros, commands and engines as JSON to carry them between machines.

---

## Get Started

Bubble works anywhere a modern browser runs. Choose the setup that fits your workflow:

### Option 1: Local file (simplest)

Open the HTML file directly in your browser. Zero dependencies, works offline, nothing to install.

1. Download the `bubble` artifact from a successful [branch build](https://github.com/Adam-Yung/chevron/actions/workflows/ci.yml?query=branch%3Amaster) while signed in to GitHub.
2. Unzip anywhere
3. Set your browser's homepage or new-tab URL to the file:
   ```
   file:///path/to/Bubble.html
   ```

**Best for:** Single machine, maximum privacy, offline-first use.

### Option 2: Local HTTP server (recommended for daily use)

Serving over localhost fixes the Chromium address-bar focus issue — when you open a new tab, the cursor lands in Bubble's search field instead of the browser's URL bar.

**Using Python (already on most systems):**
```bash
cd /path/to/dist
python3 -m http.server 8080
```

**Using Node.js:**
```bash
npx http-server /path/to/dist -p 8080
```

Then set `http://localhost:8080` as your new-tab page.

> **Tip for Chromium users:** Install the [New Tab Redirect](https://chrome.google.com/webstore/detail/new-tab-redirect/icpgjfneehieebagbmdbhnlpiopdcmna) extension and point it at `http://localhost:8080` for proper focus behavior on every new tab.

**Best for:** Daily driver on desktop. Fast, local, and the cursor always lands in the right place.

### Option 3: Android tablet or phone (Termux)

Run Bubble as your mobile browser's startpage without any cloud service:

1. Install [Termux](https://f-droid.org/packages/com.termux/) from F-Droid
2. Inside Termux:
   ```bash
   pkg install python
   cd ~/storage/shared/Download   # or wherever you unzipped Bubble
   python3 -m http.server 8080
   ```
3. Open Chrome → Settings → Homepage → `http://localhost:8080`
4. (Optional) Add `python3 -m http.server 8080 --directory /path/to/dist &` to your `~/.bashrc` so it starts automatically

**Best for:** Android tablets as dedicated dashboards, kiosk-style setups, or replacing your phone's default new-tab page.

### Option 4: Self-hosted on your network

Serve Bubble from a Raspberry Pi, NAS, or home server so every device on your network can use it:

```bash
# On your server
git clone https://github.com/Adam-Yung/chevron.git bubble
cd bubble
npm install && npm run build
python3 -m http.server 8080 --directory dist --bind 0.0.0.0
```

Then point any browser on your network to `http://<server-ip>:8080`.

**Best for:** Households or teams who want a shared startpage. Each browser still gets its own config via localStorage.

### Option 5: GitHub Pages (cloud-hosted)

[Open the start page](https://adam-yung.github.io/chevron/). The pond opens by default and the page remembers your chosen layout. Use [the Bubble link](https://adam-yung.github.io/chevron/?edition=bubble) to open the pond directly. Existing bookmarks under `/chevron/halo/` load a standalone copy built from the same commit.

---

## Deployment Comparison

| Method | Offline? | Auto-focus? | Multi-device? | Setup effort |
|---|---|---|---|---|
| Local file | Yes | No* | No | 1 minute |
| Local HTTP server | Yes | Yes | No | 2 minutes |
| Termux (Android) | Yes | No | No | 5 minutes |
| Self-hosted LAN | Yes | Yes | Yes | 10 minutes |
| GitHub Pages | After first load | Yes | Yes | 3 minutes |

*The browser can reserve focus for its address bar on a new tab. Bubble skips autofocus on touch screens so the on-screen keyboard stays closed.

---

## Configuration

### Settings panel
Click the gear icon (top-right) to configure:
- **General** — search engine, language, history on/off
- **Appearance** — start page, pinned sites and gestures. Sleeve Patch also offers theme presets and custom colors.
- **Query** — font sizes, suggestion limits, AI provider setup
- **Weather** — API key, location, units

### Macros editor
Open **Settings → Macros** to add, remove, or reorder your bookmarks. Four tabs:
- **Macros** — name, URL, triggers, colors, icon, hotkey
- **Commands** — URL templates with arguments (e.g. `so?{query}`)
- **Engines** — customize search engine names, colors, and URL patterns
- **Raw JSON** — power-user view for bulk edits

#### Adding custom icons

Icons live in `public/icons.js` as a dictionary of SVG strings. The icon picker searches by key name, so choose something memorable.

**Quick way — use the helper script:**

```bash
# Single site with a custom name
npm run icons -- freepacman.org --name pacman

# Multiple sites at once (names derived from domain)
npm run icons -- github.com reddit.com spotify.com
```

The script looks for a vector icon (Simple Icons, then the site's own favicon.svg, then Google's favicon service), writes it into `public/icons.js` and rebuilds (`--no-build` skips that). The icon then appears in the picker, searchable by its name.

**Manual way:** Open `public/icons.js` and add a line:
```javascript
  mysite: '<svg xmlns="http://www.w3.org/2000/svg" ...>...</svg>',
```

Import a compatible JSON file to restore your macros, commands and engines. Your page choice, scenes, ink, waveform and focus timer stay in this browser.

### AI setup

| Provider | Base URL | Model | API key |
|---|---|---|---|
| OpenAI | _(leave blank)_ | `gpt-4o-mini`, `gpt-3.5-turbo`, etc. | Required |
| Ollama (local) | `http://localhost:11434` | `llama3`, `mistral`, etc. | Not needed |
| LM Studio | `http://localhost:1234` | Your loaded model's name | Any non-empty text |
| Any OpenAI-compatible | Your endpoint URL | Your model name | Required (any text if the server ignores it) |

Pick the **OpenAI** provider for LM Studio and other OpenAI-compatible servers.

Bubble never probes localhost unless you explicitly configure a local provider with both a URL and model name.

---

## Keyboard Reference

| Key | Action |
|---|---|
| Just start typing | Search — the input always has focus |
| `Enter` | Open the highlighted result, or copy an instant answer |
| `Alt+Enter` / `Cmd+Enter` | Open in a new tab |
| `Ctrl` + `Enter` | Force the search engine (skip macros and addresses) |
| `↑` / `↓`, `Shift+Tab` | Move through suggestions |
| `Tab` | Highlight the first suggestion, or put the highlighted one in the field |
| `Shift+Delete` | Remove the highlighted history entry |
| `Esc` | Step back: close a panel, the AI answer, the menu filter, the menu, then clear the query |
| Tap `Shift` | Toggle the sites menu |
| `Space Space` | Ask AI |
| `?` | Show all keyboard shortcuts |

---

## Building from Source

Requires [Node.js](https://nodejs.org/) 22.12+.

```bash
npm install          # install dependencies
npm run build        # single-file build → dist/index.html
npm run dev          # dev server with hot reload
```

Two build profiles:

| Command | Output | Use case |
|---|---|---|
| `npm run build` | Single `index.html` (~2.3 MB, everything inlined) | Local file, release zip, Termux |
| `npm run build:hosted` | Multi-file with cache-friendly hashes | HTTP servers, GitHub Pages |

---

## License

MIT — use it however you want. See [LICENSE.md](./LICENSE.md).

---

## Contributing

- [docs/README.md](./docs/README.md) — feature pages, decisions, and a note for every source file
- [docs/guides/development.md](./docs/guides/development.md) — building, testing and where code lives

---

<p align="center">
  Originally created by <a href="https://github.com/kholmogorov27">Ivan Kholmogorov</a>, inspired by <a href="https://github.com/xvvvyz/tilde">Tilde</a>
</p>
