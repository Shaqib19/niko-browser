import { useState } from 'react';
import { EmptyState, IconButton, Monogram, Page } from '../components/ui';
import { dayLabel, formatClock, hostname } from '../lib/format';

export function HistoryPage({ history, privateMode, onOpen, onClear }: {
  history: NikoHistoryItem[]; privateMode: boolean; onOpen: (url: string) => void; onClear: () => void;
}) {
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  const shown = history.filter((item) => `${item.title} ${item.url}`.toLowerCase().includes(needle));
  return (
    <Page title="History" detail="Your 300 most recent pages from normal tabs."
      actions={<button type="button" className="button" disabled={!history.length} onClick={onClear}>Clear history</button>}>
      {history.length > 0 && <input className="filter" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search history" aria-label="Search history" />}
      {privateMode ? <EmptyState icon="private" title="History is hidden in private tabs" detail="Switch to a normal tab to see it." />
        : !history.length ? <EmptyState icon="history" title="No history yet" detail="Pages you visit in normal tabs appear here." />
        : !shown.length ? <EmptyState icon="search" title="No matches" detail="Try a different word or part of the address." />
        : (
          <div className="list">
            {shown.map((item, index) => {
              const day = dayLabel(item.visitedAt);
              return (
                <div key={item.id}>
                  {(index === 0 || day !== dayLabel(shown[index - 1].visitedAt)) && <h2>{day}</h2>}
                  <div className="list-item">
                    <button type="button" className="list-open" onClick={() => onOpen(item.url)} title={item.url}>
                      <Monogram url={item.url} /><span>{item.title || hostname(item.url)}</span><small>{hostname(item.url)}</small><time>{formatClock(item.visitedAt)}</time>
                    </button>
                    <IconButton icon="close" label={`Remove ${item.title} from history`} onClick={() => void window.niko.removeHistoryItem(item.id)} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
    </Page>
  );
}
