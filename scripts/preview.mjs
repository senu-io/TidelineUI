#!/usr/bin/env node
// Tideline UI interactive specimen previewer. Zero dependencies.
// Generates a single self-contained, offline, Oxfords-compliant HTML file with a live
// 26-palette switcher, Light/Dark toggle, inlined bundled fonts & SVGs, full token
// swatches, and interactive Tideline UI components.
//
//   node preview.mjs [PaletteName] [--brand "#HEX" [--support "#HEX"] [--pop "#HEX"]]
//                    [--mode light|dark|both] [--ground white|grey|near-black|black] [--lean]
//                    [--fonts tideline-system|tideline-app|...|slug1,slug2]
//                    [--icons phosphor|heroicons|tabler]
//                    [--product "<Name>"] [--out tideline-preview.html] [--stdout]

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build, css, findPalette, fromColours, GROUNDS, PALETTES } from './palette.mjs';
import { parse, toHex } from './lib/colour.mjs';
import { DEFAULT_PALETTE, SCALES } from './tokens.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const FONTS_DIR = join(ROOT, 'assets', 'fonts');
const ICONS_DIR = join(ROOT, 'assets', 'icons');

const USAGE = `usage:
  node preview.mjs [PaletteName] [--brand "#HEX" [--support "#HEX"] [--pop "#HEX"]]
                   [--mode light|dark|both] [--ground white|grey|near-black|black] [--lean]
                   [--fonts tideline-system|tideline-app|...|slug1,slug2]
                   [--icons phosphor|heroicons|tabler]
                   [--product "<Name>"] [--out tideline-preview.html] [--stdout]`;

class Bad extends Error {}

const ICON_MAP = {
  phosphor: {
    normalWeight: 'regular',
    activeWeight: 'fill',
    suffixActive: '-fill',
    slots: {
      home: 'house',
      chart: 'chart-bar',
      folder: 'folder',
      clock: 'clock',
      settings: 'gear',
      search: 'magnifying-glass',
      plus: 'plus',
      trash: 'trash',
      warning: 'warning',
      check: 'check',
    },
  },
  heroicons: {
    normalWeight: '24-outline',
    activeWeight: '24-solid',
    suffixActive: '',
    slots: {
      home: 'home',
      chart: 'chart-bar',
      folder: 'folder',
      clock: 'clock',
      settings: 'cog',
      search: 'magnifying-glass',
      plus: 'plus',
      trash: 'trash',
      warning: 'exclamation-triangle',
      check: 'check',
    },
  },
  tabler: {
    normalWeight: 'outline',
    activeWeight: 'filled',
    suffixActive: '',
    slots: {
      home: 'home',
      chart: 'chart-bar',
      folder: 'folder',
      clock: 'clock',
      settings: 'settings',
      search: 'search',
      plus: 'plus',
      trash: 'trash',
      warning: 'alert-triangle',
      check: 'check',
    },
  },
};

function readArgs(argv) {
  const o = { _: [], ground: [] };
  const VALUED = new Set(['--mode', '--ground', '--brand', '--support', '--pop', '--fonts', '--icons', '--product', '--out']);
  const BOOL = new Set(['--lean', '--stdout', '--help']);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { o._.push(a); continue; }
    const [k, inline] = a.includes('=') ? [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)] : [a, undefined];
    if (BOOL.has(k)) { o[k.slice(2)] = true; continue; }
    if (!VALUED.has(k)) throw new Bad(`unknown option ${k}`);
    const v = inline ?? argv[++i];
    if (v == null) throw new Bad(`${k} needs a value`);
    if (k === '--ground') o.ground.push(...v.split(',').map(s => s.trim()).filter(Boolean));
    else o[k.slice(2)] = v;
  }
  return o;
}

function colourArg(name, v) {
  if (v == null) return v;
  const p = parse(v);
  if (!p) throw new Bad(`${name}: cannot read "${v}" as a colour`);
  return toHex({ ...p, a: 1 });
}

