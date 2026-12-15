// Run with Node.js 18+ from any directory: node --test test-fringe.cjs
// No packages, network calls or generated files are required.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { fringeSpacingMm: period, relativeIntensity: intensity } = require('./fringe.js');

const source = name => fs.readFileSync(path.join(__dirname, name), 'utf8').replace(/\r\n?/g, '\n');
function near(actual, expected, note = '') {
  const tolerance = 1e-11 * Math.max(1, Math.abs(expected));
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance,
    note + ': expected ' + expected + ', got ' + actual);
}

test('nm, mm and m in → millimetres out', () => {
  near(period(632.8, 0.5, 1), 1.2656, 'red He-Ne line');
  near(period(500, 1, 2), 1);
  for (const lambdaNm of [380, 532, 780]) {
    for (const gapMm of [0.05, 0.65, 2]) {
      for (const distanceM of [0.3, 1.23, 5]) {
        // Independently convert all lengths to SI before applying λD/d.
        const expectedM = (lambdaNm * 1e-9) * distanceM / (gapMm * 1e-3);
        near(period(lambdaNm, gapMm, distanceM), expectedM * 1e3);
      }
    }
  }
});

test('spacing scales with wavelength and distance, inversely with slit separation', () => {
  const base = period(450, 0.25, 1.2);
  near(period(675, 0.25, 1.2), 1.5 * base);
  near(period(450, 0.25, 2.4), 2 * base);
  near(period(450, 0.5, 1.2), base / 2);
});

test('integer orders bright; half orders dark, on both sides of the center', () => {
  for (const spacing of [0.125, 1, 1.2656, 7.03]) {
    for (let k = -32; k <= 32; k++) {
      near(intensity(k * spacing, spacing), 1, 'bright k=' + k);
      near(intensity((k + 0.5) * spacing, spacing), 0, 'dark k=' + k);
      near(intensity((k + 0.25) * spacing, spacing), 0.5);
      near(intensity((k + 1 / 6) * spacing, spacing), 0.75);
    }
  }
});

test('intensity is normalized, symmetric, periodic and complementary after half a period', () => {
  for (const spacing of [0.151, 1.2656, 5.5]) {
    for (let i = -100; i <= 100; i++) {
      const x = spacing * i / 17;
      const value = intensity(x, spacing);
      assert.ok(value >= 0 && value <= 1);
      near(intensity(-x, spacing), value);
      near(intensity(x + spacing, spacing), value);
      near(intensity(x + spacing / 2, spacing), 1 - value);
    }
  }
});

test('invalid inputs throw RangeError rather than producing plausible results', () => {
  const invalid = [NaN, Infinity, -Infinity, undefined, null, '1', true];
  for (const value of [...invalid, 0, -0, -1]) {
    for (let i = 0; i < 3; i++) {
      const args = [532, 0.5, 1];
      args[i] = value;
      assert.throws(() => period(...args), RangeError);
    }
    assert.throws(() => intensity(1, value), RangeError);
  }
  for (const value of invalid) assert.throws(() => intensity(value, 1), RangeError);
  near(intensity(-0.25, 1), 0.5);
  near(intensity(0, 1), 1);
});

test('embedded browser engine matches published fringe.js exactly and exposes the same API', () => {
  const engine = source('fringe.js').trim();
  const scripts = Array.from(source('index.html').matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi),
    match => match[1]);
  assert.equal(scripts.filter(s => s.includes(engine)).length, 1,
    'Refresh the embedded copy of fringe.js when the engine changes');
  // Exercise the browser export branch separately from the CommonJS import.
  const browser = {};
  vm.runInNewContext(engine, browser, { timeout: 1000 });
  const { fringeSpacingMm, relativeIntensity } = browser.FringeLab;
  const spacing = fringeSpacingMm(632.8, 0.5, 1);
  near(spacing, 1.2656);
  near(relativeIntensity(spacing / 2, spacing), 0);
  near(relativeIntensity(-spacing, spacing), 1);
});

test('single-file entry has a mobile viewport and no external assets or web fetches', () => {
  const html = source('index.html');
  assert.match(html, /<meta\b[^>]*name\s*=\s*["']viewport["'][^>]*>/i);
  assert.match(html, /width\s*=\s*device-width/i);
  // Check both HTML attributes and CSS URLs, including accidental local paths.
  for (const [tag] of html.matchAll(/<(?:script|img|audio|video|iframe|source|link)\b[^>]*>/gi)) {
    for (const [, raw] of tag.matchAll(/\s(?:src|srcset|href|poster)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi)) {
      assert.match(raw.replace(/^["']/, '').trim(), /^(?:data:|#)/i, 'Non-inline resource: ' + raw);
    }
  }
  for (const [, url] of html.matchAll(/\burl\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
    assert.match(url.trim(), /^(?:data:|#)/i, 'Non-inline CSS URL: ' + url);
  }
  assert.doesNotMatch(html, /@import\s|\bfetch\s*\(|\bXMLHttpRequest\b|\bWebSocket\s*\(/i);
});
