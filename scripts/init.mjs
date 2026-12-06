#!/usr/bin/env node
// Tideline UI DESIGN.md scaffolder. Zero dependencies.
//
//   node init.mjs --product "<Name>" [--palette Tideline] [--brand "#HEX" --support "#HEX" --pop "#HEX"]
//                 [--mode both] [--ground white,near-black] [--fonts tideline-system]
//                 [--icons phosphor] [--stack "Framework-agnostic"] [--to DESIGN.md]

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { findPalette, fromColours } from './palette.mjs';
import { parse, toHex } from './lib/colour.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');

const USAGE = `usage:
  node init.mjs --product "<Name>" [--palette Tideline]
                [--brand "#HEX" [--support "#HEX"] [--pop "#HEX"]]
                [--mode light|dark|both] [--ground white,near-black]
                [--fonts tideline-system] [--icons phosphor]
                [--stack "Framework-agnostic"] [--to DESIGN.md]`;

class Bad extends Error {}

function readArgs(argv) {
  const o = {};
  const VALUED = new Set(['--product', '--palette', '--brand', '--support', '--pop', '--mode', '--ground', '--fonts', '--icons', '--stack', '--to']);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help') { o.help = true; continue; }
    if (!a.startsWith('--')) continue;
    const [k, inline] = a.includes('=') ? [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)] : [a, undefined];
    if (!VALUED.has(k)) throw new Bad(`unknown option ${k}`);
    const v = inline ?? argv[++i];
    if (v == null) throw new Bad(`${k} needs a value`);
    o[k.slice(2)] = v;
  }
  return o;
}

function colourArg(name, v) {
  if (v == null) return v;
  const p = parse(v);
  if (!p) throw new Bad(`${name}: cannot read "${v}" as a colour`);
  return toHex({ ...p, a: 1 });
}

function quoteShell(s) {
  return /[\s#"']/.test(s) ? `"${s}"` : s;
}

export function run(argv) {
  const o = readArgs(argv);
  if (o.help) return { out: USAGE + '\n' };

  const product = o.product ?? 'Untitled Project';
  const mode = o.mode ?? 'both';
  const ground = o.ground ?? (mode === 'dark' ? 'near-black' : mode === 'light' ? 'white' : 'white,near-black');
  const fontSpec = o.fonts ?? 'tideline-system';
  const iconPack = o.icons ?? 'phosphor';
  const stack = o.stack ?? 'Framework-agnostic';

  let pal;
  let tokenArgs;
  if (o.brand) {
    if (o.palette) throw new Bad('use --palette or --brand, not both');
    const lead = colourArg('--brand', o.brand);
    const support = colourArg('--support', o.support);
    const pop = colourArg('--pop', o.pop);
    pal = fromColours({ lead, support, pop, label: 'Brand' });
    const parts = [`--brand ${quoteShell(lead)}`];
    if (support) parts.push(`--support ${quoteShell(support)}`);
    if (pop) parts.push(`--pop ${quoteShell(pop)}`);
    tokenArgs = parts.join(' ');
  } else {
    if (o.support || o.pop) throw new Bad('--support and --pop require --brand');
    const paletteName = o.palette ?? 'Tideline';
    pal = findPalette(paletteName);
    if (!pal) throw new Bad(`unknown palette "${paletteName}"`);
    tokenArgs = quoteShell(pal.name);
  }

  const fontsManifest = JSON.parse(readFileSync(join(ROOT, 'assets', 'fonts', 'manifest.json'), 'utf8'));
  const iconsManifest = JSON.parse(readFileSync(join(ROOT, 'assets', 'icons', 'manifest.json'), 'utf8'));
  const bundle = fontsManifest.bundles.find(b => b.id === fontSpec);
  const iconInfo = iconsManifest.packs.find(p => p.id === iconPack);

  const tokenCmd = `node resources/Tideline_UI/scripts/tideline.mjs tokens ${tokenArgs} --mode ${mode} --ground ${ground} --scales`;
  const tpl = readFileSync(join(ROOT, 'assets', 'templates', 'DESIGN.template.md'), 'utf8');
  const rendered = tpl
    .replaceAll('{{PRODUCT}}', product)
    .replaceAll('{{STACK}}', stack)
    .replaceAll('{{PALETTE_NAME}}', pal.name)
    .replaceAll('{{PALETTE_LEAD}}', pal.lead)
    .replaceAll('{{PALETTE_SUPPORT}}', pal.support)
    .replaceAll('{{PALETTE_POP}}', pal.pop)
    .replaceAll('{{PALETTE_CHARACTER}}', pal.character)
    .replaceAll('{{MODE}}', mode)
    .replaceAll('{{GROUND}}', ground)
    .replaceAll('{{TOKEN_CMD}}', tokenCmd)
    .replaceAll('{{FONT_SPEC}}', bundle ? `${bundle.name} (\`${bundle.id}\`: ${bundle.description})` : fontSpec)
    .replaceAll('{{ICON_PACK}}', iconInfo ? `${iconInfo.name} (\`${iconInfo.id}\`, ${iconInfo.license})` : iconPack)
    .replaceAll('{{ICON_WEIGHTS}}', iconInfo ? Object.entries(iconInfo.weightGuide).map(([k, v]) => `${k} -> \`${v}\``).join('; ') : 'Consistent single weight per text size');

  if (o.to) {
    const dest = resolve(o.to);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, rendered, 'utf8');
    return { out: `wrote ${dest}\n`, written: dest };
  }
  return { out: rendered };
}

function main() {
  try {
    process.stdout.write(run(process.argv.slice(2)).out);
  } catch (e) {
    if (e instanceof Bad) { console.error(`tideline init: ${e.message}`); process.exit(2); }
    throw e;
  }
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) main();
