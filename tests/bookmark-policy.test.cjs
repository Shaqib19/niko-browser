'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  decodeBookmarkText,
  parseBookmarkHtml,
  normalizeBookmarkEntries,
  toNetscapeBookmarkHtml,
} = require('../electron/bookmark-policy.cjs');

test('decodes bookmark HTML entities without interpreting markup', () => {
  assert.equal(decodeBookmarkText('A &amp; B &#x1F680;'), 'A & B 🚀');
  assert.equal(decodeBookmarkText('<b>Example</b>'), 'Example');
});

test('parses standard Netscape bookmark HTML', () => {
  const entries = parseBookmarkHtml('<DL><DT><A HREF="https://example.com/?a=1&amp;b=2">Example &amp; Co</A></DL>');
  assert.deepEqual(entries, [{ url: 'https://example.com/?a=1&b=2', title: 'Example & Co' }]);
});

test('accepts only safe HTTP(S) bookmarks and removes duplicates', () => {
  const entries = normalizeBookmarkEntries([
    { title: 'Safe', url: 'https://example.com' },
    { title: 'Duplicate', url: 'https://example.com/' },
    { title: 'Script', url: 'javascript:alert(1)' },
    { title: 'Local file', url: 'file:///C:/secret.txt' },
    { title: 'Credentials', url: 'https://user:pass@example.org' },
  ]);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].url, 'https://example.com/');
});

test('exports HTML-safe bookmark titles and URLs', () => {
  const html = toNetscapeBookmarkHtml([{ title: 'R&D <notes>', url: 'https://example.com/?a=1&b=2' }]);
  assert.match(html, /R&amp;D &lt;notes&gt;/);
  assert.match(html, /a=1&amp;b=2/);
});
