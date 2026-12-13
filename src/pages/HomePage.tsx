import { useEffect, useState, type CSSProperties } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { Monogram } from '../components/ui';
import { hostname } from '../lib/format';

const SITES = [
  ['Google', 'https://www.google.com', '#86c5f7'],
  ['YouTube', 'https://www.youtube.com', '#f49aa2'],
  ['GitHub', 'https://github.com', '#b7a4fb'],
  ['Wikipedia', 'https://www.wikipedia.org', '#c9c5da'],
  ['Reddit', 'https://www.reddit.com', '#f6ae8b'],
  ['Gmail', 'https://mail.google.com', '#7fdcbc'],
];

// Stagger index used by the entrance animation.
const order = (index: number) => ({ '--i': index }) as CSSProperties;

function greeting(hour: number) {
  if (hour < 5) return 'Up late';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 10000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

function LinkCard({ title, empty, items, onOpen, index }: { title: string; empty: string; items: { id: string; title: string; url: string }[]; onOpen: (url: string) => void; index: number }) {
  return (
    <section className="home-card rise" style={order(index)}>
      <h2>{title}</h2>
      {!items.length && <p>{empty}</p>}
      {items.map((item) => (
        <button key={item.id} type="button" className="home-link" onClick={() => onOpen(item.url)}>
          <Monogram url={item.url} /><span>{item.title || hostname(item.url)}</span><small>{hostname(item.url)}</small>
        </button>
      ))}
    </section>
  );
}

export function HomePage({ browser, privateMode, onNavigate, onOpenPage }: {
  browser: NikoBrowserState; privateMode: boolean; onNavigate: (value: string) => void; onOpenPage: (page: 'privacy' | 'bookmarks' | 'history' | 'downloads') => void;
}) {
  const [query, setQuery] = useState('');
  const now = useNow();
  const stats: [IconName, string, number, 'privacy' | 'bookmarks' | 'history' | 'downloads', string][] = [
    ['shield', 'Trackers blocked', browser.blockedRequestCount, 'privacy', 'mint'],
    ['star', 'Bookmarks', browser.bookmarks.length, 'bookmarks', 'peach'],
    ['history', 'Pages in history', browser.history.length, 'history', 'sky'],
    ['download', 'Downloads', browser.downloads.length, 'downloads', 'accent'],
  ];
  return (
    <section className={`home ${privateMode ? 'private' : ''}`}>
      <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
      <div className="home-inner">
        <div className="home-hero rise" style={order(0)}>
          <time>{now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</time>
          <h1>{privateMode ? 'Private tab' : greeting(now.getHours())}</h1>
          <p>{privateMode ? 'History from this tab isn’t saved. Websites and your network can still see your activity.' : now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
        <form className="home-search rise" style={order(1)} onSubmit={(event) => { event.preventDefault(); if (query.trim()) onNavigate(query); }}>
          <Icon name="search" size={18} />
          <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the web or enter an address" aria-label="Search the web" />
          <button type="submit" className="button primary">Search</button>
        </form>
        <div className="home-sites">
          {SITES.map(([label, url, color], index) => (
            <button key={label} type="button" className="site-tile rise" style={{ ...order(index + 2), '--tile': color } as CSSProperties} onClick={() => onNavigate(url)}>
              <b aria-hidden="true">{label[0]}</b>{label}
            </button>
          ))}
        </div>
        {!privateMode && (
          <>
            <div className="home-stats">
              {stats.map(([icon, label, value, page, tone], index) => (
                <button key={page} type="button" className={`stat-card rise tone-${tone}`} style={order(index + 8)} onClick={() => onOpenPage(page)}>
                  <Icon name={icon} size={18} /><strong>{value.toLocaleString()}</strong><span>{label}</span>
                </button>
              ))}
            </div>
            <div className="home-columns">
              <LinkCard index={12} title="Recently visited" empty="Sites you visit show up here." items={browser.history.slice(0, 5)} onOpen={onNavigate} />
              <LinkCard index={13} title="Bookmarks" empty="Press the star in the address bar to save a page." items={browser.bookmarks.slice(0, 5)} onOpen={onNavigate} />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
