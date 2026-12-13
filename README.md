# Niko Browser

Niko is a Windows-first Chromium desktop browser project built with Electron, React, TypeScript and Vite. It is designed as a serious software-engineering portfolio application: real web rendering, isolated website processes, browser sessions, encrypted local state, privacy controls, productivity features, optional AI assistance and a deliberately restrained user interface.

> **Important:** Niko is a Chromium-powered browser application, not a new rendering engine. It is not a security-audited replacement for Chrome, Edge, Firefox or Brave. It should be treated as a learning/portfolio project until broader compatibility, security and release testing are complete.

## Product and interface principles

Niko's interface uses a calm graphite-and-sage palette, compact controls, readable typography, clear spacing and subtle animation. Everyday navigation stays visible. Secondary tools remain in the main menu, command palette or dedicated pages rather than filling the toolbar with buttons. The UI respects `prefers-reduced-motion`, supports dark and light themes, and provides keyboard access for common browser operations.

## Feature inventory

### Browsing
- Chromium website rendering through Electron `WebContentsView`.
- Multiple tabs, address/search navigation, back/forward, reload/stop and per-tab audio mute.
- Custom favicons when a page publishes one; a simple fallback mark is used when it does not.
- Drag-and-drop tab reordering.
- Named, color-coded tab groups. Right-click a normal tab to add, rename or remove its group.
- Command palette for tabs, actions, bookmarks and history, with arrow-key selection (`Ctrl+K`).
- Niko AI side panel beside the page (`Ctrl+Shift+A`), history (`Ctrl+H`) and downloads (`Ctrl+J`).
- Tab menu with split, group, mute and close actions; collapsible tab groups; middle-click to close.
- Split view with swappable panes and three width presets.
- Reopen recently closed normal tabs (`Ctrl+Shift+T`).
- Optional vertical tab sidebar (`Ctrl+Shift+B`).
- Split-screen view for two already-open website tabs in the same browsing mode.
- HTTP/HTTPS address navigation and configurable Google, DuckDuckGo or Bing search.

### Personal workspace
- Bookmarks and browsing history saved locally.
- Bookmark import from Netscape-format HTML or JSON.
- Bookmark export to Netscape-format HTML or JSON.
- Download manager with a Save As prompt, progress display and Show in folder action. Downloads are never automatically opened.
- Recently visited links on the start page.
- Dark and light themes.
- Keyboard shortcut reference (`Ctrl+/`).
- Session restoration for up to 30 normal tabs. Private tabs are excluded from session persistence. The restore preference can be disabled in Settings.
- Renderer crash notification with a reload action. A previously saved normal browsing session can be restored after an application restart.

### Niko AI (optional)
- Uses the Google Gemini Developer API from the Electron main process.
- Summarizes the current webpage.
- Answers questions grounded in the current webpage.
- Compares up to three open pages in the same normal/private browsing mode.
- Extracts readable page text using a fixed script and caps prompt context length.
- Treats extracted webpage text as untrusted content in the model instruction.
- The user configures the API key and model ID in Settings. The API key is encrypted using Electron `safeStorage` and is not included in the React bundle or made available to remote websites.

**AI privacy note:** When an AI action is explicitly invoked, extracted webpage text is sent to Google's Gemini API. Do not use the feature on sensitive pages unless you are comfortable disclosing that text to Google. Model identifiers and availability can change; the model field is editable.

### Privacy and security controls
- Remote website renderers have no Niko preload script, Node.js integration or application IPC bridge.
- Remote website renderers use `sandbox: true`, `contextIsolation: true`, `webSecurity: true`, and disable insecure content.
- The trusted Niko UI receives a narrow preload API. It does not receive raw `ipcRenderer`, filesystem access, Node.js APIs or a generic IPC method.
- Every application IPC handler validates the sender WebContents and trusted Niko UI origin.
- Website navigation and redirects are restricted to HTTP and HTTPS. Dangerous schemes such as `file:`, `javascript:`, `data:` and custom protocols are not opened as browser destinations.
- Pop-ups are handled as new Niko tabs only when the destination is HTTP(S); other destinations are denied.
- Website permissions are denied by default. A native prompt can allow a permission for the current in-memory browser session only.
- Private tabs use a distinct non-persistent Chromium session and are excluded from history, bookmarks and session restoration. Private-tab downloads are shown only while the private browsing mode is active.
- Bookmarks, history and restorable session data are stored in an encrypted file using Electron `safeStorage` with the operating system's encryption provider. If OS-backed encryption is unavailable, Niko does not silently write this data in plaintext.
- Gemini credentials are stored in a separate encrypted file.
- Clear browsing data clears history, cache, cookies and website storage while retaining bookmarks.

