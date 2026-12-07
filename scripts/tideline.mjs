#!/usr/bin/env node
// Tideline UI unified CLI entry point. Zero dependencies, portable from any workspace.
//
//   node resources/Tideline_UI/scripts/tideline.mjs <command> [args...]
//
// Commands:
//   info      Show Tideline UI version, default palette, bundled fonts/icons summary
//   tokens    Generate framework-agnostic colour & scale tokens (defaults to Tideline)
//   assets    List, search, and install bundled Oxfords-compliant fonts & icons + notices
//   init      Scaffold a project DESIGN.md pre-filled with Tideline choices
//   check     Fast static slop & token check over source files
//   shoot     Playwright render check (390/1440, light/dark, contrast/layout/focus)
//   keep      Compare a redesign against the original (Keep-list verifier)
//   audit     Score a live page or HTML file 0-100 for AI slop with annotated report
//   palette   Direct access to the underlying Oxfords OKLCH palette engine

import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');

const MAP = {
  tokens: 'tokens.mjs',
  assets: 'assets.mjs',
  init: 'init.mjs',
  preview: 'preview.mjs',
  check: 'check.mjs',
  shoot: 'shoot.mjs',
  keep: 'keep.mjs',
  audit: 'audit.mjs',
  palette: 'palette.mjs',
};

const USAGE = `Tideline UI CLI (powered by Oxfords)

Usage:
  node scripts/tideline.mjs <command> [args...]

Commands:
  info      Show Tideline UI overview and bundled asset counts
  tokens    Generate colour & scale tokens (default: Tideline; formats: css, json, tailwind, flutter, scss)
  assets    List/search/install bundled fonts & icons, and generate THIRD_PARTY_NOTICES.md
  init      Scaffold a project DESIGN.md
  preview   Generate a self-contained HTML specimen with live 26-palette & Light/Dark switcher
  check     Static slop & token check over source files
  shoot     Render & measure page in Playwright (390/1440, light/dark)
  keep      Verify redesign preserves original links, labels, fields, and Keep list
  audit     Score a page 0-100 for AI slop and write an HTML report
  palette   Raw Oxfords OKLCH palette generator`;

function printInfo() {
  const fonts = JSON.parse(readFileSync(join(ROOT, 'assets', 'fonts', 'manifest.json'), 'utf8'));
  const icons = JSON.parse(readFileSync(join(ROOT, 'assets', 'icons', 'manifest.json'), 'utf8'));
  const palettes = JSON.parse(readFileSync(join(HERE, 'palettes.json'), 'utf8'));
  const totalIcons = icons.packs.reduce((s, p) => s + p.totalSvgs, 0);
  const lines = [
    'Tideline UI v1.1.0 (integrating Oxfords v2.1.0, MIT)',
    `Root:            ${ROOT}`,
    `Default palette: ${palettes.default ?? 'Tideline'} (#326E6E / #CE7D36 / #C5CFCB) + ${palettes.palettes.length - 1} optional palettes`,
    `Font library:    ${fonts.families.length} SIL OFL 1.1 families across ${fonts.bundles.length} curated bundles (default: ${fonts.defaultBundle})`,
    `Icon library:    ${icons.packs.length} MIT packs (${icons.packs.map(p => p.id).join(', ')}) — ${totalIcons.toLocaleString('en-US')} SVGs total (default: ${icons.defaultPack})`,
    'Entry doc:       SKILL.md  |  Modules: modules/00-antigravity-workflow.md .. modules/12-component-patterns.md',
  ];
  process.stdout.write(lines.join('\n') + '\n');
}

const [cmd, ...rest] = process.argv.slice(2);
if (!cmd || cmd === '--help' || cmd === '-h') {
  process.stdout.write(USAGE + '\n');
  process.exit(0);
}
if (cmd === 'info') {
  printInfo();
  process.exit(0);
}
if (!MAP[cmd]) {
  console.error(`tideline: unknown command "${cmd}". Run with --help for commands.`);
  process.exit(2);
}

const res = spawnSync(process.execPath, [join(HERE, MAP[cmd]), ...rest], { stdio: 'inherit' });
process.exit(res.status ?? 1);
