#!/usr/bin/env node
// Tideline UI font & icon pack manager. Zero dependencies.
// Lists bundled Oxfords-compliant fonts & icons, searches icon names, copies only what a
// project needs into its asset directory, and generates THIRD_PARTY_NOTICES.md.
//
//   node assets.mjs list
//   node assets.mjs search-icons <query> [--pack phosphor|heroicons|tabler] [--weight <w>] [--limit 30]
//   node assets.mjs install-fonts <bundle|slug1,slug2> --to <dir> [--format web|native|both]
//   node assets.mjs install-icons <pack> --to <dir> [--weights w1,w2] [--icons name1,name2,...]
//   node assets.mjs notices --to <file> [--fonts slug1,slug2|bundle] [--icons pack1,pack2]

import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, '..');
const FONTS_DIR = join(ROOT, 'assets', 'fonts');
const ICONS_DIR = join(ROOT, 'assets', 'icons');

const USAGE = `usage:
  node assets.mjs list
  node assets.mjs search-icons <query> [--pack phosphor|heroicons|tabler] [--weight <w>] [--limit 30]
  node assets.mjs install-fonts <bundle|slug1,slug2> --to <dir> [--format web|native|both]
  node assets.mjs install-icons <pack> --to <dir> [--weights w1,w2] [--icons name1,name2,...]
  node assets.mjs notices --to <file> [--fonts bundle|slug1,slug2] [--icons pack1,pack2]`;

class Bad extends Error {}

function loadManifests() {
  const fonts = JSON.parse(readFileSync(join(FONTS_DIR, 'manifest.json'), 'utf8'));
  const icons = JSON.parse(readFileSync(join(ICONS_DIR, 'manifest.json'), 'utf8'));
  return { fonts, icons };
}

function readArgs(argv) {
  const o = { _: [] };
  const VALUED = new Set(['--to', '--format', '--pack', '--weight', '--weights', '--icons', '--fonts', '--limit']);
  const BOOL = new Set(['--help', '--json']);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { o._.push(a); continue; }
    const [k, inline] = a.includes('=') ? [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)] : [a, undefined];
    if (BOOL.has(k)) { o[k.slice(2)] = true; continue; }
    if (!VALUED.has(k)) throw new Bad(`unknown option ${k}`);
    const v = inline ?? argv[++i];
    if (v == null) throw new Bad(`${k} needs a value`);
    o[k.slice(2)] = v;
  }
  return o;
}

function resolveFontSlugs(spec, fontsManifest) {
  if (!spec) return [];
  const bundle = fontsManifest.bundles.find(b => b.id === spec);
  if (bundle) return [...bundle.families];
  const slugs = spec.split(',').map(s => s.trim()).filter(Boolean);
  const out = [];
  for (const s of slugs) {
    const b = fontsManifest.bundles.find(x => x.id === s);
    if (b) { out.push(...b.families); continue; }
    if (!fontsManifest.families.some(f => f.slug === s)) {
      throw new Bad(`unknown font bundle or family "${s}"; run "assets list" to see options`);
    }
    out.push(s);
  }
  return [...new Set(out)];
}

function listAll(fonts, icons) {
  const lines = ['=== Tideline UI Font Bundles (curated Oxfords-compliant pairings) ==='];
  for (const b of fonts.bundles) {
    const tag = b.default ? ' [DEFAULT]' : '';
    lines.push(`  ${b.id.padEnd(20)} ${b.name}${tag}`);
    lines.push(`  ${''.padEnd(20)} families: ${b.families.join(', ')}  |  ${b.description}`);
  }
  lines.push('', '=== Tideline UI Font Families (12 SIL OFL 1.1) ===');
  for (const role of Object.keys(fonts.roles)) {
    lines.push(`  [${role}] ${fonts.roles[role]}`);
    for (const f of fonts.families.filter(x => x.role === role)) {
      const def = f.defaultForRole ? ' *default*' : '';
      lines.push(`    - ${f.slug.padEnd(22)} ${f.name.padEnd(22)} (${f.formats.join('+')}, ${f.weights})${def}`);
    }
  }
  lines.push('', '=== Tideline UI Icon Packs (MIT raw SVGs) ===');
  for (const p of icons.packs) {
    const tag = p.default ? ' [DEFAULT]' : '';
    const wStr = Object.entries(p.weights).map(([k, v]) => `${k}:${v}`).join(', ');
    lines.push(`  ${p.id.padEnd(12)} ${p.name} v${p.version}${tag} (${p.totalSvgs} SVGs)`);
    lines.push(`  ${''.padEnd(12)} weights: ${wStr}`);
    lines.push(`  ${''.padEnd(12)} ${p.recommendedFor}`);
  }
  return lines.join('\n') + '\n';
}

function stripIconBase(filename, pack, weight) {
  let base = filename.replace(/\.svg$/i, '');
  if (pack.suffixStyle === 'phosphor' && weight !== 'regular' && base.endsWith(`-${weight}`)) {
    base = base.slice(0, -(weight.length + 1));
  }
  return base;
}

