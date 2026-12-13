import { useEffect, useRef, useState } from 'react';
import { hostname } from '../lib/format';
import { Icon, type IconName } from './Icon';
import { Overlay } from './Overlay';
import { Favicon, Monogram } from './ui';

export interface Command { id: string; label: string; icon: IconName; hint?: string; run: () => void; }

interface Result { id: string; group: string; title: string; detail: string; mark: React.ReactNode; hint?: string; run: () => void; }

export function CommandPalette({ tabs, bookmarks, history, commands, onClose }: {
  tabs: NikoTab[]; bookmarks: NikoBookmark[]; history: NikoHistoryItem[]; commands: Command[]; onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const needle = query.trim().toLowerCase();
  const matches = (text: string) => !needle || text.toLowerCase().includes(needle);
  const open = (url: string) => () => { void window.niko.openHistoryItem(url); };

  const results: Result[] = [
    ...tabs.filter((tab) => matches(`${tab.title} ${tab.url} ${tab.groupName}`)).slice(0, 8).map((tab) => ({
      id: tab.id, group: 'Open tabs', title: tab.title, detail: tab.url ? hostname(tab.url) : '', mark: <Favicon tab={tab} />, run: () => { void window.niko.activateTab(tab.id); },
    })),
    ...commands.filter((command) => matches(command.label)).map((command) => ({
      id: command.id, group: 'Actions', title: command.label, detail: '', mark: <Icon name={command.icon} />, hint: command.hint, run: command.run,
    })),
    // Saved and visited pages only appear once the user types something.
    ...(needle ? bookmarks.filter((item) => matches(`${item.title} ${item.url}`)).slice(0, 4).map((item) => ({
      id: `b-${item.id}`, group: 'Bookmarks', title: item.title, detail: hostname(item.url), mark: <Monogram url={item.url} />, run: open(item.url),
    })) : []),
    ...(needle ? history.filter((item) => matches(`${item.title} ${item.url}`)).slice(0, 4).map((item) => ({
      id: `h-${item.id}`, group: 'History', title: item.title, detail: hostname(item.url), mark: <Monogram url={item.url} />, run: open(item.url),
    })) : []),
    ...(needle ? [{ id: 'search', group: 'Web', title: `Search or open “${query.trim()}”`, detail: '', mark: <Icon name="search" />, run: () => { void window.niko.navigate(query); } }] : []),
  ];
  const current = Math.min(selected, Math.max(0, results.length - 1));
  const choose = (result: Result) => { onClose(); result.run(); };

  useEffect(() => { list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }, [current]);

  return (
    <Overlay label="Search tabs and commands" onClose={onClose} className="palette">
      <div className="palette-input">
        <Icon name="search" size={18} />
        <input data-autofocus value={query} placeholder="Search tabs, actions and pages" role="combobox" aria-expanded="true" aria-controls="palette-results" aria-activedescendant={results[current] ? `result-${results[current].id}` : undefined}
          onChange={(event) => { setQuery(event.target.value); setSelected(0); }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault();
              if (results.length) setSelected((current + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length);
            } else if (event.key === 'Enter' && results[current]) { event.preventDefault(); choose(results[current]); }
          }} />
        <kbd>Esc</kbd>
      </div>
      <div className="palette-results" id="palette-results" role="listbox" ref={list}>
        {results.map((result, index) => (
          <div key={result.id} role="presentation">
            {result.group !== results[index - 1]?.group && <h3>{result.group}</h3>}
            <button type="button" role="option" id={`result-${result.id}`} aria-selected={index === current} tabIndex={-1} onMouseMove={() => setSelected(index)} onClick={() => choose(result)}>
              {result.mark}<span className="palette-title">{result.title}</span><span className="palette-detail">{result.detail}</span>{result.hint && <kbd>{result.hint}</kbd>}
            </button>
          </div>
        ))}
      </div>
    </Overlay>
  );
}