function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function loadEmbeddedFonts(fontSpec) {
  const manifest = JSON.parse(readFileSync(join(FONTS_DIR, 'manifest.json'), 'utf8'));
  const bundle = manifest.bundles.find(b => b.id === fontSpec);
  let slugs;
  let uiSansName = null;
  let displayName = null;
  let monoName = null;
  let label = fontSpec;

  if (bundle) {
    slugs = [...bundle.families];
    label = `${bundle.name} (${bundle.id})`;
    if (bundle.uiSans && bundle.uiSans !== 'system') {
      uiSansName = manifest.families.find(f => f.slug === bundle.uiSans)?.name ?? null;
    }
    if (bundle.display) {
      displayName = manifest.families.find(f => f.slug === bundle.display)?.name ?? null;
    }
    if (bundle.mono) {
      monoName = manifest.families.find(f => f.slug === bundle.mono)?.name ?? null;
    }
  } else {
    slugs = fontSpec.split(',').map(s => s.trim()).filter(Boolean);
    for (const s of slugs) {
      const fam = manifest.families.find(f => f.slug === s);
      if (!fam) throw new Bad(`unknown font bundle or family "${s}"`);
      if (fam.role === 'ui-sans' && !uiSansName) uiSansName = fam.name;
      if (fam.role === 'display-editorial' && !displayName) displayName = fam.name;
      if (fam.role === 'mono-figures' && !monoName) monoName = fam.name;
    }
    label = slugs.join(', ');
  }

  const faceCss = [];
  for (const slug of slugs) {
    const fam = manifest.families.find(f => f.slug === slug);
    const woffDir = join(FONTS_DIR, fam.role, fam.slug, 'woff2');
    // Inline only latin (non latin-ext) woff2 files so the specimen stays compact and offline-ready.
    const latinFiles = fam.woff2Files.filter(f => /-latin-(?!ext-)/.test(f));
    const chosen = latinFiles.length ? latinFiles : fam.woff2Files.slice(0, 2);
    for (const file of chosen) {
      const fp = join(woffDir, file);
      if (!existsSync(fp)) continue;
      const b64 = readFileSync(fp).toString('base64');
      const isItalic = file.includes('-italic');
      let weight = fam.weights;
      if (!fam.variable) {
        const m = file.match(/-(\d{3})-(?:normal|italic)\.woff2$/);
        weight = m ? m[1] : '400';
      }
      faceCss.push(`@font-face {
  font-family: '${fam.name}';
  font-style: ${isItalic ? 'italic' : 'normal'};
  font-weight: ${weight};
  font-display: swap;
  src: url('data:font/woff2;base64,${b64}') format('woff2');
}`);
    }
  }

  const sysSans = '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
  const sysMono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
  const sansStack = uiSansName ? `'${uiSansName}', ${sysSans}` : sysSans;
  const displayStack = displayName ? `'${displayName}', ${sansStack}` : sansStack;
  const monoStack = monoName ? `'${monoName}', ${sysMono}` : sysMono;

  return { label, faceCss: faceCss.join('\n'), sansStack, displayStack, monoStack };
}

function inlineSvg(filePath) {
  let raw = readFileSync(filePath, 'utf8').trim();
  raw = raw.replace(/<\?xml[^>]*\?>/gi, '').replace(/<!--[\s\S]*?-->/g, '').trim();
  raw = raw.replace(/<svg\b([^>]*)>/i, (_, attrs) => {
    const cleaned = attrs
      .replace(/\s(?:width|height|aria-hidden|class)=["'][^"']*["']/gi, '')
      .trim();
    return `<svg ${cleaned} width="16" height="16" aria-hidden="true">`;
  });
  return raw;
}

function loadEmbeddedIcons(packId) {
  const cfg = ICON_MAP[packId];
  if (!cfg) throw new Bad(`unknown icon pack "${packId}"; choose phosphor, heroicons, or tabler`);
  const manifest = JSON.parse(readFileSync(join(ICONS_DIR, 'manifest.json'), 'utf8'));
  const packMeta = manifest.packs.find(p => p.id === packId);

  const svgs = {};
  for (const [slot, baseName] of Object.entries(cfg.slots)) {
    const normalPath = join(ICONS_DIR, packId, cfg.normalWeight, `${baseName}.svg`);
    svgs[slot] = inlineSvg(normalPath);
  }
  const activeName = `${cfg.slots.home}${cfg.suffixActive}.svg`;
  const activePath = join(ICONS_DIR, packId, cfg.activeWeight, activeName);
  svgs.homeActive = existsSync(activePath) ? inlineSvg(activePath) : svgs.home;

  return {
    id: packId,
    label: `${packMeta.name} (${packId}, ${cfg.normalWeight}/${cfg.activeWeight})`,
    svgs,
  };
}

function buildAllPalettes(initialPal, { grounds, lean }) {
  const list = [];
  const seen = new Set();
  const ordered = [initialPal, ...PALETTES];
  for (const p of ordered) {
    if (seen.has(p.name)) continue;
    seen.add(p.name);
    const light = build(p, { mode: 'light', ground: grounds.light, lean });
    const dark = build(p, { mode: 'dark', ground: grounds.dark, lean });
    list.push({
      name: p.name,
      character: p.character || '',
      source: light.source,
      light: light.tokens,
      dark: dark.tokens,
      fitLight: light.fit,
      fitDark: dark.fit,
    });
  }
  return list;
}