function resolveIconFile(pack, weight, name) {
  const clean = name.trim().replace(/\.svg$/i, '');
  const dir = join(ICONS_DIR, pack.id, weight);
  const direct = join(dir, `${clean}.svg`);
  if (existsSync(direct)) return { file: direct, outName: `${clean}.svg` };
  if (pack.suffixStyle === 'phosphor' && weight !== 'regular') {
    const suffixed = join(dir, `${clean}-${weight}.svg`);
    if (existsSync(suffixed)) return { file: suffixed, outName: `${clean}-${weight}.svg` };
  }
  return null;
}

function searchIcons(query, opts, iconsManifest) {
  if (!query) throw new Bad('search-icons requires a query string');
  const q = query.toLowerCase();
  const limit = Math.max(1, Number(opts.limit ?? 30));
  const targetPacks = opts.pack
    ? iconsManifest.packs.filter(p => p.id === opts.pack)
    : iconsManifest.packs;
  if (!targetPacks.length) throw new Bad(`unknown icon pack "${opts.pack}"`);

  const matches = [];
  for (const pack of targetPacks) {
    const weights = Object.keys(pack.weights);
    const scanWeight = opts.weight && pack.weights[opts.weight] ? opts.weight : weights[0];
    const dir = join(ICONS_DIR, pack.id, scanWeight);
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir)) {
      if (!file.endsWith('.svg')) continue;
      const base = stripIconBase(file, pack, scanWeight);
      if (base.toLowerCase().includes(q)) {
        matches.push({ pack: pack.id, name: base, weight: scanWeight, availableWeights: weights });
      }
    }
  }
  if (opts.json) return JSON.stringify(matches.slice(0, limit), null, 2) + '\n';
  if (!matches.length) return `No icons matching "${query}".\n`;
  const lines = [`Found ${matches.length} icon(s) matching "${query}" (showing ${Math.min(matches.length, limit)}):`];
  for (const m of matches.slice(0, limit)) {
    lines.push(`  [${m.pack}] ${m.name}  (weights: ${m.availableWeights.join(', ')})`);
  }
  return lines.join('\n') + '\n';
}

function installFonts(spec, opts, fontsManifest) {
  if (!spec) throw new Bad('install-fonts requires a bundle name or comma-separated font slugs');
  if (!opts.to) throw new Bad('install-fonts requires --to <dir>');
  const format = (opts.format ?? 'both').toLowerCase();
  if (!['web', 'native', 'both'].includes(format)) throw new Bad('--format must be web, native, or both');

  const slugs = resolveFontSlugs(spec, fontsManifest);
  const destRoot = resolve(opts.to);
  mkdirSync(destRoot, { recursive: true });

  const cssImports = ['/* Tideline UI installed fonts */'];
  const installed = [];

  for (const slug of slugs) {
    const fam = fontsManifest.families.find(f => f.slug === slug);
    const srcDir = join(FONTS_DIR, fam.role, fam.slug);
    const dstDir = join(destRoot, fam.slug);
    mkdirSync(dstDir, { recursive: true });

    let copiedWoff2 = 0;
    let copiedNative = 0;

    if (format === 'web' || format === 'both') {
      const srcWoff = join(srcDir, 'woff2');
      if (existsSync(srcWoff)) {
        const dstWoff = join(dstDir, 'woff2');
        mkdirSync(dstWoff, { recursive: true });
        for (const f of readdirSync(srcWoff)) {
          copyFileSync(join(srcWoff, f), join(dstWoff, f));
          copiedWoff2++;
        }
      }
      const srcCss = join(srcDir, 'font.css');
      if (existsSync(srcCss)) {
        copyFileSync(srcCss, join(dstDir, 'font.css'));
        cssImports.push(`@import './${fam.slug}/font.css';`);
      }
    }

    if (format === 'native' || format === 'both') {
      for (const sub of ['ttf', 'otf']) {
        const srcNative = join(srcDir, sub);
        if (!existsSync(srcNative)) continue;
        const dstNative = join(dstDir, sub);
        mkdirSync(dstNative, { recursive: true });
        for (const f of readdirSync(srcNative)) {
          copyFileSync(join(srcNative, f), join(dstNative, f));
          copiedNative++;
        }
      }
    }

    if ((format === 'web' && copiedWoff2 === 0) || (format === 'native' && copiedNative === 0) || (format === 'both' && copiedWoff2 + copiedNative === 0)) {
      throw new Bad(`font "${fam.slug}" has no bundled files for --format ${format}`);
    }

    const ofl = join(srcDir, 'OFL.txt');
    if (existsSync(ofl)) copyFileSync(ofl, join(dstDir, 'OFL.txt'));
    installed.push({ slug: fam.slug, name: fam.name, woff2: copiedWoff2, native: copiedNative });
  }

  if ((format === 'web' || format === 'both') && cssImports.length > 1) {
    writeFileSync(join(destRoot, 'fonts.css'), cssImports.join('\n') + '\n', 'utf8');
  }

  const lines = [`Installed ${installed.length} font family(ies) to ${destRoot} (${format}):`];
  for (const x of installed) lines.push(`  - ${x.name} (${x.slug}): ${x.woff2} woff2, ${x.native} native + OFL.txt`);
  if (format === 'web' || format === 'both') lines.push(`  Combined stylesheet: ${join(destRoot, 'fonts.css')}`);
  return lines.join('\n') + '\n';
}

