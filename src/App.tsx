import { useCallback, useEffect, useRef, useState } from 'react';
import { AssistantPanel } from './components/AssistantPanel';
import { CommandPalette, type Command } from './components/CommandPalette';
import { ConfirmDialog, GroupDialog, ShortcutsDialog } from './components/Dialogs';
import { Menu, type MenuItem } from './components/Menu';
import { Sidebar } from './components/Sidebar';
import { TabList } from './components/TabList';
import { Toolbar } from './components/Toolbar';
import { IconButton } from './components/ui';
import { useAssistant } from './hooks/useAssistant';
import { useContentBounds } from './hooks/useContentBounds';
import { useGlobalShortcuts } from './hooks/useGlobalShortcuts';
import { BookmarksPage } from './pages/BookmarksPage';
import { DownloadsPage } from './pages/DownloadsPage';
import { HistoryPage } from './pages/HistoryPage';
import { HomePage } from './pages/HomePage';
import { PerformancePage } from './pages/PerformancePage';
import { PrivacyPage } from './pages/PrivacyPage';
import { SettingsPage, type Theme } from './pages/SettingsPage';

type InternalPage = Exclude<NikoPage, 'web'>;
type Layer =
  | { type: 'palette' } | { type: 'shortcuts' }
  | { type: 'group'; tab: NikoTab }
  | { type: 'menu'; label: string; items: MenuItem[]; x: number; y: number }
  | { type: 'confirm'; title: string; detail: string; action: string; run: () => void };

const EMPTY_STATE: NikoBrowserState = {
  tabs: [], activeTabId: null, activeTab: null, bookmarks: [], history: [], downloads: [],
  settings: { trackingProtection: true, searchEngine: 'Google', restoreSession: true },
  aiConfigured: false, aiModel: 'gemini-3.8-flash', splitEnabled: false, splitTabId: null, splitRatio: 0.5,
  blockedRequestCount: 0, filterListDomainCount: 0, lastFilterUpdateAt: null, sessionRestoreEnabled: true,
  performance: { cpuPercent: 0, memoryMB: 0, processCount: 0, rendererCount: 0, sampledAt: Date.now() },
};

