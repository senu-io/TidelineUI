#!/usr/bin/env node
// Tideline UI framework-agnostic token engine (powered by Oxfords OKLCH colour math).
// Defaults to the Tideline palette (#326E6E / #CE7D36 / #C5CFCB) while supporting all 26
// palettes and custom --brand / --lead colours across CSS, JSON, Tailwind v4, Flutter/Dart,
// and SCSS outputs.
//
//   node tokens.mjs list [--mode light|dark]
//   node tokens.mjs contrast <fg> <bg>
//   node tokens.mjs [PaletteName] [--mode light|dark|both] [--ground ...] [--lean] [--ramps]
//                   [--format css|json|tailwind|flutter|scss] [--scales] [--out <file>]
//   node tokens.mjs --brand "#HEX" [--support "#HEX"] [--pop "#HEX"] [same flags]

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build, findPalette, fromColours, list, css, GROUNDS } from './palette.mjs';
import { contrast, parse, toHex } from './lib/colour.mjs';

export const DEFAULT_PALETTE = 'Tideline';

export const SCALES = {
  spacing: {
    'space-1': '4px',
    'space-2': '8px',
    'space-3': '12px',
    'space-4': '16px',
    'space-6': '24px',
    'space-8': '32px',
    'space-10': '40px',
  },
  radii: {
    'radius-control': '6px',
    'radius-panel': '10px',
    'radius-pill': '9999px',
  },
  typography: {
    'text-xs': '12px',
    'text-sm': '13px',
    'text-base': '14px',
    'text-md': '16px',
    'text-lg': '20px',
    'text-xl': '24px',
    'font-sans': '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
    'font-mono': '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  },
  motion: {
    'duration-press': '120ms',
    'duration-ui': '180ms',
    'duration-overlay': '280ms',
    'ease-out': 'cubic-bezier(0.2, 0, 0, 1)',
  },
};

const USAGE = `usage:
  node tokens.mjs list [--mode light|dark]
  node tokens.mjs contrast <fg> <bg>
  node tokens.mjs [PaletteName] [--mode light|dark|both] [--ground white|grey|near-black|black]
                  [--lean] [--ramps] [--format css|json|tailwind|flutter|scss] [--scales] [--out <file>]
  node tokens.mjs --brand "#HEX" [--support "#HEX"] [--pop "#HEX"] [same flags]

Defaults: PaletteName = Tideline, --mode = light, --format = css`;

class Bad extends Error {}
const VALUED = new Set(['--mode', '--ground', '--brand', '--lead', '--support', '--pop', '--format', '--out']);
const BOOL = new Set(['--lean', '--ramps', '--json', '--scales', '--help']);

function readArgs(argv) {
  const o = { _: [], ground: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { o._.push(a); continue; }
    const [k, inline] = a.includes('=') ? [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)] : [a, undefined];
    if (BOOL.has(k)) { o[k.slice(2)] = true; continue; }
    if (!VALUED.has(k)) throw new Bad(`unknown option ${k}`);
    const v = inline ?? argv[++i];
    if (v == null || (v.startsWith('--') && VALUED.has(v.split('=')[0]))) throw new Bad(`${k} needs a value`);
    if (k === '--ground') o.ground.push(...v.split(',').map(s => s.trim()).filter(Boolean));
    else o[k.slice(2)] = v;
  }
  return o;
}

const colourArg = (name, v) => {
  if (v == null) return v;
  const p = parse(v);
  if (!p) throw new Bad(`${name}: cannot read "${v}" as a colour`);
  return toHex({ ...p, a: 1 });
};

