import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { run as runTokens } from './tokens.mjs';
import { run as runAssets } from './assets.mjs';
import { run as runInit } from './init.mjs';
import { run as runPreview } from './preview.mjs';
import { check } from './check.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));

test('tokens.mjs defaults to Tideline palette across all 5 formats', () => {
  const cssOut = runTokens(['--mode', 'both', '--scales']).out;
  assert.match(cssOut, /Tideline UI colour.*Tideline/);
  assert.match(cssOut, /#326E6E/i);
  assert.match(cssOut, /--space-4: 16px/);
  assert.match(cssOut, /--radius-control: 6px/);

  const jsonOut = JSON.parse(runTokens(['--mode', 'both', '--format', 'json']).out);
  assert.equal(jsonOut.palette, 'Tideline');
  assert.equal(jsonOut.defaultPalette, true);
  assert.equal(jsonOut.sheets.length, 2);
  assert.equal(jsonOut.scales.radii['radius-control'], '6px');

  const twOut = runTokens(['--mode', 'both', '--format', 'tailwind', '--scales']).out;
  assert.match(twOut, /@theme \{/);
  assert.match(twOut, /--color-lead: var\(--lead\);/);

  const flOut = runTokens(['--mode', 'both', '--format', 'flutter']).out;
  assert.match(flOut, /class TidelineTokens/);
  assert.match(flOut, /static const TidelinePalette light = TidelinePalette/);
  assert.match(flOut, /static const TidelinePalette dark = TidelinePalette/);

  const scssOut = runTokens(['--mode', 'dark', '--format', 'scss', '--scales']).out;
  assert.match(scssOut, /\$tideline-dark:/);
  assert.match(scssOut, /\$tideline-spacing:/);
});

test('tokens.mjs supports optional palettes, --brand, list, and contrast', () => {
  const harbour = runTokens(['Harbour', '--mode', 'light']).out;
  assert.match(harbour, /Harbour/);
  const brand = runTokens(['--brand', '#1E4D5C', '--mode', 'light']).out;
  assert.match(brand, /#1E4D5C/i);
  const listed = runTokens(['list']).out;
  assert.match(listed, /Default palette: Tideline/);
  assert.match(listed, /Tideline/);
  const cr = runTokens(['contrast', '#111111', '#FFFFFF']).out;
  assert.match(cr, /pass\s+4\.5/);
});

test('assets.mjs lists, searches, installs fonts & icons, and writes notices', () => {
  const listOut = runAssets(['list']).out;
  assert.match(listOut, /tideline-system/);
  assert.match(listOut, /public-sans/);
  assert.match(listOut, /phosphor/);
  assert.match(listOut, /heroicons/);
  assert.match(listOut, /tabler/);

  const searchOut = runAssets(['search-icons', 'house', '--pack', 'phosphor']).out;
  assert.match(searchOut, /\[phosphor\] house/);

  const tmp = mkdtempSync(join(tmpdir(), 'tideline-test-'));
  try {
    // Install font bundle
    const fontOut = runAssets(['install-fonts', 'tideline-app', '--to', join(tmp, 'fonts'), '--format', 'both']).out;
    assert.match(fontOut, /Public Sans/);
    assert.match(fontOut, /JetBrains Mono/);
    assert.ok(existsSync(join(tmp, 'fonts', 'fonts.css')));
    assert.ok(existsSync(join(tmp, 'fonts', 'public-sans', 'font.css')));
    assert.ok(existsSync(join(tmp, 'fonts', 'public-sans', 'OFL.txt')));
    assert.ok(existsSync(join(tmp, 'fonts', 'jetbrains-mono', 'ttf')));

    // Install selective Phosphor icons across regular & fill (testing -fill suffix resolution)
    const iconOut = runAssets([
      'install-icons', 'phosphor',
      '--to', join(tmp, 'icons'),
      '--weights', 'regular,fill',
      '--icons', 'house,warning',
    ]).out;
    assert.match(iconOut, /Installed 4 SVG/);
    assert.ok(existsSync(join(tmp, 'icons', 'phosphor', 'regular', 'house.svg')));
    assert.ok(existsSync(join(tmp, 'icons', 'phosphor', 'fill', 'house-fill.svg')));
    assert.ok(existsSync(join(tmp, 'icons', 'phosphor', 'LICENSE')));

    // Generate THIRD_PARTY_NOTICES.md
    const noticesPath = join(tmp, 'THIRD_PARTY_NOTICES.md');
    runAssets(['notices', '--to', noticesPath, '--fonts', 'tideline-app', '--icons', 'phosphor']);
    const notices = readFileSync(noticesPath, 'utf8');
    assert.match(notices, /Oxfords UI/);
    assert.match(notices, /Public Sans/);
    assert.match(notices, /JetBrains Mono/);
    assert.match(notices, /Phosphor Icons/);

    // Commit Mono native TTF install succeeds
    const cmOut = runAssets(['install-fonts', 'commit-mono', '--to', join(tmp, 'cm'), '--format', 'native']).out;
    assert.match(cmOut, /4 native/);
    assert.ok(existsSync(join(tmp, 'cm', 'commit-mono', 'ttf', 'CommitMono-400-Regular.ttf')));

    // Missing icon throws and does not leave an empty weight directory
    const missDir = join(tmp, 'icons-miss');
    assert.throws(
      () => runAssets(['install-icons', 'phosphor', '--to', missDir, '--weights', 'regular', '--icons', 'no-such-icon-xyz']),
      /not found/
    );
    assert.ok(!existsSync(join(missDir, 'phosphor', 'regular')));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('init.mjs supports --brand, quotes multi-word palettes, and check.mjs scans .dart files', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'tideline-init-'));
  try {
    const dest = join(tmp, 'DESIGN.md');
    runInit(['--product', 'Atlas Console', '--fonts', 'tideline-app', '--icons', 'phosphor', '--to', dest]);
    const content = readFileSync(dest, 'utf8');
    assert.match(content, /Atlas Console/);
    assert.match(content, /Tideline/);
    assert.match(content, /#326E6E/);
    assert.match(content, /Phosphor Icons/);

    const olive = runInit(['--product', 'Cafe', '--palette', 'Olive Bar']).out;
    assert.match(olive, /tokens "Olive Bar"/);

    const brand = runInit(['--product', 'Harbor', '--brand', '#1E4D5C']).out;
    assert.match(brand, /--brand "#1E4D5C"/);
    assert.match(brand, /#1E4D5C/);

    const dartFile = join(tmp, 'screen.dart');
    execFileSync(process.execPath, ['-e', `require('fs').writeFileSync(${JSON.stringify(dartFile)}, 'final font = "Inter"; final msg = "seamless workflow";\\n')`]);
    let failed = false;
    try {
      execFileSync(process.execPath, [join(HERE, 'check.mjs'), dartFile], { encoding: 'utf8' });
    } catch (e) {
      failed = e.status === 1 && /default-font/.test(e.stdout) && /buzzword/.test(e.stdout);
    }
    assert.ok(failed, 'check.mjs should flag banned font and buzzword in .dart files');
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }

  const info = execFileSync(process.execPath, [join(HERE, 'tideline.mjs'), 'info'], { encoding: 'utf8' });
  assert.match(info, /Tideline UI v1\.1\.0/);
  assert.match(info, /12 SIL OFL 1\.1 families/);
  assert.match(info, /3 MIT packs/);
});

test('preview.mjs generates self-contained Oxfords-compliant HTML across palettes, fonts, and icons', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'tideline-preview-'));
  try {
    const out1 = join(tmp, 'default.html');
    const res1 = runPreview(['--fonts', 'tideline-app', '--icons', 'phosphor', '--product', 'Penelope Ops', '--out', out1]);
    assert.ok(existsSync(out1));
    assert.match(res1.out, /palette: Tideline/);
    const html1 = readFileSync(out1, 'utf8');
    assert.match(html1, /data:font\/woff2;base64,/);
    assert.match(html1, /<svg\b[^>]*width="16" height="16"/);
    assert.match(html1, /"name":"Tideline"/);
    assert.match(html1, /"name":"Harbour"/);
    assert.match(html1, /"name":"Mono"/);

    // Generated specimen must pass check.mjs with 0 FAILs
    const findings = check(html1);
    const fails = findings.filter(f => f.level === 'fail');
    assert.deepEqual(fails, [], `preview HTML must have 0 check.mjs FAILs, got: ${JSON.stringify(fails)}`);

    // Works with Harbour + tabler, heroicons, and custom --brand
    const res2 = runPreview(['Harbour', '--fonts', 'tideline-data', '--icons', 'tabler', '--stdout']);
    assert.match(res2.out, /Harbour/);
    assert.match(res2.out, /Tabler Icons/);

    const res3 = runPreview(['--brand', '#1E4D5C', '--icons', 'heroicons', '--stdout']);
    assert.match(res3.out, /#1E4D5C/i);
    assert.match(res3.out, /Heroicons/);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
