'use strict';

const { isAllowedWebUrl } = require('./browser-policy.cjs');

function decodeBookmarkText(value) {
  return String(value || '')
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(x[0-9a-f]+|\d+);/gi, (_match, token) => {
      const codePoint = token[0].toLowerCase() === 'x' ? Number.parseInt(token.slice(1), 16) : Number.parseInt(token, 10);
      if (!Number.isInteger(codePoint) || codePoint < 0 || codePoint > 0x10ffff || (codePoint >= 0xd800 && codePoint <= 0xdfff)) return '';
      return String.fromCodePoint(codePoint);
    })
    .trim();
}

function parseBookmarkHtml(contents, limit = 1000) {
  if (typeof contents !== 'string') return [];
  const entries = [];
  const anchorPattern = /<a\b[^>]*href\s*=\s*(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = anchorPattern.exec(contents)) && entries.length < limit) {
    entries.push({ url: decodeBookmarkText(match[2]), title: decodeBookmarkText(match[3]) });
  }
  return entries;
}

function normalizeBookmarkEntries(entries, limit = 1000) {
  if (!Array.isArray(entries)) return [];
  const seen = new Set();
  const normalized = [];
  for (const item of entries.slice(0, limit)) {
    const rawUrl = typeof item?.url === 'string' ? item.url.trim() : '';
    if (!isAllowedWebUrl(rawUrl)) continue;
    const url = new URL(rawUrl).toString();
    if (seen.has(url)) continue;
    seen.add(url);
    normalized.push({ title: typeof item?.title === 'string' ? item.title.slice(0, 250) : '', url });
  }
  return normalized;
}

function escapeHtml(value) {
  return String(value || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function toNetscapeBookmarkHtml(bookmarks) {
  const rows = bookmarks.map((item) => `  <dt><a href="${escapeHtml(item.url)}">${escapeHtml(item.title || item.url)}</a>\n`).join('');
  return `<!DOCTYPE NETSCAPE-Bookmark-file-1>\n<meta http-equiv="Content-Type" content="text/html; charset=UTF-8">\n<title>Niko Bookmarks</title>\n<h1>Niko Bookmarks</h1>\n<dl><p>\n${rows}</dl>\n`;
}

module.exports = { decodeBookmarkText, parseBookmarkHtml, normalizeBookmarkEntries, toNetscapeBookmarkHtml };
