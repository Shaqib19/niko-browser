import { useState } from 'react';
import { EmptyState, IconButton, Monogram, Page } from '../components/ui';
import { hostname } from '../lib/format';

export function BookmarksPage({ bookmarks, onOpen }: { bookmarks: NikoBookmark[]; onOpen: (url: string) => void }) {
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const needle = query.trim().toLowerCase();
  const shown = bookmarks.filter((item) => `${item.title} ${item.url}`.toLowerCase().includes(needle));

  const importFile = async () => {
    const result = await window.niko.importBookmarks();
    if (!result.cancelled) setMessage(result.ok ? `Imported ${result.added ?? 0}, skipped ${result.skipped ?? 0}.` : result.error || 'Import failed.');
  };
  const exportFile = async (format: 'json' | 'html') => {
    const result = await window.niko.exportBookmarks(format);
    if (!result.cancelled) setMessage(result.ok ? `Exported ${result.count ?? 0} bookmarks.` : result.error || 'Export failed.');
  };

  return (
    <Page title="Bookmarks" detail="Saved on this device."
      actions={<>
        <button type="button" className="button" onClick={() => void importFile()}>Import</button>
        <button type="button" className="button" disabled={!bookmarks.length} onClick={() => void exportFile('html')}>Export HTML</button>
        <button type="button" className="button" disabled={!bookmarks.length} onClick={() => void exportFile('json')}>Export JSON</button>
      </>}>
      {message && <p className="status-text" role="status">{message}</p>}
      {bookmarks.length > 0 && <input className="filter" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search bookmarks" aria-label="Search bookmarks" />}
      {!bookmarks.length ? <EmptyState icon="star" title="No bookmarks yet" detail="Press the star in the address bar, or import a file from another browser." />
        : !shown.length ? <EmptyState icon="search" title="No matches" detail="Try a different word or part of the address." />
        : (
          <div className="list">
            {shown.map((item) => (
              <div className="list-item" key={item.id}>
                <button type="button" className="list-open" onClick={() => onOpen(item.url)} title={item.url}>
                  <Monogram url={item.url} /><span>{item.title || hostname(item.url)}</span><small>{hostname(item.url)}</small>
                </button>
                <IconButton icon="close" label={`Remove ${item.title} bookmark`} onClick={() => void window.niko.removeBookmark(item.id)} />
              </div>
            ))}
          </div>
        )}
    </Page>
  );
}