export function generatePreviewHtml(opts) {
  const { initialPal, mode, grounds, lean, fontSpec, iconPack, product } = opts;
  const fonts = loadEmbeddedFonts(fontSpec);
  const icons = loadEmbeddedIcons(iconPack);
  const allPalettes = buildAllPalettes(initialPal, { grounds, lean });

  const initialLight = build(initialPal, { mode: 'light', ground: grounds.light, lean });
  const initialDark = build(initialPal, { mode: 'dark', ground: grounds.dark, lean });
  const tokenCss = css([initialLight, initialDark], `node scripts/tideline.mjs tokens ${/[\s#]/.test(initialPal.name) ? `"${initialPal.name}"` : initialPal.name} --mode both --scales`);
  const defaultScheme = mode === 'dark' ? 'dark' : 'light';

  const scalesBlock = `:root {
  --space-1: ${SCALES.spacing['space-1']};
  --space-2: ${SCALES.spacing['space-2']};
  --space-3: ${SCALES.spacing['space-3']};
  --space-4: ${SCALES.spacing['space-4']};
  --space-6: ${SCALES.spacing['space-6']};
  --space-8: ${SCALES.spacing['space-8']};
  --space-10: ${SCALES.spacing['space-10']};
  --radius-control: ${SCALES.radii['radius-control']};
  --radius-panel: ${SCALES.radii['radius-panel']};
  --radius-pill: ${SCALES.radii['radius-pill']};
  --duration-press: ${SCALES.motion['duration-press']};
  --duration-ui: ${SCALES.motion['duration-ui']};
  --ease-out: ${SCALES.motion['ease-out']};
  --font-sans: ${fonts.sansStack};
  --font-display: ${fonts.displayStack};
  --font-mono: ${fonts.monoStack};
}`;

  const paletteOptions = allPalettes.map((p, idx) =>
    `<option value="${escHtml(p.name)}"${idx === 0 ? ' selected' : ''}>${escHtml(p.name)} (${escHtml(p.character)})</option>`
  ).join('\n          ');

  const safeJson = JSON.stringify(allPalettes).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="en" data-theme="${defaultScheme}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escHtml(product)} - Tideline UI Specimen</title>
  <style>
${fonts.faceCss}

${tokenCss}

${scalesBlock}

*, *::before, *::after { box-sizing: border-box; }

body {
  margin: 0;
  background: var(--page);
  color: var(--text);
  font-family: var(--font-sans);
  font-size: 14px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

.mono {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.num {
  text-align: right;
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

:focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: 2px;
}

.skip-link {
  position: absolute;
  left: -9999px;
  top: 0;
  background: var(--action);
  color: var(--on-action);
  padding: 8px 14px;
  border-radius: var(--radius-control);
  text-decoration: none;
}

.skip-link:focus {
  left: 12px;
  top: 12px;
  z-index: 100;
}

/* Preview toolbar */
.preview-bar {
  position: sticky;
  top: 0;
  z-index: 20;
  background: var(--surface);
  border-bottom: 1px solid var(--line);
  padding: 12px 24px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}

.preview-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.preview-label {
  font-size: 12px;
  color: var(--text-2);
  font-weight: 500;
}

select, input[type="text"], input[type="search"], input[type="number"] {
  font-family: var(--font-sans);
  font-size: 14px;
  color: var(--text);
  background: var(--page);
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-control);
  padding: 6px 10px;
  min-height: 34px;
}

.cli-box {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
}

.cli-code {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-2);
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: var(--radius-control);
  padding: 6px 10px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 420px;
}

/* Buttons */
button {
  font-family: var(--font-sans);
  font-size: 13.5px;
  font-weight: 500;
  border-radius: var(--radius-control);
  padding: 7px 14px;
  min-height: 34px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  border: 1px solid transparent;
  transition: background-color var(--duration-ui) var(--ease-out), border-color var(--duration-ui) var(--ease-out);
}

.btn-primary {
  background: var(--action);
  color: var(--on-action);
}
.btn-primary:hover { background: var(--action-hover); }
.btn-primary:active { background: var(--action-pressed); }

.btn-secondary {
  background: var(--control);
  color: var(--text);
  border-color: var(--line-strong);
}
.btn-secondary:hover { background: var(--control-hover); }
.btn-secondary:active { background: var(--control-pressed); }

.btn-danger {
  background: var(--danger);
  color: var(--on-danger);
}
.btn-danger:hover { background: var(--danger-hover); }
.btn-danger:active { background: var(--danger-pressed); }

button:disabled {
  background: var(--action-disabled);
  color: var(--on-action-disabled);
  border-color: var(--line);
  cursor: not-allowed;
}

/* App shell */
.shell {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  min-height: calc(100vh - 60px);
}

.sidebar {
  background: var(--surface);
  border-right: 1px solid var(--line);
  padding: 20px 12px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.brand-lockup {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 8px;
}

.brand-dot {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: var(--lead);
  color: var(--on-lead);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
}

.brand-name {
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 600;
  color: var(--text);
}

.nav-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.nav-item a {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: var(--radius-control);
  color: var(--text-2);
  text-decoration: none;
  font-size: 13.5px;
  font-weight: 500;
}

.nav-item a:hover {
  background: var(--surface-2);
  color: var(--text);
}

.nav-item a[aria-current="page"] {
  background: var(--selected);
  color: var(--text);
  font-weight: 600;
}

.sidebar-foot {
  margin-top: auto;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}

.meta-note {
  padding: 0 10px;
  font-size: 12px;
  color: var(--text-3);
}

/* Main workspace */
.main {
  padding: 28px 32px 64px;
  max-width: 1120px;
}

.page-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  margin-bottom: 24px;
}

h1 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.page-sub {
  margin: 4px 0 0;
  font-size: 13.5px;
  color: var(--text-2);
}

h2 {
  margin: 32px 0 10px;
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
}

/* Ruled KPI strip */
.kpi-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  margin-bottom: 24px;
}