### Privacy dashboard and request filtering
- A built-in starter domain list is active on first launch.
- Niko can download EasyList and EasyPrivacy and extracts only supported simple hostname-anchored rules such as `||tracker.example^`.
- The request filter blocks matching third-party requests, not main-frame navigation or first-party requests.
- Filter downloads have timeouts and strict byte limits.
- Niko shows blocked-request count and supported domain-rule count.

**Filter limitation:** This is not a full Adblock Plus/uBlock Origin filter engine. Niko does not execute arbitrary filter-list regular expressions, cosmetic rules, scriptlets, redirect rules or every exception syntax. Some ads/trackers will not be blocked, and false positives are possible. This implementation intentionally supports a restricted subset rather than running a complex filter grammar inside the browser application.

### Performance view
- Samples Electron application process metrics every four seconds.
- Displays approximate combined process working-set memory, CPU activity, process count and renderer count.
- Metrics are intended for local exploration and repeatable comparisons, not as universal performance claims.

## Interface code

- `src/App.tsx` connects state, layers and layout; `src/components/`, `src/pages/`, `src/hooks/` and `src/styles/` hold the parts.
- Website views are native layers drawn above the interface. While a menu or dialog is open, Niko shows a still image of the page and hides the live view.
- `electron/layout-policy.cjs` holds the tested layout and tab-order helpers.

## Technology stack and what each part does

| Technology | Role in Niko |
|---|---|
| Electron | Desktop window, native dialogs, IPC, browser sessions, downloads and secure storage |
| Chromium | Website rendering, JavaScript engine and web platform implementation bundled with Electron |
| React | Browser interface: tabs, toolbar, start page, history, bookmarks, settings and AI panel |
| TypeScript | Typed React state and the explicit Niko preload bridge contract |
| Node.js | Main-process runtime and secure local application operations |
| Vite | Frontend development server and production bundler |
| SQLite | Not used in this build; browser data is kept in an encrypted JSON payload to avoid an extra native dependency |
| Electron `safeStorage` | OS-backed encryption for browser data and Gemini credentials |

The application deliberately does not implement its own HTML/CSS/JavaScript rendering engine. Electron supplies Chromium. Niko builds the browser chrome and browser-management layer around Chromium's website-rendering views.

## Project structure

```text
Niko-Browser/
├── .vscode/
│   └── extensions.json
├── assets/
│   ├── icon.ico
│   └── icon.png
├── electron/
│   ├── main.cjs                 # Browser lifecycle, sessions, tabs, IPC and security controls
│   ├── preload.cjs              # Narrow, explicit and context-isolated bridge
│   ├── browser-policy.cjs        # URL, filename and tracker-filter policy helpers
│   └── bookmark-policy.cjs       # Safe bookmark import/export parsing and validation
├── scripts/
│   └── setup-windows.ps1         # Node/npm check and dependency installation helper
├── src/
│   ├── App.tsx                   # Main React browser UI and components
│   ├── main.tsx                  # React entry point
│   ├── components/, pages/       # Interface parts
│   ├── hooks/, lib/              # State and helpers
│   ├── styles/                   # Themes, layout and animations
│   └── types.d.ts                # Typed browser state and IPC bridge contract
├── tests/
│   ├── browser-policy.test.cjs
│   └── bookmark-policy.test.cjs
├── index.html                    # Local app entry and restrictive Content Security Policy
├── package.json
├── QUICK-START.txt
├── tsconfig.json
└── vite.config.ts
```

## Windows setup in VS Code

Requirements:
- Windows 10 or Windows 11, x64.
- Node.js 22.12+ and npm 10+ (Node.js 24 LTS recommended).
- VS Code.
- Internet access for dependency installation, optional filter-list updates and Gemini AI.

**The ZIP has `package.json` at its root.** After extracting it, open PowerShell in the exact folder containing `package.json`.

```powershell
node -v
npm -v
npm install
code .
npm run dev
```

`npm run dev` starts Vite on `127.0.0.1:5173` and launches the Electron desktop window after the local server responds. Do not open the Vite URL in a separate Chrome window as a replacement for Niko.

An optional Windows helper performs the Node/npm check and runs the install:

