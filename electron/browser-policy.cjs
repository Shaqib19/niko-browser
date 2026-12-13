'use strict';

const MAX_URL_LENGTH = 2048;

function isAllowedWebUrl(rawUrl) {
  try {
    if (typeof rawUrl !== 'string' || rawUrl.length > MAX_URL_LENGTH) return false;
    const parsed = new URL(rawUrl);
    return ['https:', 'http:'].includes(parsed.protocol) && Boolean(parsed.hostname) && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

function normalizeAddressInput(input, searchEngine = 'Google') {
  if (typeof input !== 'string') throw new Error('Enter a website or search term.');
  const value = input.trim();
  if (!value) throw new Error('Enter a website or search term.');
  if (value.length > MAX_URL_LENGTH) throw new Error('That address is too long.');
  if (/^[a-z][a-z0-9+.-]*:/i.test(value) && !/^https?:\/\//i.test(value)) {
    throw new Error('For safety, Niko only opens HTTP and HTTPS websites.');
  }
  const looksLikeHost =
    /^(localhost|\[[0-9a-f:]+\]|(?:[a-z0-9-]+\.)+[a-z]{2,})(?::\d{1,5})?(?:[/?#].*)?$/i.test(value) ||
    /^https?:\/\//i.test(value);
  if (!looksLikeHost || /\s/.test(value)) {
    const encoded = encodeURIComponent(value);
    if (searchEngine === 'DuckDuckGo') return `https://duckduckgo.com/?q=${encoded}`;
    if (searchEngine === 'Bing') return `https://www.bing.com/search?q=${encoded}`;
    return `https://www.google.com/search?q=${encoded}`;
  }
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  if (!isAllowedWebUrl(candidate)) throw new Error('That address is not a valid HTTP or HTTPS website.');
  return new URL(candidate).toString();
}

function safeFilename(name) {
  const cleaned = String(name || 'download')
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
    .replace(/^\.+/, '')
    .replace(/\.+$/g, '')
    .slice(0, 140);
  return cleaned || 'download';
}

function isSameOrSubdomain(host, domain) {
  return host === domain || host.endsWith(`.${domain}`);
}

function isBlockedHost(host, blockedSet) {
  if (!host) return false;
  let candidate = host.toLowerCase().replace(/\.$/, '');
  while (candidate.includes('.')) {
    if (blockedSet.has(candidate)) return true;
    candidate = candidate.slice(candidate.indexOf('.') + 1);
  }
  return blockedSet.has(candidate);
}

function parseDomainRules(text) {
  const domains = new Set();
  if (typeof text !== 'string') return domains;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    // Deliberately accept only safe, simple hostname-anchored rules.
    const match = line.match(/^\|\|([a-z0-9.-]+)\^(?:\$[a-z0-9_,=~.-]+)?$/i);
    if (!match) continue;
    const domain = match[1].toLowerCase().replace(/^\./, '').replace(/\.$/, '');
    const labels = domain.split('.');
    const validLabels = labels.every((label) => label.length > 0 && label.length <= 63 &&
      /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(label));
    if (domain.length <= 253 && labels.length >= 2 && validLabels) domains.add(domain);
    if (domains.size >= 150000) break;
  }
  return domains;
}

module.exports = { isAllowedWebUrl, normalizeAddressInput, safeFilename, isSameOrSubdomain, isBlockedHost, parseDomainRules };
