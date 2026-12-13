'use strict';

const { contextBridge, ipcRenderer } = require('electron');

// Narrow capability bridge: no raw IPC, filesystem, Node.js, or shell access.
// Methods are explicitly exposed and every main-process handler validates origin.
const api = Object.freeze({
  getState: () => ipcRenderer.invoke('niko:get-state'),
  subscribe: (callback) => {
    if (typeof callback !== 'function') return () => {};
    const listener = (_event, state) => callback(state);
    ipcRenderer.on('niko:state', listener);
    return () => ipcRenderer.removeListener('niko:state', listener);
  },
  onFocusAddress: (callback) => {
    if (typeof callback !== 'function') return () => {};
    const listener = () => callback();
    ipcRenderer.on('niko:focus-address', listener);
    return () => ipcRenderer.removeListener('niko:focus-address', listener);
  },
  onOpenCommandPalette: (callback) => {
    if (typeof callback !== 'function') return () => {};
    const listener = () => callback();
    ipcRenderer.on('niko:open-command-palette', listener);
    return () => ipcRenderer.removeListener('niko:open-command-palette', listener);
  },
  onOpenShortcuts: (callback) => {
    if (typeof callback !== 'function') return () => {};
    const listener = () => callback();
    ipcRenderer.on('niko:open-shortcuts', listener);
    return () => ipcRenderer.removeListener('niko:open-shortcuts', listener);
  },
  onToggleVerticalTabs: (callback) => {
    if (typeof callback !== 'function') return () => {};
    const listener = () => callback();
    ipcRenderer.on('niko:toggle-vertical-tabs', listener);
    return () => ipcRenderer.removeListener('niko:toggle-vertical-tabs', listener);
  },
  onToggleAssistant: (callback) => {
    if (typeof callback !== 'function') return () => {};
    const listener = () => callback();
    ipcRenderer.on('niko:toggle-assistant', listener);
    return () => ipcRenderer.removeListener('niko:toggle-assistant', listener);
  },
  setLayout: (bounds) => ipcRenderer.invoke('niko:set-layout', bounds),
  setOverlay: (open) => ipcRenderer.invoke('niko:set-overlay', open),
  setSplitRatio: (ratio) => ipcRenderer.invoke('niko:set-split-ratio', ratio),
  removeHistoryItem: (id) => ipcRenderer.invoke('niko:remove-history', id),
  createTab: (options) => ipcRenderer.invoke('niko:create-tab', options ?? {}),
  closeTab: (id) => ipcRenderer.invoke('niko:close-tab', id),
  reopenClosedTab: () => ipcRenderer.invoke('niko:reopen-closed-tab'),
  showDownload: (id) => ipcRenderer.invoke('niko:show-download', id),
  activateTab: (id) => ipcRenderer.invoke('niko:activate-tab', id),
  reorderTabs: (draggedId, targetId) => ipcRenderer.invoke('niko:reorder-tabs', draggedId, targetId),
  updateTabGroup: (id, name, color) => ipcRenderer.invoke('niko:update-tab-group', id, name, color),
  navigate: (input) => ipcRenderer.invoke('niko:navigate', input),
  openPage: (page) => ipcRenderer.invoke('niko:open-page', page),
  returnToWeb: () => ipcRenderer.invoke('niko:return-to-web'),
  goBack: () => ipcRenderer.invoke('niko:go-back'),
  goForward: () => ipcRenderer.invoke('niko:go-forward'),
  reload: () => ipcRenderer.invoke('niko:reload'),
  stop: () => ipcRenderer.invoke('niko:stop'),
  toggleMute: () => ipcRenderer.invoke('niko:toggle-mute'),
  toggleBookmark: () => ipcRenderer.invoke('niko:toggle-bookmark'),
  removeBookmark: (id) => ipcRenderer.invoke('niko:remove-bookmark', id),
  importBookmarks: () => ipcRenderer.invoke('niko:import-bookmarks'),
  exportBookmarks: (format) => ipcRenderer.invoke('niko:export-bookmarks', format),
  clearHistory: () => ipcRenderer.invoke('niko:clear-history'),
  openHistoryItem: (url) => ipcRenderer.invoke('niko:open-history-item', url),
  cycleTab: (direction) => ipcRenderer.invoke('niko:cycle-tab', direction),
  setSetting: (key, value) => ipcRenderer.invoke('niko:set-setting', key, value),
  refreshFilterLists: () => ipcRenderer.invoke('niko:refresh-filter-lists'),
  clearBrowsingData: () => ipcRenderer.invoke('niko:clear-browsing-data'),
  saveAiConfig: (config) => ipcRenderer.invoke('niko:save-ai-config', config),
  clearAiConfig: () => ipcRenderer.invoke('niko:clear-ai-config'),
  summarizePage: () => ipcRenderer.invoke('niko:summarize-page'),
  askPage: (question) => ipcRenderer.invoke('niko:ask-page', question),
  compareTabs: () => ipcRenderer.invoke('niko:compare-tabs'),
  toggleSplit: () => ipcRenderer.invoke('niko:toggle-split'),
  setSplitTab: (id) => ipcRenderer.invoke('niko:set-split-tab', id),
});

contextBridge.exposeInMainWorld('niko', api);
