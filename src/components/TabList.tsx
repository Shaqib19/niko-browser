import { useState, type ReactNode } from 'react';
import { Tab } from './Tab';

interface TabListProps {
  tabs: NikoTab[]; activeTabId: string | null; splitTabId: string | null; vertical: boolean;
  onMenu: (tab: NikoTab, x: number, y: number) => void;
}

/** Renders tabs in order, putting a collapsible label before each run of a group. */
export function TabList({ tabs, activeTabId, splitTabId, vertical, onMenu }: TabListProps) {
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const items: ReactNode[] = [];
  tabs.forEach((tab, index) => {
    const group = tab.groupName;
    const folded = Boolean(group) && collapsed.includes(group);
    if (group && group !== tabs[index - 1]?.groupName) {
      items.push(
        <button key={`group-${tab.id}`} type="button" className={`group-label group-${tab.groupColor}`} aria-expanded={!folded}
          onClick={() => setCollapsed((names) => folded ? names.filter((name) => name !== group) : [...names, group])}>
          {group}{folded && <span>{tabs.filter((item) => item.groupName === group).length}</span>}
        </button>,
      );
    }
    // The active tab stays visible inside a collapsed group.
    if (!folded || tab.id === activeTabId) {
      items.push(<Tab key={tab.id} tab={tab} active={tab.id === activeTabId} inSplit={tab.id === splitTabId} onMenu={onMenu} />);
    }
  });
  return <div className={vertical ? 'tab-list vertical' : 'tab-list'} role="tablist" aria-label="Browser tabs" aria-orientation={vertical ? 'vertical' : 'horizontal'}>{items}</div>;
}
