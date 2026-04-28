# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun install              # install dependencies (Bun >= 1.0 required)
bun test                 # run all unit tests (bun:test)
bun run lint             # ESLint on src/
bun run format           # Prettier format src/
bun run dev              # watch mode — re-generates PPT on YAML change
bun run.js content/demo-1.yaml                 # generate PPT to content/
bun run.js content/demo-1.yaml -o out.pptx     # specify output path
bun run.js content/demo-1.yaml --open          # generate + open
bun run.js content/demo-1.yaml --validate-only # yaml validation only
bun run.js content/demo-1.yaml --verbose       # debug logging
bun run.js content/demo-1.yaml --theme ./themes/my-brand.yaml -o out.pptx  # use external theme file
bun run.js --list-types                      # list registered slide types
bun run.js --list-themes                     # list builtin + src/themes themes
```

After modifying `src/`, always run `bun test && bun run lint` to confirm nothing broke.

## Architecture

```
YAML file  →  cli.js  →  engine.js  →  .pptx file
                   ↓
              validate.js     registry.js (renderer map)
              logger.js       renderers/*.js (11 built-in)
              theme/index.js  src/plugins/*.js (auto-loaded)
```

**`src/engine.js`** is the core orchestrator: load YAML → load plugins → validate → resolve theme → init PptxGenJS → iterate slides calling each renderer → write file.

**`src/renderers/registry.js`** holds a `Map<type, renderFn>`. Built-in renderers are registered statically; `loadPlugins()` scans `src/plugins/` and `import()`s every `.js` file, calling `_registry.set(plugin.type, plugin.render)`. Each renderer file exports `{ type, render }`.

**`src/theme/index.js`** resolution priority: CLI `--theme <path>` → external `src/themes/<preset>.yaml` → built-in `PALETTES[preset]` → fallback to `midnight-executive`; hand-written `theme.colors` in YAML are merged on top of the resolved theme.

## Key Conventions

- **ESM only** — `"type": "module"` in package.json, use `import`/`export` everywhere, no `require()`.
- **PptxGenJS colors** — never use `#` prefix: `"FF0000"` not `"#FF0000"`. All palette values and theme files already follow this rule.
- **Never reuse option objects** passed to PptxGenJS — create a fresh object literal each time.
- **Use `bullet: true`** in PptxGenJS for bullet lists, never prepend unicode `•`.
- **Output path priority**: CLI `-o` > YAML `meta.output` > `content/<name>_YYYYMMDDHHmmss.pptx`.
- **`disabled: true`** on a slide skips it without deleting from YAML (useful for debugging).
- **Validation** is non-blocking by default (errors become warnings); `--strict` makes errors fatal.
- **Font config** lives at `theme.font: { title, body }` and sets the PPTX document theme head/body fonts. Individual renderers reference `font.title` and `font.body` for text elements.
- **Layout overrides** — each slide can have a `layout` key with per-renderer coordinates/fontSize that gets spread into PptxGenJS options.
- **Theme listing boundary** — `--list-themes` includes builtin themes and `src/themes/` files only; ad-hoc files passed via `--theme` are loaded by path and not listed.

## Renderer Function Signature

Every built-in renderer and plugin must follow:

```js
function render(pres, s, C, font)
```

- `pres` — PptxGenJS instance (call `pres.addSlide()` to create a slide)
- `s` — the slide definition object from YAML (all user fields: `type`, `title`, `items`, etc.)
- `C` — resolved theme colors object with keys: `primary`, `secondary`, `accent`, `white`, `dark`, `gray`, `light`, `muted`
- `font` — `{ title, body }` from `theme.font` in YAML

Use `addSlideMeta(sl, pres, s, C, font)` from `src/renderers/helpers.js` to render the standard header (title, subtitle, decorative line, optional slide number). It respects `s.hideMeta === true` and `s.layout.meta` / `s.layout.header` overrides.

## Plugin System

Drop a `.js` file into `src/plugins/` — it's auto-loaded at engine startup. The file must export `type` (string) and `render` (function matching the renderer signature). No core code changes needed. See `src/plugins/README.md` for the full guide, `src/plugins/quote.js` for a minimal example.
