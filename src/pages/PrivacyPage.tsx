import { useState } from 'react';
import { Page, Row, Switch } from '../components/ui';
import { formatDateTime } from '../lib/format';

export function PrivacyPage({ browser, onClearData }: { browser: NikoBrowserState; onClearData: () => void }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const update = async () => {
    setBusy(true); setMessage('');
    try {
      const result = await window.niko.refreshFilterLists();
      setMessage(result.ok ? 'Lists updated.' : `Some lists could not be reached. ${result.error ?? ''}`);
    } catch { setMessage('Could not update filter lists.'); }
    finally { setBusy(false); }
  };

  return (
    <Page title="Privacy" detail="These protections reduce common tracking. They don’t make you anonymous.">
      <dl className="stats">
        <div><dt>Requests blocked since start</dt><dd>{browser.blockedRequestCount.toLocaleString()}</dd></div>
        <div><dt>Domain rules loaded</dt><dd>{browser.filterListDomainCount.toLocaleString()}</dd></div>
      </dl>
      <Row title="Block trackers and ads" detail="Stops third-party requests to listed domains.">
        <Switch label="Block trackers and ads" on={browser.settings.trackingProtection} onChange={(value) => void window.niko.setSetting('trackingProtection', value)} />
      </Row>
      <Row title="Filter lists" detail={message || (browser.lastFilterUpdateAt ? `Updated ${formatDateTime(browser.lastFilterUpdateAt)}` : 'Using built-in rules until an update succeeds.')}>
        <button type="button" className="button" disabled={busy} onClick={() => void update()}>{busy ? 'Updating…' : 'Update lists'}</button>
      </Row>
      <Row title="Website permissions" detail="Camera, microphone, location and others are blocked until you allow them for the session."><span className="value">Ask first</span></Row>
      <Row title="Private tabs" detail="Use a memory-only session, left out of history, bookmarks and restore."><span className="value">Memory only</span></Row>
      <Row title="Clear browsing data" detail="Removes history, cookies, cache and site storage. Keeps bookmarks.">
        <button type="button" className="button danger" onClick={onClearData}>Clear data</button>
      </Row>
      <p className="footnote">Only simple domain rules from EasyList and EasyPrivacy are applied. Cosmetic rules, scriptlets and first-party requests are not filtered. Sandboxing and a narrow bridge reduce risk but can’t guarantee safety.</p>
    </Page>
  );
}
