import { Icon } from '../components/Icon';
import { EmptyState, Page } from '../components/ui';
import { formatBytes } from '../lib/format';

const STATES: Record<string, string> = { completed: 'Done', cancelled: 'Cancelled', interrupted: 'Interrupted', failed: 'Failed', downloading: 'Downloading', 'waiting for location': 'Waiting for a save location' };

export function DownloadsPage({ downloads }: { downloads: NikoDownload[] }) {
  return (
    <Page title="Downloads" detail="Niko asks where to save each file and never opens it for you. This list clears when you quit.">
      {!downloads.length ? <EmptyState icon="download" title="No downloads this session" detail="Files you download appear here with their progress." />
        : (
          <div className="list">
            {downloads.map((item) => {
              const percent = item.totalBytes > 0 ? Math.min(100, Math.round((item.receivedBytes / item.totalBytes) * 100)) : 0;
              return (
                <div className="download" key={item.id}>
                  <Icon name="download" size={18} />
                  <div>
                    <strong>{item.filename}</strong>
                    <small>{STATES[item.state] ?? item.state}{item.totalBytes > 0 && `, ${formatBytes(item.receivedBytes)} of ${formatBytes(item.totalBytes)}`}{item.isPrivate && ', private'}</small>
                    {item.state === 'downloading' && <progress max={100} value={item.totalBytes > 0 ? percent : undefined} aria-label={`${item.filename} progress`} />}
                  </div>
                  {item.state === 'completed' && item.filePath && <button type="button" className="button" onClick={() => void window.niko.showDownload(item.id)}><Icon name="folder" />Show in folder</button>}
                </div>
              );
            })}
          </div>
        )}
    </Page>
  );
}
