import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';

const FOCUSABLE = 'button:not(:disabled), input:not(:disabled), select:not(:disabled), [href], [tabindex="0"]';

/** Modal layer: traps focus, closes on Escape or outside click, restores focus. */
export function Overlay({ label, onClose, children, className = '', scrim = true, style }: {
  label: string; onClose: () => void; children: ReactNode; className?: string; scrim?: boolean; style?: React.CSSProperties;
}) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const target = panel.current?.querySelector<HTMLElement>('[data-autofocus]') ?? panel.current?.querySelector<HTMLElement>(FOCUSABLE);
    target?.focus();
    return () => previous?.focus();
  }, []);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') { event.stopPropagation(); onClose(); return; }
    const isMenu = className.includes('menu');
    const isArrow = isMenu && (event.key === 'ArrowDown' || event.key === 'ArrowUp');
    if (event.key !== 'Tab' && !isArrow) return;
    const items = [...(panel.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])];
    if (!items.length) return;
    event.preventDefault();
    const step = event.shiftKey || event.key === 'ArrowUp' ? -1 : 1;
    items[(items.indexOf(document.activeElement as HTMLElement) + step + items.length) % items.length].focus();
  };

  return (
    <div className={`overlay ${scrim ? 'scrim' : ''}`} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }} onContextMenu={(event) => event.preventDefault()}>
      <div ref={panel} className={`surface ${className}`} role="dialog" aria-modal="true" aria-label={label} style={style} onKeyDown={onKeyDown}>{children}</div>
    </div>
  );
}
