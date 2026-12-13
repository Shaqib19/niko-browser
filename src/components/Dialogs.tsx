import { useState } from 'react';
import { SHORTCUTS } from '../lib/shortcuts';
import { IconButton } from './ui';
import { Overlay } from './Overlay';

export function ConfirmDialog({ title, detail, action, onConfirm, onClose }: { title: string; detail: string; action: string; onConfirm: () => void; onClose: () => void }) {
  return (
    <Overlay label={title} onClose={onClose} className="dialog">
      <h2>{title}</h2>
      <p>{detail}</p>
      <div className="dialog-actions">
        <button type="button" className="button" data-autofocus onClick={onClose}>Cancel</button>
        <button type="button" className="button danger" onClick={() => { onClose(); onConfirm(); }}>{action}</button>
      </div>
    </Overlay>
  );
}

export function ShortcutsDialog({ onClose }: { onClose: () => void }) {
  return (
    <Overlay label="Keyboard shortcuts" onClose={onClose} className="dialog wide">
      <div className="dialog-head"><h2>Keyboard shortcuts</h2><IconButton icon="close" label="Close" onClick={onClose} /></div>
      <dl className="shortcut-list">
        {SHORTCUTS.map(([label, keys]) => <div key={label}><dt>{label}</dt><dd><kbd>{keys}</kbd></dd></div>)}
      </dl>
    </Overlay>
  );
}

const COLORS: NikoTab['groupColor'][] = ['sage', 'blue', 'violet', 'amber', 'rose'];

export function GroupDialog({ tab, onSave, onClose }: { tab: NikoTab; onSave: (name: string, color: NikoTab['groupColor']) => void; onClose: () => void }) {
  const [name, setName] = useState(tab.groupName);
  const [color, setColor] = useState(tab.groupColor);
  return (
    <Overlay label="Tab group" onClose={onClose} className="dialog">
      <form onSubmit={(event) => { event.preventDefault(); onSave(name.trim(), color); }}>
        <h2>Tab group</h2>
        <p>Tabs with the same group name sit under one label.</p>
        <label className="field">Group name
          <input data-autofocus value={name} onChange={(event) => setName(event.target.value)} maxLength={32} placeholder="Research" />
        </label>
        <div className="swatches" role="group" aria-label="Group colour">
          {COLORS.map((item) => <button key={item} type="button" className={`swatch group-${item}`} aria-label={item} aria-pressed={color === item} onClick={() => setColor(item)} />)}
        </div>
        <div className="dialog-actions">
          {tab.groupName && <button type="button" className="button ghost" onClick={() => onSave('', color)}>Remove from group</button>}
          <button type="button" className="button" onClick={onClose}>Cancel</button>
          <button type="submit" className="button primary" disabled={!name.trim()}>Save group</button>
        </div>
      </form>
    </Overlay>
  );
}