.kpi-cell {
  padding: 16px 18px;
}

.kpi-cell + .kpi-cell {
  border-left: 1px solid var(--line);
}

.kpi-label {
  font-size: 12px;
  color: var(--text-2);
}

.kpi-value {
  margin: 6px 0 4px;
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.15;
  color: var(--text);
}

.kpi-delta {
  font-size: 12px;
  color: var(--text-3);
}

/* Flooded lead chart panel */
.lead-panel {
  background: var(--lead);
  color: var(--on-lead);
  border-radius: var(--radius-panel);
  padding: 20px 24px;
  margin-bottom: 28px;
}

.lead-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 16px;
}

.lead-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--on-lead);
}

.lead-sub {
  margin: 2px 0 0;
  font-size: 13px;
  color: var(--on-lead-2);
}

.chart-readout {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 13px;
  background: var(--pop);
  color: var(--on-pop);
  padding: 4px 10px;
  border-radius: var(--radius-control);
  font-weight: 600;
}

.bars {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 12px;
  align-items: end;
  height: 148px;
  padding-top: 12px;
  border-top: 1px solid var(--lead-line);
  border-bottom: 1px solid var(--lead-line);
}

.bar-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  height: 100%;
  background: transparent;
  border: 0;
  padding: 0;
  color: var(--on-lead);
}

.bar-fill {
  width: 100%;
  max-width: 56px;
  border-radius: 3px 3px 0 0;
  background: var(--on-lead);
}

.bar-fill.alt {
  background: var(--support);
}

.bar-label {
  font-size: 12px;
  color: var(--on-lead-2);
}

/* Table section */
.toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.search-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
}

th {
  text-align: left;
  font-size: 12px;
  font-weight: 500;
  color: var(--text-2);
  padding: 8px 10px;
  border-bottom: 1px solid var(--line-strong);
}

td {
  padding: 10px;
  border-bottom: 1px solid var(--line);
  vertical-align: middle;
}

tbody tr:hover {
  background: var(--surface);
}

.status-quiet {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--text-2);
  border: 1px solid var(--line);
  border-radius: var(--radius-control);
  padding: 2px 8px;
}

.status-warn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 500;
  color: var(--warning-ink);
  background: var(--warning-tint);
  border-radius: var(--radius-control);
  padding: 2px 8px;
}

.status-danger {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 500;
  color: var(--danger-ink);
  background: var(--danger-tint);
  border-radius: var(--radius-control);
  padding: 2px 8px;
}

.empty-box {
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: var(--radius-panel);
  background: var(--surface);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.empty-box[hidden] { display: none; }

/* Two-column controls and form demo */
.split-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 28px;
  margin-top: 8px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 14px;
}

.field label {
  font-size: 13px;
  font-weight: 500;
  color: var(--text);
}

.field-error {
  font-size: 12px;
  color: var(--danger-ink);
  min-height: 16px;
}

.btn-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.disabled-reason {
  font-size: 12px;
  color: var(--text-3);
}

/* Swatch grid */
.swatch-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 10px;
}

.swatch {
  border: 1px solid var(--line);
  border-radius: var(--radius-control);
  overflow: hidden;
  background: var(--page);
}

.swatch-chip {
  height: 44px;
  display: flex;
  align-items: flex-end;
  padding: 6px 8px;
  font-family: var(--font-mono);
  font-size: 11px;
}

.swatch-meta {
  padding: 6px 8px;
  font-size: 12px;
  display: flex;
  justify-content: space-between;
  gap: 6px;
}

.swatch-hex {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-3);
}

/* Skeleton preview */
.skeleton-row {
  display: grid;
  grid-template-columns: 110px 1fr 72px 88px;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--line);
}

