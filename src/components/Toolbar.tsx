import { useEffect, useState, type MouseEvent, type RefObject } from 'react';
import { hostname } from '../lib/format';
import { Icon } from './Icon';
import { IconButton } from './ui';

export function Toolbar({ tab, splitEnabled, addressRef, assistantOpen, downloading, onNavigate, onSplit, onAssistant, onDownloads, onMenu }: {
  tab: NikoTab | null; splitEnabled: boolean; addressRef: RefObject<HTMLInputElement | null>; assistantOpen: boolean; downloading: number;
  onNavigate: (value: string) => void; onSplit: (x: number, y: number) => void; onAssistant: () => void; onDownloads: () => void; onMenu: (x: number, y: number) => void;
}) {
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const url = tab?.url ?? '';
  const onWeb = tab?.page === 'web';

  useEffect(() => { if (!focused) setValue(url); }, [tab?.id, url, focused]);
  // Select once the full address has replaced the short form.
  useEffect(() => { if (focused) addressRef.current?.select(); }, [focused, addressRef]);

  const below = (event: MouseEvent<HTMLElement>, open: (x: number, y: number) => void) => {
    const box = event.currentTarget.getBoundingClientRect();
    open(box.right - 272, box.bottom + 4);
  };
  const short = url.startsWith('https://') ? hostname(url) : url;

  return (
    <div className="toolbar">
      <IconButton icon="back" label="Back" shortcut="Alt+Left" disabled={!tab?.canGoBack} onClick={() => void window.niko.goBack()} />
      <IconButton icon="forward" label="Forward" shortcut="Alt+Right" disabled={!tab?.canGoForward} onClick={() => void window.niko.goForward()} />
      {tab?.loading
        ? <IconButton icon="close" label="Stop loading" onClick={() => void window.niko.stop()} />
        : <IconButton icon="reload" label="Reload" shortcut="Ctrl+R" disabled={!onWeb} onClick={() => void window.niko.reload()} />}
      <form className={`address ${tab?.isPrivate ? 'private' : ''}`} onSubmit={(event) => { event.preventDefault(); onNavigate(value); }}>
        <span className="address-icon" title={url.startsWith('http://') ? 'Connection is not encrypted' : undefined}>
          <Icon name={tab?.isPrivate ? 'private' : url.startsWith('https://') ? 'lock' : url ? 'globe' : 'search'} size={14} />
        </span>
        {url.startsWith('http://') && <span className="insecure">Not secure</span>}
        <input ref={addressRef} value={focused ? value : short} aria-label="Address and search" placeholder={tab?.isPrivate ? 'Search privately or enter an address' : 'Search or enter an address'} spellCheck={false}
          onChange={(event) => setValue(event.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          onKeyDown={(event) => { if (event.key === 'Escape') { setValue(url); event.currentTarget.blur(); } }} />
        {url && !tab?.isPrivate && <IconButton icon="star" className="address-star" label={tab?.isBookmarked ? 'Remove bookmark' : 'Bookmark this page'} shortcut="Ctrl+D" active={tab?.isBookmarked} aria-pressed={tab?.isBookmarked} onClick={() => void window.niko.toggleBookmark()} />}
      </form>
      {tab?.isPrivate && <span className="private-badge">Private</span>}
      {onWeb && <IconButton icon={tab.muted ? 'muted' : 'volume'} label={tab.muted ? 'Unmute tab' : 'Mute tab'} shortcut="Ctrl+M" active={tab.muted} onClick={() => void window.niko.toggleMute()} />}
      <IconButton icon="split" label="Split view" active={splitEnabled} disabled={!splitEnabled && !onWeb} onClick={(event) => below(event, onSplit)} />
      <span className="with-badge">
        <IconButton icon="download" label="Downloads" shortcut="Ctrl+J" onClick={onDownloads} />
        {downloading > 0 && <span className="badge" aria-label={`${downloading} in progress`}>{downloading}</span>}
      </span>
      <IconButton icon="assistant" label="Niko AI" shortcut="Ctrl+Shift+A" active={assistantOpen} aria-pressed={assistantOpen} onClick={onAssistant} />
      <IconButton icon="menu" label="Menu" aria-haspopup="dialog" onClick={(event) => below(event, onMenu)} />
    </div>
  );
}
