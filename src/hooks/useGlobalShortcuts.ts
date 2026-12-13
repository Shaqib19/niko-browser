import { useEffect } from 'react';

interface Actions {
  activeTabId: string | null;
  focusAddress: () => void;
  openPalette: () => void;
  openShortcuts: () => void;
  openPage: (page: 'history' | 'downloads') => void;
  toggleAssistant: () => void;
  toggleVertical: () => void;
}

/** Shortcuts for when the interface has focus; main.cjs handles them when a page does. */
export function useGlobalShortcuts({ activeTabId, focusAddress, openPalette, openShortcuts, openPage, toggleAssistant, toggleVertical }: Actions) {
  useEffect(() => {
    const offs = [
      window.niko.onFocusAddress(focusAddress),
      window.niko.onOpenCommandPalette(openPalette),
      window.niko.onOpenShortcuts(openShortcuts),
      window.niko.onToggleVerticalTabs(toggleVertical),
      window.niko.onToggleAssistant(toggleAssistant),
    ];
    return () => offs.forEach((off) => off());
  }, [focusAddress, openPalette, openShortcuts, toggleVertical, toggleAssistant]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        event.preventDefault();
        void (event.key === 'ArrowLeft' ? window.niko.goBack() : window.niko.goForward());
        return;
      }
      if (event.key === 'F5') { event.preventDefault(); void window.niko.reload(); return; }
      if (!event.ctrlKey && !event.metaKey) return;
      const shift = event.shiftKey;
      const actions: Record<string, (() => unknown) | undefined> = {
        l: focusAddress,
        k: openPalette,
        '/': openShortcuts,
        t: () => (shift ? window.niko.reopenClosedTab() : window.niko.createTab()),
        n: shift ? () => window.niko.createTab({ isPrivate: true }) : undefined,
        w: () => (activeTabId ? window.niko.closeTab(activeTabId) : undefined),
        r: () => window.niko.reload(),
        d: () => window.niko.toggleBookmark(),
        m: () => window.niko.toggleMute(),
        h: () => openPage('history'),
        j: () => openPage('downloads'),
        a: shift ? toggleAssistant : undefined,
        b: shift ? toggleVertical : undefined,
        tab: () => window.niko.cycleTab(shift ? -1 : 1),
      };
      const action = actions[event.key.toLowerCase()];
      if (!action) return;
      event.preventDefault();
      void action();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTabId, focusAddress, openPalette, openShortcuts, openPage, toggleAssistant, toggleVertical]);
}