.skel {
  height: 14px;
  border-radius: 4px;
  background: var(--surface-2);
}

/* Native modal dialog */
dialog {
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-panel);
  background: var(--page);
  color: var(--text);
  box-shadow: var(--shadow-2);
  max-width: 440px;
  width: calc(100% - 32px);
  padding: 24px;
}

dialog::backdrop {
  background: var(--overlay);
}

dialog h3 {
  margin: 0 0 8px;
  font-size: 16px;
}

dialog p {
  margin: 0 0 20px;
  color: var(--text-2);
  font-size: 13.5px;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

@media (max-width: 820px) {
  .shell { grid-template-columns: 1fr; }
  .sidebar { border-right: 0; border-bottom: 1px solid var(--line); }
  .kpi-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .kpi-cell + .kpi-cell { border-left: 0; border-top: 1px solid var(--line); }
  .split-grid { grid-template-columns: 1fr; }
  .main { padding: 20px 16px 48px; }
  button, select, input { min-height: 44px; font-size: 16px; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition-duration: 0.01ms !important; }
}
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to content</a>

  <header class="preview-bar" aria-label="Specimen controls">
    <div class="preview-group">
      <label class="preview-label" for="palette-select">Palette</label>
      <select id="palette-select">
          ${paletteOptions}
      </select>
    </div>
    <div class="preview-group">
      <button type="button" class="btn-secondary" id="theme-toggle">Switch to dark mode</button>
    </div>
    <div class="preview-group">
      <span class="preview-label">Fonts: <strong>${escHtml(fonts.label)}</strong></span>
      <span class="preview-label">Icons: <strong>${escHtml(icons.label)}</strong></span>
    </div>
    <div class="cli-box">
      <code class="cli-code" id="cli-cmd"></code>
      <button type="button" class="btn-secondary" id="copy-cli">Copy command</button>
    </div>
  </header>

  <div class="shell">
    <aside class="sidebar" aria-label="Primary navigation">
      <div class="brand-lockup">
        <span class="brand-dot">T</span>
        <span class="brand-name">${escHtml(product)}</span>
      </div>
      <nav>
        <ul class="nav-list">
          <li class="nav-item"><a href="#overview" aria-current="page">${icons.svgs.homeActive}<span>Overview</span></a></li>
          <li class="nav-item"><a href="#inventory">${icons.svgs.folder}<span>Inventory</span></a></li>
          <li class="nav-item"><a href="#controls">${icons.svgs.chart}<span>Controls and forms</span></a></li>
          <li class="nav-item"><a href="#tokens">${icons.svgs.clock}<span>Token sheet</span></a></li>
        </ul>
      </nav>
      <div class="sidebar-foot">
        <ul class="nav-list">
          <li class="nav-item"><a href="#tokens">${icons.svgs.settings}<span>Settings</span></a></li>
        </ul>
        <p class="meta-note" id="palette-character">${escHtml(initialPal.character || 'Tideline default')}</p>
      </div>
    </aside>

    <main class="main" id="main-content">
      <section id="overview">
        <div class="page-head">
          <div>
            <h1>Operations overview</h1>
            <p class="page-sub">Live specimen verifying contrast, hierarchy, tabular alignment, and states across palettes.</p>
          </div>
          <div class="btn-row">
            <button type="button" class="btn-secondary" id="open-confirm">${icons.svgs.trash}<span>Revoke key</span></button>
            <button type="button" class="btn-primary" id="add-record-btn">${icons.svgs.plus}<span>Record shipment</span></button>
          </div>
        </div>

        <div class="kpi-strip" aria-label="Key metrics">
          <div class="kpi-cell">
            <div class="kpi-label">Stock valuation</div>
            <div class="kpi-value">418,920 EUR</div>
            <div class="kpi-delta">+12,480 EUR vs last 30 days</div>
          </div>
          <div class="kpi-cell">
            <div class="kpi-label">Active SKUs</div>
            <div class="kpi-value">1,437</div>
            <div class="kpi-delta">19 added this month</div>
          </div>
          <div class="kpi-cell">
            <div class="kpi-label">Below reorder point</div>
            <div class="kpi-value">14</div>
            <div class="kpi-delta">3 out of stock in Bay B</div>
          </div>
          <div class="kpi-cell">
            <div class="kpi-label">7-day movements</div>
            <div class="kpi-value">286</div>
            <div class="kpi-delta">94 receipts, 192 dispatches</div>
          </div>
        </div>

        <div class="lead-panel">
          <div class="lead-head">
            <div>
              <h2 class="lead-title">Valuation by category</h2>
              <p class="lead-sub">Select or focus any bar to inspect exact figures</p>
            </div>
            <div class="chart-readout" id="chart-readout">Fasteners: 114,200 EUR</div>
          </div>
          <div class="bars" role="group" aria-label="Category valuation bars">
            <button type="button" class="bar-col" data-label="Fasteners: 114,200 EUR"><span class="bar-fill" style="height: 88%"></span><span class="bar-label">Fasteners</span></button>
            <button type="button" class="bar-col" data-label="Bearings: 96,450 EUR"><span class="bar-fill" style="height: 74%"></span><span class="bar-label">Bearings</span></button>
            <button type="button" class="bar-col" data-label="Seals: 71,830 EUR"><span class="bar-fill alt" style="height: 55%"></span><span class="bar-label">Seals</span></button>
            <button type="button" class="bar-col" data-label="Valves: 58,110 EUR"><span class="bar-fill" style="height: 45%"></span><span class="bar-label">Valves</span></button>
            <button type="button" class="bar-col" data-label="Sensors: 44,920 EUR"><span class="bar-fill alt" style="height: 35%"></span><span class="bar-label">Sensors</span></button>
            <button type="button" class="bar-col" data-label="Cables: 33,410 EUR"><span class="bar-fill" style="height: 26%"></span><span class="bar-label">Cables</span></button>
          </div>
        </div>
      </section>

      <section id="inventory">
        <h2>Catalog stock</h2>
        <div class="toolbar">
          <div class="search-wrap">
            <label class="preview-label" for="table-search">Filter catalog</label>
            <input id="table-search" type="search" placeholder="Search SKU or product name">
          </div>
          <span class="preview-label mono" id="row-count">4 items</span>
        </div>

        <table id="catalog-table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Product</th>
              <th>Status</th>
              <th class="num">On hand</th>
              <th class="num">Unit cost</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody id="catalog-body">
            <tr data-search="hv-204-brg stainless radial bearing 6204">
              <td class="mono">HV-204-BRG</td>
              <td>Stainless radial bearing 6204</td>
              <td><span class="status-quiet">${icons.svgs.check}<span>Healthy</span></span></td>
              <td class="num">342</td>
              <td class="num">14.80 EUR</td>
              <td><button type="button" class="btn-secondary">Adjust stock</button></td>
            </tr>
            <tr data-search="sl-088-vit viton shaft seal 42mm">
              <td class="mono">SL-088-VIT</td>
              <td>Viton shaft seal 42mm</td>
              <td><span class="status-warn">${icons.svgs.warning}<span>Low stock</span></span></td>
              <td class="num">18</td>
              <td class="num">9.45 EUR</td>
              <td><button type="button" class="btn-secondary">Adjust stock</button></td>
            </tr>
            <tr data-search="vl-512-brs brass check valve 3/4 inch">
              <td class="mono">VL-512-BRS</td>
              <td>Brass check valve 3/4 inch</td>
              <td><span class="status-danger">${icons.svgs.warning}<span>Out of stock</span></span></td>
              <td class="num">0</td>
              <td class="num">31.20 EUR</td>
              <td><button type="button" class="btn-secondary">Adjust stock</button></td>
            </tr>
            <tr data-search="sn-309-pt1 industrial pt100 temperature probe">
              <td class="mono">SN-309-PT1</td>
              <td>Industrial PT100 temperature probe with shielded 2m lead</td>
              <td><span class="status-quiet">${icons.svgs.check}<span>Healthy</span></span></td>
              <td class="num">87</td>
              <td class="num">46.50 EUR</td>
              <td><button type="button" class="btn-secondary">Adjust stock</button></td>
            </tr>
          </tbody>
        </table>

        <div class="empty-box" id="no-results" hidden>
          <span id="no-results-text">No items matching query</span>
          <button type="button" class="btn-secondary" id="clear-search">Clear search</button>
        </div>
      </section>

      <section id="controls">
        <h2>Controls, forms, and states</h2>
        <div class="split-grid">
          <div>
            <div class="btn-row">
              <button type="button" class="btn-primary">Save changes</button>
              <button type="button" class="btn-secondary">Export CSV</button>
              <button type="button" class="btn-danger" id="open-confirm-2">Delete item</button>
            </div>
            <div class="btn-row">
              <button type="button" class="btn-primary" disabled>Approve batch</button>
              <span class="disabled-reason">Operator role cannot approve batches</span>
            </div>
            <div class="empty-box" style="margin-top: 16px;">
              <span>No archived batches yet. Completed quarterly audits appear here.</span>
              <button type="button" class="btn-secondary">Start audit</button>
            </div>
            <div style="margin-top: 16px;" aria-label="Loading skeleton preview">
              <div class="skeleton-row"><div class="skel"></div><div class="skel"></div><div class="skel"></div><div class="skel"></div></div>
              <div class="skeleton-row"><div class="skel"></div><div class="skel"></div><div class="skel"></div><div class="skel"></div></div>
            </div>
          </div>

          <form id="sample-form" novalidate>
            <div class="field">
              <label for="sku-input">SKU code</label>
              <input id="sku-input" type="text" placeholder="e.g. HV-204-BRG" value="HV-204-BRG">
              <span class="field-error" id="sku-error"></span>
            </div>
            <div class="field">
              <label for="qty-input">Adjustment quantity</label>
              <input id="qty-input" type="number" placeholder="e.g. 25" value="0">
              <span class="field-error" id="qty-error"></span>
            </div>
            <div class="btn-row">
              <button type="submit" class="btn-primary">Record adjustment</button>
              <span class="preview-label" id="form-status"></span>
            </div>
          </form>
        </div>
      </section>

      <section id="tokens">
        <h2>Generated colour tokens</h2>
        <div class="swatch-grid" id="swatch-grid"></div>
      </section>
    </main>
  </div>

  <dialog id="confirm-dialog" aria-labelledby="confirm-title">
    <h3 id="confirm-title">Revoke API key "Warehouse Scanner 01"</h3>
    <p>Devices using this key will lose access immediately. This action cannot be undone.</p>
    <div class="dialog-actions">
      <button type="button" class="btn-secondary" id="cancel-confirm">Cancel</button>
      <button type="button" class="btn-danger" id="do-confirm">Revoke key</button>
    </div>
  </dialog>

  <script>
    const PALETTES = ${safeJson};
    const FONT_SPEC = ${JSON.stringify(fontSpec)};
    const ICON_PACK = ${JSON.stringify(iconPack)};

    let currentPalette = PALETTES[0].name;
    let currentTheme = document.documentElement.getAttribute('data-theme') || 'light';

    const selectEl = document.getElementById('palette-select');
    const toggleBtn = document.getElementById('theme-toggle');
    const cliCode = document.getElementById('cli-cmd');
    const copyBtn = document.getElementById('copy-cli');
    const charNote = document.getElementById('palette-character');
    const swatchGrid = document.getElementById('swatch-grid');

    const SWATCH_KEYS = [
      ['page', 'text'], ['surface', 'text'], ['surface-2', 'text'], ['selected', 'text'],
      ['lead', 'on-lead'], ['support', 'on-support'], ['pop', 'on-pop'],
      ['action', 'on-action'], ['danger', 'on-danger'], ['warning', 'on-warning'],
      ['success', 'on-success'], ['info', 'on-info'],
      ['series-1', 'page'], ['series-2', 'page'], ['series-3', 'page'], ['series-4', 'page']
    ];

    function quoteName(n) { return /[\\s#]/.test(n) ? '"' + n + '"' : n; }

    function applyState() {
      const pal = PALETTES.find(p => p.name === currentPalette) || PALETTES[0];
      const tokens = pal[currentTheme];
      const root = document.documentElement;
      root.setAttribute('data-theme', currentTheme);
      root.style.colorScheme = currentTheme;
      for (const [k, v] of Object.entries(tokens)) {
        root.style.setProperty('--' + k, v);
      }
      toggleBtn.textContent = currentTheme === 'light' ? 'Switch to dark mode' : 'Switch to light mode';
      charNote.textContent = pal.character + ' (fit: ' + (currentTheme === 'light' ? pal.fitLight : pal.fitDark) + ')';
      cliCode.textContent = 'node resources/Tideline_UI/scripts/tideline.mjs tokens ' + quoteName(pal.name) + ' --mode both --scales';

      swatchGrid.innerHTML = '';
      for (const [bgKey, fgKey] of SWATCH_KEYS) {
        const bg = tokens[bgKey];
        if (!bg) continue;
        const card = document.createElement('div');
        card.className = 'swatch';
        card.innerHTML =
          '<div class="swatch-chip" style="background: var(--' + bgKey + '); color: var(--' + fgKey + ');">' + bg + '</div>' +
          '<div class="swatch-meta"><span>--' + bgKey + '</span><span class="swatch-hex">' + bg + '</span></div>';
        swatchGrid.appendChild(card);
      }
    }

    selectEl.addEventListener('change', () => { currentPalette = selectEl.value; applyState(); });
    toggleBtn.addEventListener('click', () => { currentTheme = currentTheme === 'light' ? 'dark' : 'light'; applyState(); });

    copyBtn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(cliCode.textContent); } catch {}
      copyBtn.textContent = 'Copied';
      setTimeout(() => { copyBtn.textContent = 'Copy command'; }, 1200);
    });

    // Interactive chart focus/hover
    const readout = document.getElementById('chart-readout');
    for (const bar of document.querySelectorAll('.bar-col')) {
      const update = () => { readout.textContent = bar.getAttribute('data-label'); };
      bar.addEventListener('mouseenter', update);
      bar.addEventListener('focus', update);
      bar.addEventListener('click', update);
    }

    // Live table search with no-results state
    const searchInput = document.getElementById('table-search');
    const rows = [...document.querySelectorAll('#catalog-body tr')];
    const tableEl = document.getElementById('catalog-table');
    const noResults = document.getElementById('no-results');
    const noResultsText = document.getElementById('no-results-text');
    const rowCount = document.getElementById('row-count');
    function filterTable() {
      const q = searchInput.value.trim().toLowerCase();
      let shown = 0;
      for (const r of rows) {
        const hit = !q || r.getAttribute('data-search').includes(q);
        r.hidden = !hit;
        if (hit) shown++;
      }
      tableEl.hidden = shown === 0;
      noResults.hidden = shown > 0;
      noResultsText.textContent = 'No items matching "' + searchInput.value.trim() + '"';
      rowCount.textContent = shown + (shown === 1 ? ' item' : ' items');
    }
    searchInput.addEventListener('input', filterTable);
    document.getElementById('clear-search').addEventListener('click', () => { searchInput.value = ''; filterTable(); searchInput.focus(); });

    // Blur and submit form validation preserving user input
    const skuInput = document.getElementById('sku-input');
    const qtyInput = document.getElementById('qty-input');
    const skuErr = document.getElementById('sku-error');
    const qtyErr = document.getElementById('qty-error');
    const formStatus = document.getElementById('form-status');
    function validateQty() {
      const n = Number(qtyInput.value);
      if (!Number.isFinite(n) || n < 1) { qtyErr.textContent = 'Enter a quantity of at least 1'; return false; }
      qtyErr.textContent = '';
      return true;
    }
    function validateSku() {
      if (!skuInput.value.trim()) { skuErr.textContent = 'Enter a SKU code such as HV-204-BRG'; return false; }
      skuErr.textContent = '';
      return true;
    }
    skuInput.addEventListener('blur', validateSku);
    qtyInput.addEventListener('blur', validateQty);
    document.getElementById('sample-form').addEventListener('submit', e => {
      e.preventDefault();
      const ok = validateSku() & validateQty();
      formStatus.textContent = ok ? 'Adjustment recorded for ' + skuInput.value.trim() : '';
    });

    // Native modal confirmation
    const dialog = document.getElementById('confirm-dialog');
    for (const id of ['open-confirm', 'open-confirm-2']) {
      document.getElementById(id).addEventListener('click', () => dialog.showModal());
    }
    document.getElementById('cancel-confirm').addEventListener('click', () => dialog.close());
    document.getElementById('do-confirm').addEventListener('click', () => { dialog.close(); formStatus.textContent = 'Key revoked'; });

    applyState();
  </script>
