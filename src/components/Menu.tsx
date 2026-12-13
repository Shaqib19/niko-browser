import { Icon, type IconName } from './Icon';
import { Overlay } from './Overlay';

export type MenuItem =
  | { separator: true }
  | { separator?: false; label: string; icon?: IconName; hint?: string; disabled?: boolean; danger?: boolean; run: () => void };

export function Menu({ label, items, x, y, onClose }: { label: string; items: MenuItem[]; x: number; y: number; onClose: () => void }) {
  const height = items.reduce((sum, item) => sum + (item.separator ? 9 : 32), 12);
  const style = {
    left: Math.max(8, Math.min(x, window.innerWidth - 280)),
    top: Math.max(8, Math.min(y, window.innerHeight - height - 8)),
  };
  return (
    <Overlay label={label} onClose={onClose} className="menu" scrim={false} style={style}>
      {items.map((item, index) => item.separator
        ? <hr key={index} />
        : (
          <button key={item.label} type="button" className={item.danger ? 'danger' : ''} disabled={item.disabled} onClick={() => { onClose(); item.run(); }}>
            {item.icon ? <Icon name={item.icon} size={15} /> : <span className="menu-gap" />}
            <span>{item.label}</span>
            {item.hint && <kbd>{item.hint}</kbd>}
          </button>
        ))}
    </Overlay>
  );
}