```powershell
npm run setup:windows
```

### Checks and tests

```powershell
npm run check:electron
npm test
npm run check
npm run build
```

Or run the full local check sequence:

```powershell
npm run check:all
```

### Windows installer

```powershell
npm run dist:win
```

The NSIS installer is written to `release/`. This source package does not include a prebuilt installer. The installer must be built on a machine with dependencies installed; code signing is not configured.

## Configure Gemini AI

1. Create a Gemini API key through Google AI Studio.
2. Start Niko and open **More → Settings**.
3. Paste the key, confirm the model ID, and select **Save AI settings**.
4. Open **Niko AI** to summarize, ask questions or compare tabs.

The key is sent from the trusted Niko UI to the Electron main process through a dedicated IPC method, encrypted with `safeStorage`, and used for Gemini requests in the main process. It is not stored in renderer `localStorage`, included in frontend source or exposed to the websites being browsed. The key remains accessible to the same signed-in Windows user and to malware running as that user; OS-backed app encryption is not a defence against a compromised account.

## Architecture overview

```text
Trusted Niko UI (React renderer, niko://app or local Vite origin)
       │
       │ explicit methods only
       ▼
Context-isolated preload bridge
       │
       │ sender/origin-validated IPC
       ▼
Electron main process
       ├── WebContentsView tabs ──► Sandboxed Chromium website renderers
       ├── Session and permission policy
       ├── Navigation and pop-up policy
       ├── Download prompts and safe file reveal
       ├── Encrypted bookmarks, history and session snapshot
       ├── Encrypted Gemini credentials and optional API requests
       ├── Third-party hostname filtering
       └── Process metrics and crash-state reporting
```

The trusted Niko interface and remote websites are separate renderer contexts. Remote websites do not receive the Niko preload bridge. The Electron main process owns privileged operations. The React interface can only request operations intentionally exposed by `preload.cjs`; each IPC handler validates that the sender is the expected trusted application window and origin.

## Security model and limitations

Niko follows Electron's security guidance with context isolation, sandboxed website renderers, web security, no Node integration for remote content, a narrow preload bridge, navigation restrictions and permission handling. These protections reduce attack surface; they do not make the browser or operating system immune to compromise.

- Someone with administrator access, malware running as the same Windows user, or access to an already-unlocked Windows account may be able to inspect or control local app data. Lock the computer with `Win + L` and use separate Windows accounts for other people.
- Chromium/Electron vulnerabilities may still exist. Keep Electron patched and never disable Chromium security features to work around site issues.
- Website permissions are conservative and may prevent sites using camera, microphone, location, notifications or screen capture from working until explicitly allowed for the current in-memory session.
- Private mode does not make a user anonymous to websites, accounts, internet providers, employers or local networks. Files explicitly saved from private tabs remain on disk at the chosen location.
- Niko never automatically opens downloads, but saved files can still be malicious. Scan files and do not run unknown executables.
- The AI feature sends extracted webpage text to Google's Gemini API when invoked.
- The built-in tracker blocker supports a subset of hostname rules; it is not a comprehensive ad-blocking engine.
- Niko has not undergone an independent penetration test, formal third-party threat-model review, code signing or broad end-to-end compatibility suite.

## Interview explanation

A concise, accurate explanation:

> “I built Niko as a Chromium-powered desktop browser using Electron, React and TypeScript. Electron's main process owns browser windows, WebContentsView instances, sessions, navigation policy, downloads and encrypted app data. The React browser interface is isolated from remote website content and communicates with the main process through an explicit context-isolated preload bridge with sender validation. I implemented multi-tab browsing, drag-and-drop tab ordering, named tab groups, split view, session restoration that excludes private tabs, bookmark import/export, privacy controls, a restricted third-party filter, an optional Gemini page assistant and process telemetry.”


## References

- [Electron security guide](https://www.electronjs.org/docs/latest/tutorial/security)
- [Electron WebContentsView API](https://www.electronjs.org/docs/latest/api/web-contents-view)
- [Electron safeStorage API](https://www.electronjs.org/docs/latest/api/safe-storage)
- [Electron WebRequest API](https://www.electronjs.org/docs/latest/api/web-request)
- [EasyList project](https://github.com/easylist/easylist)
- [Google Gemini API documentation](https://ai.google.dev/gemini-api/docs)

---

Project: Niko Browser  
Desktop target: Windows x64 first  
License: MIT  