const quote = argv => ['node scripts/tideline.mjs tokens', ...argv.map(a => (/[\s#"']/.test(a) ? `"${a}"` : a))].join(' ');
const plain = x => ({ mode: x.mode, ground: x.ground, fit: x.fit, adjustments: x.adjustments, warnings: x.warnings, notes: x.notes, tokens: x.tokens });

function scalesCssBlock() {
  const lines = [':root {'];
  for (const [group, entries] of Object.entries(SCALES)) {
    lines.push(`  /* ${group} */`);
    for (const [k, v] of Object.entries(entries)) lines.push(`  --${k}: ${v};`);
  }
  lines.push('}');
  return lines.join('\n');
}

function formatCss(sheets, cmd, includeScales) {
  const base = css(sheets, cmd).replace('/* Oxfords colour:', '/* Tideline UI colour (Oxfords engine):');
  return includeScales ? `${base}\n${scalesCssBlock()}\n` : base;
}

function formatTailwind(sheets, cmd, includeScales) {
  const baseCss = formatCss(sheets, cmd, includeScales);
  const sample = sheets[0].tokens;
  const colorKeys = Object.keys(sample).filter(k => !k.startsWith('shadow-'));
  const lines = [
    baseCss.trimEnd(),
    '',
    '/* Tailwind v4 theme bridge */',
    '@theme {',
    ...colorKeys.map(k => `  --color-${k}: var(--${k});`),
    '  --shadow-1: var(--shadow-1);',
    '  --shadow-2: var(--shadow-2);',
  ];
  if (includeScales) {
    for (const k of Object.keys(SCALES.radii)) lines.push(`  --${k}: var(--${k});`);
    for (const k of Object.keys(SCALES.spacing)) lines.push(`  --${k}: var(--${k});`);
  }
  lines.push('}', '');
  return lines.join('\n');
}

function camel(k) {
  return k.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
}

function hexToDartColor(hex) {
  const h = hex.replace('#', '').toUpperCase();
  if (h.length === 6) return `Color(0xFF${h})`;
  if (h.length === 8) return `Color(0x${h.slice(6, 8)}${h.slice(0, 6)})`;
  return `Color(0xFF000000)`;
}

function formatFlutter(sheets, cmd) {
  const s0 = sheets[0];
  const colorKeys = Object.keys(s0.tokens).filter(k => /^#[0-9a-fA-F]{6,8}$/.test(s0.tokens[k]));
  const lines = [
    `// Tideline UI colour & scale tokens for Flutter / Dart (Oxfords engine)`,
    `// Palette: ${s0.name} (lead ${s0.source.lead}, support ${s0.source.support}, pop ${s0.source.pop})`,
    `// Regenerate: ${cmd}`,
    `import 'dart:ui';`,
    '',
    'class TidelinePalette {',
    ...colorKeys.map(k => `  final Color ${camel(k)};`),
    '',
    '  const TidelinePalette({',
    ...colorKeys.map(k => `    required this.${camel(k)},`),
    '  });',
    '}',
    '',
    'class TidelineTokens {',
    '  const TidelineTokens._();',
    '',
    '  // Spacing (4px multiples)',
    '  static const double space1 = 4;',
    '  static const double space2 = 8;',
    '  static const double space3 = 12;',
    '  static const double space4 = 16;',
    '  static const double space6 = 24;',
    '  static const double space8 = 32;',
    '  static const double space10 = 40;',
    '',
    '  // Radii',
    '  static const double radiusControl = 6;',
    '  static const double radiusPanel = 10;',
    '  static const double radiusPill = 9999;',
    '',
  ];
  for (const sh of sheets) {
    lines.push(`  static const TidelinePalette ${sh.mode} = TidelinePalette(`);
    for (const k of colorKeys) lines.push(`    ${camel(k)}: ${hexToDartColor(sh.tokens[k])},`);
    lines.push('  );', '');
  }
  lines.push('}', '');
  return lines.join('\n');
}

function formatScss(sheets, cmd, includeScales) {
  const s0 = sheets[0];
  const lines = [
    `// Tideline UI SCSS tokens (Oxfords engine)`,
    `// Palette: ${s0.name} (lead ${s0.source.lead}, support ${s0.source.support}, pop ${s0.source.pop})`,
    `// Regenerate: ${cmd}`,
    '',
  ];
  for (const sh of sheets) {
    lines.push(`$tideline-${sh.mode}: (`);
    for (const [k, v] of Object.entries(sh.tokens)) lines.push(`  '${k}': ${v},`);
    lines.push(');', '');
  }
  if (includeScales) {
    for (const [group, entries] of Object.entries(SCALES)) {
      lines.push(`$tideline-${group}: (`);
      for (const [k, v] of Object.entries(entries)) lines.push(`  '${k}': ${v},`);
      lines.push(');', '');
    }
  }
  return lines.join('\n');
}

export function run(argv) {
  const o = readArgs(argv);
  if (o.help) return { out: USAGE + '\n' };
  const [cmd, ...rest] = o._;

  if (cmd === 'contrast') {
    if (rest.length !== 2) throw new Bad('contrast takes two colours: contrast <fg> <bg>');
    const [fg, bg] = rest.map(v => { const p = parse(v); if (!p) throw new Bad(`cannot read "${v}" as a colour`); return p; });
    const r = contrast(fg, bg);
    const pass = (n, what) => `${r >= n ? 'pass' : 'fail'}  ${String(n).padEnd(3)} ${what}`;
    return { out: `${r.toFixed(2)}:1  ${toHex(fg)} on ${toHex(bg)}\n${pass(4.5, 'body text')}\n${pass(3, 'large text, icons, borders, focus, chart marks')}\n` };
  }

  if (cmd === 'list') {
    if (rest.length) throw new Bad(`list takes no names (got "${rest.join(' ')}")`);
    if (o.mode && !['light', 'dark'].includes(o.mode)) throw new Bad(`list --mode is light or dark, not "${o.mode}"`);
    return { out: `Default palette: ${DEFAULT_PALETTE}\n\n${list(o.mode)}` };
  }

  const format = o.json ? 'json' : (o.format ?? 'css').toLowerCase();
  if (!['css', 'json', 'tailwind', 'flutter', 'scss'].includes(format)) {
    throw new Bad(`--format must be css, json, tailwind, flutter, or scss (got "${format}")`);
  }

  const mode = o.mode ?? 'light';
  if (!['light', 'dark', 'both'].includes(mode)) throw new Bad(`--mode is light, dark or both, not "${mode}"`);
  const modes = mode === 'both' ? ['light', 'dark'] : [mode];

  const grounds = {};
  for (const g of o.ground) {
    const m = Object.keys(GROUNDS).find(k => GROUNDS[k][g]);
    if (!m) throw new Bad(`unknown ground "${g}"; light takes white or grey, dark takes near-black or black`);
    if (!modes.includes(m)) throw new Bad(`ground ${g} is a ${m} ground, but the mode is ${mode}`);
    grounds[m] = g;
  }

  let pal;
  const own = o.brand ?? o.lead;
  if (o.brand && o.lead) throw new Bad('use --brand or --lead, not both');
  if (own != null) {
    if (cmd) throw new Bad(`give a palette name or --brand, not both (got "${o._.join(' ')}")`);
    pal = fromColours({
      lead: colourArg(o.brand ? '--brand' : '--lead', own),
      support: colourArg('--support', o.support),
      pop: colourArg('--pop', o.pop),
      label: o.brand ? 'Brand' : 'Custom',
    });
  } else {
    if (o.support || o.pop) throw new Bad('--support and --pop need --brand or --lead');
    const wanted = cmd ? o._.join(' ') : DEFAULT_PALETTE;
    pal = findPalette(wanted);
    if (!pal) throw new Bad(`no palette called "${wanted}"; run list to see them`);
  }

  const sheets = modes.map(m => build(pal, { mode: m, ground: grounds[m], lean: !!o.lean, ramps: !!o.ramps }));
  const cmdStr = quote(argv);
  let out;
  if (format === 'json') {
    out = JSON.stringify({
      system: 'Tideline UI',
      palette: pal.name,
      defaultPalette: pal.name === DEFAULT_PALETTE,
      character: pal.character,
      source: sheets[0].source,
      notes: [...new Set(sheets.flatMap(x => x.general))],
      sheets: sheets.map(plain),
      scales: SCALES,
    }, null, 2) + '\n';
  } else if (format === 'tailwind') {
    out = formatTailwind(sheets, cmdStr, !!o.scales);
  } else if (format === 'flutter') {
    out = formatFlutter(sheets, cmdStr);
  } else if (format === 'scss') {
    out = formatScss(sheets, cmdStr, !!o.scales);
  } else {
    out = formatCss(sheets, cmdStr, !!o.scales);
  }

  if (o.out) {
    const dest = resolve(o.out);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, out, 'utf8');
    return { out: `wrote ${dest} (${pal.name}, ${mode}, ${format})\n`, written: dest };
  }
  return { out };
}

function main() {
  try {
    process.stdout.write(run(process.argv.slice(2)).out);
  } catch (e) {
    if (e instanceof Bad) { console.error(`tideline tokens: ${e.message}`); process.exit(2); }
    throw e;
  }
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) main();
