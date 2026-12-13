export {};

declare global {
  type NikoPage = 'home' | 'history' | 'bookmarks' | 'downloads' | 'settings' | 'privacy' | 'performance' | 'assistant' | 'web';
  type NikoSettingKey = 'trackingProtection' | 'searchEngine' | 'restoreSession';

  interface NikoTab {
    id: string;
    title: string;
    url: string;
    page: NikoPage;
    loading: boolean;
    canGoBack: boolean;
    canGoForward: boolean;
    isPrivate: boolean;
    isBookmarked: boolean;
    muted: boolean;
    favicon: string;
    crashed: boolean;
    groupName: string;
    groupColor: 'sage' | 'blue' | 'violet' | 'amber' | 'rose';
  }

  interface NikoBookmark { id: string; title: string; url: string; createdAt: number; }
  interface NikoHistoryItem { id: string; title: string; url: string; visitedAt: number; }
  interface NikoDownload {
    id: string;
    filename: string;
    receivedBytes: number;
    totalBytes: number;
    state: string;
    isPrivate: boolean;
    filePath?: string;
  }
  interface NikoSettings { trackingProtection: boolean; searchEngine: 'Google' | 'DuckDuckGo' | 'Bing'; restoreSession: boolean; }
  interface NikoPerformance { cpuPercent: number; memoryMB: number; processCount: number; rendererCount: number; sampledAt: number; }
  interface NikoOperationResult { ok: boolean; error?: string; text?: string; pageTitle?: string; pageUrl?: string; }

  interface NikoFrame { x: number; y: number; width: number; height: number; dataUrl: string; }

  interface NikoBrowserState {
    tabs: NikoTab[];
    activeTabId: string | null;
    activeTab: NikoTab | null;
    bookmarks: NikoBookmark[];
    history: NikoHistoryItem[];
    downloads: NikoDownload[];
    settings: NikoSettings;
    aiConfigured: boolean;
    aiModel: string;
    splitEnabled: boolean;
    splitTabId: string | null;
    splitRatio: number;
    blockedRequestCount: number;
    filterListDomainCount: number;
    lastFilterUpdateAt: number | null;
    sessionRestoreEnabled: boolean;
    performance: NikoPerformance;
  }

  interface NikoBridge {
    getState(): Promise<NikoBrowserState>;
    subscribe(callback: (state: NikoBrowserState) => void): () => void;
    onFocusAddress(callback: () => void): () => void;
    onOpenCommandPalette(callback: () => void): () => void;
    onOpenShortcuts(callback: () => void): () => void;
    onToggleVerticalTabs(callback: () => void): () => void;
    onToggleAssistant(callback: () => void): () => void;
    setLayout(bounds: { x: number; y: number; width: number; height: number }): Promise<void>;
    setOverlay(open: boolean): Promise<NikoFrame[]>;
    setSplitRatio(ratio: number): Promise<void>;
    removeHistoryItem(id: string): Promise<void>;
    createTab(options?: { isPrivate?: boolean }): Promise<void>;
    closeTab(id: string): Promise<void>;
    reopenClosedTab(): Promise<{ ok: boolean; error?: string }>;
    showDownload(id: string): Promise<{ ok: boolean; error?: string }>;
    activateTab(id: string): Promise<void>;
    reorderTabs(draggedId: string, targetId: string): Promise<{ ok: boolean }>;
    updateTabGroup(id: string, name: string, color?: NikoTab['groupColor']): Promise<{ ok: boolean; error?: string }>;
    navigate(input: string): Promise<{ ok: boolean; error?: string }>;
    openPage(page: Exclude<NikoPage, 'web'>): Promise<void>;
    returnToWeb(): Promise<{ ok: boolean; error?: string }>;
    goBack(): Promise<void>;
    goForward(): Promise<void>;
    reload(): Promise<void>;
    stop(): Promise<void>;
    toggleMute(): Promise<void>;
    toggleBookmark(): Promise<void>;
    removeBookmark(id: string): Promise<void>;
    importBookmarks(): Promise<{ ok: boolean; added?: number; skipped?: number; error?: string; cancelled?: boolean }>;
    exportBookmarks(format: 'json' | 'html'): Promise<{ ok: boolean; count?: number; error?: string; cancelled?: boolean }>;
    clearHistory(): Promise<void>;
    openHistoryItem(url: string): Promise<{ ok: boolean; error?: string }>;
    cycleTab(direction: number): Promise<void>;
    setSetting(key: NikoSettingKey, value: boolean | NikoSettings['searchEngine']): Promise<{ ok: boolean; error?: string }>;
    refreshFilterLists(): Promise<{ ok: boolean; domains: number; updatedAt: number | null; error?: string }>;
    clearBrowsingData(): Promise<{ ok: boolean }>;
    saveAiConfig(config: { apiKey?: string; model?: string }): Promise<{ ok: boolean; error?: string }>;
    clearAiConfig(): Promise<{ ok: boolean }>;
    summarizePage(): Promise<NikoOperationResult>;
    askPage(question: string): Promise<NikoOperationResult>;
    compareTabs(): Promise<NikoOperationResult>;
    toggleSplit(): Promise<{ ok: boolean; enabled?: boolean; error?: string }>;
    setSplitTab(id: string): Promise<{ ok: boolean; error?: string }>;
  }

  interface Window { niko: NikoBridge; }
}
