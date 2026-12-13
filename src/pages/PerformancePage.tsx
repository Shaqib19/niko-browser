import { Page, Row } from '../components/ui';
import { formatClock } from '../lib/format';

export function PerformancePage({ browser }: { browser: NikoBrowserState }) {
  const metrics = browser.performance;
  return (
    <Page title="Performance" detail="Approximate totals for all Niko processes, sampled every 4 seconds.">
      <dl className="stats">
        <div><dt>Memory</dt><dd>{metrics.memoryMB.toLocaleString()} MB</dd></div>
        <div><dt>CPU</dt><dd>{metrics.cpuPercent.toFixed(1)}%</dd></div>
        <div><dt>Open tabs</dt><dd>{browser.tabs.length}</dd></div>
      </dl>
      <Row title="Processes" detail="Reported by Electron."><span className="value">{metrics.processCount}</span></Row>
      <Row title="Renderer processes" detail="Pages and the browser interface."><span className="value">{metrics.rendererCount}</span></Row>
      <p className="footnote">Last sample at {formatClock(metrics.sampledAt)}. One reading on one machine is not a benchmark.</p>
    </Page>
  );
}
