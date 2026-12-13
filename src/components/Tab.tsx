import { useState, type DragEvent, type MouseEvent } from 'react';
import { Icon } from './Icon';
import { Favicon } from './ui';

const DRAG_TYPE = 'application/x-niko-tab';

export interface TabProps {
  tab: NikoTab; active: boolean; inSplit: boolean;
  onMenu: (tab: NikoTab, x: number, y: number) => void;
}

export function Tab({ tab, active, inSplit, onMenu }: TabProps) {
  const [over, setOver] = useState(false);
  const activate = () => { void window.niko.activateTab(tab.id); };
  const close = () => { void window.niko.closeTab(tab.id); };
  const openMenu = (event: MouseEvent) => { event.preventDefault(); onMenu(tab, event.clientX, event.clientY); };
  const drop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    const dragged = event.dataTransfer.getData(DRAG_TYPE);
    if (dragged) void window.niko.reorderTabs(dragged, tab.id);
  };

  return (
    <div
      className={`tab ${active ? 'active' : ''} ${inSplit ? 'in-split' : ''} ${over ? 'drop-target' : ''} ${tab.isPrivate ? 'is-private' : ''} ${tab.groupName ? `grouped group-${tab.groupColor}` : ''}`}
      draggable
      onDragStart={(event) => { event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData(DRAG_TYPE, tab.id); }}
      onDragOver={(event) => { if (event.dataTransfer.types.includes(DRAG_TYPE)) { event.preventDefault(); setOver(true); } }}
      onDragLeave={() => setOver(false)}
      onDrop={drop}
      onContextMenu={openMenu}
      onAuxClick={(event) => { if (event.button === 1) close(); }}
    >
      <button type="button" role="tab" aria-selected={active} className="tab-main" onClick={activate} title={tab.url || tab.title}
        onKeyDown={(event) => {
          if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
            event.preventDefault();
            const box = event.currentTarget.getBoundingClientRect();
            onMenu(tab, box.left, box.bottom);
          }
        }}>
        <Favicon tab={tab} />
        <span className="tab-title">{tab.title || 'New tab'}</span>
      </button>
      {tab.muted && <span className="tab-state" title="Muted"><Icon name="muted" size={13} /></span>}
      <button type="button" className="tab-close" aria-label={`Close ${tab.title}`} title="Close tab (Ctrl+W)" onClick={close}><Icon name="close" size={12} /></button>
    </div>
  );
}
