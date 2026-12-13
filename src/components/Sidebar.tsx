import { Icon, type IconName } from './Icon';
import { TabList } from './TabList';

export function Sidebar({ browser, onMenu, onOpenPage }: {
  browser: NikoBrowserState; onMenu: (tab: NikoTab, x: number, y: number) => void; onOpenPage: (page: Exclude<NikoPage, 'web'>) => void;
}) {
  const links: [Exclude<NikoPage, 'web'>, IconName, string][] = [['bookmarks', 'star', 'Bookmarks'], ['history', 'history', 'History'], ['downloads', 'download', 'Downloads']];
  return (
    <aside className="sidebar">
      <button type="button" className="sidebar-new" onClick={() => void window.niko.createTab()}><Icon name="plus" />New tab</button>
      <TabList tabs={browser.tabs} activeTabId={browser.activeTabId} splitTabId={browser.splitEnabled ? browser.splitTabId : null} vertical onMenu={onMenu} />
      <nav className="sidebar-nav" aria-label="Library">
        {links.map(([page, icon, label]) => (
          <button key={page} type="button" className={browser.activeTab?.page === page ? 'active' : ''} onClick={() => onOpenPage(page)} title={label} aria-label={label}><Icon name={icon} /></button>
        ))}
      </nav>
    </aside>
  );
}
