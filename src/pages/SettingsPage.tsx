import { useEffect, useState, type FormEvent } from 'react';
import { Page, Row, Switch } from '../components/ui';

export type Theme = 'dark' | 'light';

function AiSettings({ configured, savedModel }: { configured: boolean; savedModel: string }) {
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState(savedModel);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => { setModel(savedModel); }, [savedModel]);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true); setMessage('');
    try {
      const result = await window.niko.saveAiConfig({ apiKey, model });
      if (!result.ok) throw new Error(result.error);
      setApiKey('');
      setMessage('Saved. Your key is encrypted on this device.');
    } catch (cause) {
      setMessage(cause instanceof Error && cause.message ? cause.message : 'Could not save AI settings.');
    } finally { setBusy(false); }
  };
  const remove = async () => {
    setBusy(true);
    try { await window.niko.clearAiConfig(); setMessage('Saved key removed.'); }
    catch { setMessage('Could not remove the key.'); }
    finally { setBusy(false); }
  };

  return (
    <form className="ai-form" onSubmit={save}>
      <label className="field">Gemini model ID
        <input value={model} onChange={(event) => setModel(event.target.value)} pattern="[A-Za-z0-9.\-]{1,80}" required />
      </label>
      <label className="field">Gemini API key
        <span className="field-row">
          <input type={showKey ? 'text' : 'password'} value={apiKey} onChange={(event) => setApiKey(event.target.value)} autoComplete="off" placeholder={configured ? 'A key is saved. Enter a new one to replace it.' : 'Paste a key from Google AI Studio'} />
          <button type="button" className="button" onClick={() => setShowKey((value) => !value)}>{showKey ? 'Hide' : 'Show'}</button>
        </span>
      </label>
      <div className="form-actions">
        <span className="status-text" role="status">{message}</span>
        {configured && <button type="button" className="button danger" disabled={busy} onClick={() => void remove()}>Remove key</button>}
        <button type="submit" className="button primary" disabled={busy || (!apiKey.trim() && !configured)}>{busy ? 'Saving…' : 'Save AI settings'}</button>
      </div>
    </form>
  );
}

export function SettingsPage({ browser, theme, verticalTabs, onTheme, onVerticalTabs, onPrivacy, onShortcuts }: {
  browser: NikoBrowserState; theme: Theme; verticalTabs: boolean; onTheme: (theme: Theme) => void; onVerticalTabs: (value: boolean) => void; onPrivacy: () => void; onShortcuts: () => void;
}) {
  const { settings } = browser;
  return (
    <Page title="Settings" detail="Changes apply right away.">
      <h2>Appearance</h2>
      <Row title="Theme" detail="Colours of the browser interface.">
        <div className="segmented" role="group" aria-label="Theme">
          {(['dark', 'light'] as const).map((item) => <button key={item} type="button" aria-pressed={theme === item} onClick={() => onTheme(item)}>{item === 'dark' ? 'Dark' : 'Light'}</button>)}
        </div>
      </Row>
      <Row title="Vertical tabs" detail="List tabs in a sidebar."><Switch label="Vertical tabs" on={verticalTabs} onChange={onVerticalTabs} /></Row>
      <h2>Browsing</h2>
      <Row title="Search engine" detail="Used for words typed in the address bar.">
        <select value={settings.searchEngine} aria-label="Search engine" onChange={(event) => void window.niko.setSetting('searchEngine', event.target.value as NikoSettings['searchEngine'])}>
          <option>Google</option><option>DuckDuckGo</option><option>Bing</option>
        </select>
      </Row>
      <Row title="Restore tabs on start" detail="Private tabs are never restored."><Switch label="Restore tabs on start" on={settings.restoreSession} onChange={(value) => void window.niko.setSetting('restoreSession', value)} /></Row>
      <Row title="Privacy" detail="Tracker blocking, permissions and browsing data."><button type="button" className="button" onClick={onPrivacy}>Open privacy</button></Row>
      <Row title="Keyboard shortcuts" detail="Everything you can do without the mouse."><button type="button" className="button" onClick={onShortcuts}>View shortcuts</button></Row>
      <h2>Niko AI</h2>
      <AiSettings configured={browser.aiConfigured} savedModel={browser.aiModel} />
    </Page>
  );
}