function installIcons(packId, opts, iconsManifest) {
  if (!packId) throw new Bad('install-icons requires a pack id (phosphor, heroicons, or tabler)');
  if (!opts.to) throw new Bad('install-icons requires --to <dir>');
  const pack = iconsManifest.packs.find(p => p.id === packId);
  if (!pack) throw new Bad(`unknown icon pack "${packId}"; available: ${iconsManifest.packs.map(p => p.id).join(', ')}`);

  const wantedWeights = opts.weights
    ? opts.weights.split(',').map(s => s.trim()).filter(Boolean)
    : Object.keys(pack.weights).slice(0, 2);
  for (const w of wantedWeights) {
    if (!pack.weights[w]) throw new Bad(`pack "${packId}" has no weight "${w}"; available: ${Object.keys(pack.weights).join(', ')}`);
  }

  const iconNames = opts.icons ? opts.icons.split(',').map(s => s.trim()).filter(Boolean) : null;
  const destPack = join(resolve(opts.to), pack.id);
  mkdirSync(destPack, { recursive: true });

  const lic = join(ICONS_DIR, pack.id, 'LICENSE');
  if (existsSync(lic)) copyFileSync(lic, join(destPack, 'LICENSE'));

  let totalCopied = 0;
  const missing = [];

  for (const w of wantedWeights) {
    const srcW = join(ICONS_DIR, pack.id, w);
    const dstW = join(destPack, w);
    if (iconNames) {
      const hits = [];
      for (const name of iconNames) {
        const hit = resolveIconFile(pack, w, name);
        if (hit) hits.push(hit);
        else missing.push(`${name} (${w})`);
      }
      if (hits.length) {
        mkdirSync(dstW, { recursive: true });
        for (const hit of hits) {
          copyFileSync(hit.file, join(dstW, hit.outName));
          totalCopied++;
        }
      }
    } else {
      mkdirSync(dstW, { recursive: true });
      for (const f of readdirSync(srcW)) {
        if (!f.endsWith('.svg')) continue;
        copyFileSync(join(srcW, f), join(dstW, f));
        totalCopied++;
      }
    }
  }

  if (missing.length) {
    throw new Bad(`icon(s) not found in ${pack.name}: ${missing.join(', ')}`);
  }

  return `Installed ${totalCopied} SVG(s) from ${pack.name} (${wantedWeights.join(', ')}) to ${destPack}\n`;
}

function generateNotices(opts, fontsManifest, iconsManifest) {
  if (!opts.to) throw new Bad('notices requires --to <file>');
  const fontSlugs = resolveFontSlugs(opts.fonts ?? '', fontsManifest);
  const iconIds = (opts.icons ?? '').split(',').map(s => s.trim()).filter(Boolean);
  for (const id of iconIds) {
    if (!iconsManifest.packs.some(p => p.id === id)) throw new Bad(`unknown icon pack "${id}"`);
  }

  const rows = [
    ['Oxfords UI', '2.1.0', 'MIT', 'Copyright (c) 2026 Arham Hafeez (https://github.com/arhamhi/oxfords)'],
  ];
  for (const slug of fontSlugs) {
    const f = fontsManifest.families.find(x => x.slug === slug);
    rows.push([f.name, f.version, f.license, f.copyright]);
  }
  for (const id of iconIds) {
    const p = iconsManifest.packs.find(x => x.id === id);
    rows.push([p.name, p.version, p.license, p.copyright]);
  }

  const md = [
    '# Third-Party Notices',
    '',
    'This project uses **Tideline UI** (integrating **Oxfords** by Arham Hafeez under the MIT License) along with the following open-source assets:',
    '',
    '| Component | Version | License | Copyright / Source |',
    '|---|---|---|---|',
    ...rows.map(r => `| ${r.join(' | ')} |`),
    '',
  ].join('\n');

  const dest = resolve(opts.to);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, md, 'utf8');
  return `wrote ${dest} (${rows.length} entries)\n`;
}

export function run(argv) {
  const o = readArgs(argv);
  if (o.help || !o._.length) return { out: USAGE + '\n' };
  const { fonts, icons } = loadManifests();
  const [cmd, ...rest] = o._;
  if (cmd === 'list') return { out: listAll(fonts, icons) };
  if (cmd === 'search-icons') return { out: searchIcons(rest.join(' '), o, icons) };
  if (cmd === 'install-fonts') return { out: installFonts(rest[0], o, fonts) };
  if (cmd === 'install-icons') return { out: installIcons(rest[0], o, icons) };
  if (cmd === 'notices') return { out: generateNotices(o, fonts, icons) };
  throw new Bad(`unknown subcommand "${cmd}"`);
}

function main() {
  try {
    process.stdout.write(run(process.argv.slice(2)).out);
  } catch (e) {
    if (e instanceof Bad) { console.error(`tideline assets: ${e.message}`); process.exit(2); }
    throw e;
  }
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) main();
