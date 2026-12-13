'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  isAllowedWebUrl,
  normalizeAddressInput,
  safeFilename,
  isSameOrSubdomain,
  isBlockedHost,
  parseDomainRules,
} = require('../electron/browser-policy.cjs');

test('allows only credential-free HTTP and HTTPS URLs', () => {
  assert.equal(isAllowedWebUrl('https://example.com/path'), true);
  assert.equal(isAllowedWebUrl('http://localhost:5173'), true);
  assert.equal(isAllowedWebUrl('file:///C:/secret.txt'), false);
  assert.equal(isAllowedWebUrl('javascript:alert(1)'), false);
  assert.equal(isAllowedWebUrl('https://user:pass@example.com'), false);
  assert.equal(isAllowedWebUrl('not a url'), false);
});

test('normalizes hostnames and selects the configured search engine', () => {
  assert.equal(normalizeAddressInput('example.com'), 'https://example.com/');
  assert.equal(normalizeAddressInput('https://example.com/a'), 'https://example.com/a');
  assert.equal(normalizeAddressInput('hello world', 'DuckDuckGo'), 'https://duckduckgo.com/?q=hello%20world');
  assert.equal(normalizeAddressInput('browser project', 'Bing'), 'https://www.bing.com/search?q=browser%20project');
  assert.throws(() => normalizeAddressInput('javascript:alert(1)'), /only opens HTTP and HTTPS/i);
  assert.throws(() => normalizeAddressInput('file:///C:/secret.txt'), /only opens HTTP and HTTPS/i);
});

test('sanitizes dangerous download filename characters', () => {
  assert.equal(safeFilename('../../evil.exe'), '_.._evil.exe');
  assert.equal(safeFilename('folder/name?.zip'), 'folder_name_.zip');
  assert.equal(safeFilename(''), 'download');
});

test('matches hostnames and subdomains without suffix confusion', () => {
  assert.equal(isSameOrSubdomain('cdn.example.com', 'example.com'), true);
  assert.equal(isSameOrSubdomain('notexample.com', 'example.com'), false);
  const rules = new Set(['tracker.test', 'ads.example.net']);
  assert.equal(isBlockedHost('tracker.test', rules), true);
  assert.equal(isBlockedHost('img.tracker.test', rules), true);
  assert.equal(isBlockedHost('mytracker.test', rules), false);
});

test('parses only supported simple domain rules from a filter list', () => {
  const rules = parseDomainRules([
    '! comment line',
    '||tracker.example^',
    '||ads.example.net^$script,third-party',
    '@@||allow.example^',
    '||example.com/path^',
    '||-bad.example^',
    '||bad_.example^',
    '/regular-expression-pattern/',
    'example.org##.ad-banner',
  ].join('\n'));
  assert.deepEqual([...rules].sort(), ['ads.example.net', 'tracker.example']);
});
