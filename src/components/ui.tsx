import { useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { hostname } from '../lib/format';
import { Icon, type IconName } from './Icon';

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string; shortcut?: string; active?: boolean };

export function IconButton({ icon, label, shortcut, active, className = '', ...props }: IconButtonProps) {
  return (
    <button type="button" className={`icon-button ${active ? 'active' : ''} ${className}`} aria-label={label} title={shortcut ? `${label} (${shortcut})` : label} {...props}>
      <Icon name={icon} />
    </button>
  );
}

/** A letter tile. Pages only get remote favicons while their tab is open. */
export function Monogram({ url }: { url: string }) {
  return <span className="monogram" aria-hidden="true">{hostname(url).slice(0, 1).toUpperCase()}</span>;
}

export function Favicon({ tab }: { tab: NikoTab }) {
  const [failed, setFailed] = useState('');
  if (tab.loading) return <span className="spinner" role="img" aria-label="Loading" />;
  if (tab.isPrivate) return <span className="favicon private"><Icon name="private" size={14} /></span>;
  if (tab.favicon && failed !== tab.favicon) return <img className="favicon" src={tab.favicon} alt="" referrerPolicy="no-referrer" onError={() => setFailed(tab.favicon)} />;
  const icons: Partial<Record<NikoPage, IconName>> = { home: 'home', history: 'history', bookmarks: 'star', downloads: 'download', settings: 'settings', privacy: 'shield', performance: 'activity' };
  return <span className="favicon"><Icon name={icons[tab.page] ?? 'globe'} size={14} /></span>;
}

export function EmptyState({ icon, title, detail, children }: { icon: IconName; title: string; detail: string; children?: ReactNode }) {
  return (
    <div className="empty-state">
      <Icon name={icon} size={26} />
      <strong>{title}</strong>
      <p>{detail}</p>
      {children}
    </div>
  );
}

export function Page({ title, detail, actions, children }: { title: string; detail: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="page">
      <header className="page-head">
        <div><h1>{title}</h1><p>{detail}</p></div>
        {actions && <div className="page-actions">{actions}</div>}
      </header>
      {children}
    </section>
  );
}

export function Row({ title, detail, children }: { title: string; detail: ReactNode; children: ReactNode }) {
  return (
    <div className="row">
      <div className="row-copy"><strong>{title}</strong><span>{detail}</span></div>
      {children}
    </div>
  );
}

export function Switch({ on, label, onChange }: { on: boolean; label: string; onChange: (value: boolean) => void }) {
  return <button type="button" className={`switch ${on ? 'on' : ''}`} role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}><span /></button>;
}