// Only harmless interface preferences live in localStorage.
function readPreference(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

export default function App() {
  const [browser, setBrowser] = useState(EMPTY_STATE);
  const [theme, setTheme] = useState<Theme>(() => (readPreference('niko-theme') === 'light' ? 'light' : 'dark'));
  const [vertical, setVertical] = useState(() => readPreference('niko-vertical-tabs') === 'true');
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [error, setError] = useState('');
  const [layer, setLayer] = useState<Layer | null>(null);
  const [frames, setFrames] = useState<NikoFrame[]>([]);
  const [layerReady, setLayerReady] = useState(false);
  const addressRef = useRef<HTMLInputElement>(null);
  const contentRef = useContentBounds();

  const tab = browser.activeTab;
  const page = tab?.page ?? 'home';
  const privateMode = Boolean(tab?.isPrivate);
  const assistant = useAssistant(privateMode);
  const layerOpen = layer !== null;

  useEffect(() => {
    const unsubscribe = window.niko.subscribe(setBrowser);
    window.niko.getState().then(setBrowser).catch(() => setError('Niko could not load its browser state.'));
    return unsubscribe;
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('niko-theme', theme); localStorage.setItem('niko-vertical-tabs', String(vertical)); } catch { /* preference only */ }
  }, [theme, vertical]);

  // Native page views draw above the interface, so swap them for stills while a layer is open.
  useEffect(() => {
    if (!layerOpen) return;
    let cancelled = false;
    window.niko.setOverlay(true)
      .then((images) => { if (!cancelled) { setFrames(images); setLayerReady(true); } })
      .catch(() => { if (!cancelled) setLayerReady(true); });
    return () => {
      cancelled = true;
      setLayerReady(false);
      setFrames([]);
      void window.niko.setOverlay(false);
    };
  }, [layerOpen]);

  const closeLayer = useCallback(() => setLayer(null), []);
  const openPage = useCallback((next: InternalPage) => { setError(''); void window.niko.openPage(next); }, []);
  const navigate = useCallback(async (value: string) => {
    setError('');
    const result = await window.niko.navigate(value);
    if (result.ok) addressRef.current?.blur();
    else setError(result.error || 'That address could not be opened.');
  }, []);

  const report = (result: { ok: boolean; error?: string }) => setError(result.ok ? '' : result.error || 'That did not work.');
  const focusAddress = useCallback(() => { setLayer(null); addressRef.current?.focus(); addressRef.current?.select(); }, []);
  const toggleAssistant = useCallback(() => setAssistantOpen((open) => !open), []);
  const toggleVertical = useCallback(() => setVertical((value) => !value), []);

  useGlobalShortcuts({
    activeTabId: browser.activeTabId,
    focusAddress,
    openPalette: useCallback(() => setLayer({ type: 'palette' }), []),
    openShortcuts: useCallback(() => setLayer({ type: 'shortcuts' }), []),
    openPage,
    toggleAssistant,
    toggleVertical,
  });

  const candidates = browser.tabs.filter((item) => item.id !== browser.activeTabId && item.page === 'web' && item.isPrivate === privateMode);

  const openSplitMenu = (x: number, y: number) => {
    const items: MenuItem[] = candidates.length
      ? candidates.map((item) => ({
          label: item.title, icon: item.id === browser.splitTabId ? 'split' : undefined,
          run: () => { void window.niko.setSplitTab(item.id).then(report); },
        }))
      : [{ label: 'Open a second website to split', disabled: true, run: () => {} }];
    if (browser.splitEnabled) {
      items.push(
        { separator: true },
        ...([[0.5, 'Equal panes'], [0.65, 'Wider left pane'], [0.35, 'Wider right pane']] as const).map(([ratio, label]) => ({
          label, hint: browser.splitRatio === ratio ? 'On' : undefined, run: () => { void window.niko.setSplitRatio(ratio); },
        })),
        { label: 'Swap panes', run: () => { if (browser.splitTabId) void window.niko.activateTab(browser.splitTabId); } },
        { label: 'Close split view', icon: 'close', run: () => { void window.niko.toggleSplit(); } },
      );
    }
    setLayer({ type: 'menu', label: 'Split view', items, x, y });
  };

  const openTabMenu = (target: NikoTab, x: number, y: number) => {
    const active = target.id === browser.activeTabId;
    const canSplit = !active && page === 'web' && target.page === 'web' && target.isPrivate === privateMode;
    setLayer({
      type: 'menu', label: 'Tab options', x, y,
      items: [
        { label: 'New tab', icon: 'plus', hint: 'Ctrl+T', run: () => { void window.niko.createTab(); } },
        { label: 'Open beside current tab', icon: 'split', disabled: !canSplit, run: () => { void window.niko.setSplitTab(target.id).then(report); } },
        { label: target.groupName ? 'Edit group' : 'Add to group', icon: 'folder', disabled: target.isPrivate, run: () => setLayer({ type: 'group', tab: target }) },
        { label: target.muted ? 'Unmute tab' : 'Mute tab', icon: 'volume', disabled: !active || target.page !== 'web', run: () => { void window.niko.toggleMute(); } },
        { separator: true },
        { label: 'Reopen closed tab', hint: 'Ctrl+Shift+T', run: () => { void window.niko.reopenClosedTab().then(report); } },
        { label: 'Close other tabs', disabled: browser.tabs.length < 2, run: () => { browser.tabs.filter((item) => item.id !== target.id).forEach((item) => void window.niko.closeTab(item.id)); } },
        { label: 'Close tab', icon: 'close', hint: 'Ctrl+W', danger: true, run: () => { void window.niko.closeTab(target.id); } },
      ],
    });
  };

  const commands: Command[] = [
    { id: 'new-tab', label: 'New tab', icon: 'plus', hint: 'Ctrl+T', run: () => { void window.niko.createTab(); } },
    { id: 'private-tab', label: 'New private tab', icon: 'private', hint: 'Ctrl+Shift+N', run: () => { void window.niko.createTab({ isPrivate: true }); } },
    { id: 'reopen', label: 'Reopen closed tab', icon: 'history', hint: 'Ctrl+Shift+T', run: () => { void window.niko.reopenClosedTab().then(report); } },
    { id: 'home', label: 'Home', icon: 'home', run: () => openPage('home') },
    { id: 'bookmarks', label: 'Bookmarks', icon: 'star', run: () => openPage('bookmarks') },
    { id: 'history', label: 'History', icon: 'history', hint: 'Ctrl+H', run: () => openPage('history') },
    { id: 'downloads', label: 'Downloads', icon: 'download', hint: 'Ctrl+J', run: () => openPage('downloads') },
    { id: 'assistant', label: assistantOpen ? 'Close Niko AI' : 'Open Niko AI', icon: 'assistant', hint: 'Ctrl+Shift+A', run: toggleAssistant },
    { id: 'vertical', label: vertical ? 'Use horizontal tabs' : 'Use vertical tabs', icon: 'sidebar', hint: 'Ctrl+Shift+B', run: toggleVertical },
    { id: 'theme', label: theme === 'dark' ? 'Use light theme' : 'Use dark theme', icon: 'theme', run: () => setTheme(theme === 'dark' ? 'light' : 'dark') },
    { id: 'privacy', label: 'Privacy', icon: 'shield', run: () => openPage('privacy') },
    { id: 'performance', label: 'Performance', icon: 'activity', run: () => openPage('performance') },
    { id: 'settings', label: 'Settings', icon: 'settings', run: () => openPage('settings') },
    { id: 'shortcuts', label: 'Keyboard shortcuts', icon: 'keyboard', hint: 'Ctrl+/', run: () => setLayer({ type: 'shortcuts' }) },
  ];

  const openMainMenu = (x: number, y: number) => {
    const skip = new Set(['reopen', 'assistant', 'downloads']);
    const items: MenuItem[] = [{ label: 'Search tabs and commands', icon: 'search', hint: 'Ctrl+K', run: () => setLayer({ type: 'palette' }) }];
    for (const command of commands.filter((item) => !skip.has(item.id))) {
      if (command.id === 'home' || command.id === 'vertical' || command.id === 'privacy') items.push({ separator: true });
      items.push({ label: command.label, icon: command.icon, hint: command.hint, run: command.run });
    }
    setLayer({ type: 'menu', label: 'Menu', items, x, y });
  };

  const confirmClearHistory = () => setLayer({ type: 'confirm', title: 'Clear history?', detail: 'This removes all saved browsing history. Bookmarks and site data stay.', action: 'Clear history', run: () => { void window.niko.clearHistory(); } });
  const confirmClearData = () => setLayer({ type: 'confirm', title: 'Clear browsing data?', detail: 'This removes history, cookies, cached files and website storage. You will be signed out of sites. Bookmarks stay.', action: 'Clear data', run: () => { void window.niko.clearBrowsingData(); } });

  return (
    <div className={`app ${vertical ? 'is-vertical' : ''} ${privateMode ? 'is-private' : ''}`}>
      <header className="chrome">
        {!vertical && (
          <div className="tab-strip">
            <TabList tabs={browser.tabs} activeTabId={browser.activeTabId} splitTabId={browser.splitEnabled ? browser.splitTabId : null} vertical={false} onMenu={openTabMenu} />
            <IconButton icon="plus" label="New tab" shortcut="Ctrl+T" onClick={() => void window.niko.createTab()} />
          </div>
        )}
        <Toolbar tab={tab} splitEnabled={browser.splitEnabled} addressRef={addressRef} assistantOpen={assistantOpen}
          downloading={browser.downloads.filter((item) => item.state === 'downloading').length}
          onNavigate={(value) => void navigate(value)} onSplit={openSplitMenu} onAssistant={toggleAssistant} onDownloads={() => openPage('downloads')} onMenu={openMainMenu} />
        {/* Notices live in the header so they push the page down instead of hiding behind it. */}
        {error && <div className="notice" role="alert"><span>{error}</span><IconButton icon="close" label="Dismiss" onClick={() => setError('')} /></div>}
        {tab?.loading && <div className="progress" aria-hidden="true" />}
      </header>

      <div className="workspace">
        {vertical && <Sidebar browser={browser} onMenu={openTabMenu} onOpenPage={openPage} />}
        <main className="content" ref={contentRef}>
          {tab?.crashed && (
            <div className="page">
              <div className="empty-state" role="alert"><strong>This page crashed</strong><p>Your other tabs are fine.</p><button type="button" className="button primary" onClick={() => void window.niko.reload()}>Reload page</button></div>
            </div>
          )}
          {page !== 'web' && (
            <div className="page-enter" key={`${tab?.id}-${page}`}>
              {page === 'home' && <HomePage browser={browser} privateMode={privateMode} onNavigate={(value) => void navigate(value)} onOpenPage={openPage} />}
              {page === 'history' && <HistoryPage history={browser.history} privateMode={privateMode} onOpen={(url) => void navigate(url)} onClear={confirmClearHistory} />}
              {page === 'bookmarks' && <BookmarksPage bookmarks={browser.bookmarks} onOpen={(url) => void navigate(url)} />}
              {page === 'downloads' && <DownloadsPage downloads={browser.downloads} />}
              {page === 'privacy' && <PrivacyPage browser={browser} onClearData={confirmClearData} />}
              {page === 'performance' && <PerformancePage browser={browser} />}
              {page === 'settings' && <SettingsPage browser={browser} theme={theme} verticalTabs={vertical} onTheme={setTheme} onVerticalTabs={setVertical} onPrivacy={() => openPage('privacy')} onShortcuts={() => setLayer({ type: 'shortcuts' })} />}
            </div>
          )}
        </main>
        {assistantOpen && <AssistantPanel assistant={assistant} configured={browser.aiConfigured} model={browser.aiModel} onWeb={page === 'web'} onSettings={() => openPage('settings')} onClose={toggleAssistant} />}
      </div>

      {layerReady && frames.map((frame) => <img key={`${frame.x}-${frame.y}`} className="frame" src={frame.dataUrl} alt="" style={{ left: frame.x, top: frame.y, width: frame.width, height: frame.height }} />)}
      {layerReady && layer?.type === 'palette' && <CommandPalette tabs={browser.tabs} bookmarks={browser.bookmarks} history={browser.history} commands={commands} onClose={closeLayer} />}
      {layerReady && layer?.type === 'shortcuts' && <ShortcutsDialog onClose={closeLayer} />}
      {layerReady && layer?.type === 'menu' && <Menu key={layer.label} label={layer.label} items={layer.items} x={layer.x} y={layer.y} onClose={closeLayer} />}
      {layerReady && layer?.type === 'confirm' && <ConfirmDialog title={layer.title} detail={layer.detail} action={layer.action} onConfirm={layer.run} onClose={closeLayer} />}
      {layerReady && layer?.type === 'group' && <GroupDialog tab={layer.tab} onClose={closeLayer} onSave={(name, color) => { closeLayer(); void window.niko.updateTabGroup(layer.tab.id, name, color).then(report); }} />}
    </div>
  );
}