</body>
</html>
`;
}

export function run(argv) {
  const o = readArgs(argv);
  if (o.help) return { out: USAGE + '\n' };

  const mode = o.mode ?? 'both';
  if (!['light', 'dark', 'both'].includes(mode)) throw new Bad(`--mode must be light, dark, or both (got "${mode}")`);
  const grounds = {};
  for (const g of o.ground) {
    const m = Object.keys(GROUNDS).find(k => GROUNDS[k][g]);
    if (!m) throw new Bad(`unknown ground "${g}"`);
    grounds[m] = g;
  }

  let initialPal;
  if (o.brand) {
    if (o._.length) throw new Bad('provide a palette name or --brand, not both');
    initialPal = fromColours({
      lead: colourArg('--brand', o.brand),
      support: colourArg('--support', o.support),
      pop: colourArg('--pop', o.pop),
      label: 'Brand',
    });
  } else {
    if (o.support || o.pop) throw new Bad('--support and --pop require --brand');
    const wanted = o._.length ? o._.join(' ') : DEFAULT_PALETTE;
    initialPal = findPalette(wanted);
    if (!initialPal) throw new Bad(`no palette called "${wanted}"; run "tokens list" to see options`);
  }

  const fontSpec = o.fonts ?? 'tideline-system';
  const iconPack = o.icons ?? 'phosphor';
  const product = o.product ?? 'Tideline Preview';

  const html = generatePreviewHtml({
    initialPal,
    mode,
    grounds,
    lean: !!o.lean,
    fontSpec,
    iconPack,
    product,
  });

  if (o.stdout) return { out: html, html };
  const dest = resolve(o.out ?? 'tideline-preview.html');
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, html, 'utf8');
  return {
    out: `wrote ${dest} (palette: ${initialPal.name}, fonts: ${fontSpec}, icons: ${iconPack}, ${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)\n`,
    written: dest,
    html,
  };
}

function main() {
  try {
    process.stdout.write(run(process.argv.slice(2)).out);
  } catch (e) {
    if (e instanceof Bad) { console.error(`tideline preview: ${e.message}`); process.exit(2); }
    throw e;
  }
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) main();
