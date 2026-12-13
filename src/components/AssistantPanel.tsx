import { useState } from 'react';
import type { useAssistant } from '../hooks/useAssistant';
import { IconButton } from './ui';

export function AssistantPanel({ assistant, configured, model, onWeb, onSettings, onClose }: {
  assistant: ReturnType<typeof useAssistant>; configured: boolean; model: string; onWeb: boolean; onSettings: () => void; onClose: () => void;
}) {
  const [question, setQuestion] = useState('');
  const { output, source, busy, error, run } = assistant;
  const ready = configured && onWeb && !busy;

  return (
    <aside className="assistant" aria-label="Niko AI">
      <header><h2>Niko AI</h2><IconButton icon="close" label="Close panel" onClick={onClose} /></header>
      <div className="assistant-body">
        {!configured && (
          <div className="notice-box">
            <p>Add a Gemini API key to use Niko AI. It is stored encrypted on this device.</p>
            <button type="button" className="button primary" onClick={onSettings}>Open settings</button>
          </div>
        )}
        {configured && !onWeb && <div className="notice-box"><p>Open a website to ask about it.</p></div>}
        <div className="assistant-actions">
          <button type="button" className="button" disabled={!ready} onClick={() => void run({ kind: 'summary' })}>Summarize page</button>
          <button type="button" className="button" disabled={!configured || busy} onClick={() => void run({ kind: 'compare' })}>Compare tabs</button>
        </div>
        <div aria-live="polite">
          {busy && <div className="skeleton" aria-label={`Waiting for ${model}`}><i /><i /><i /><i /></div>}
          {error && <p className="error-text" role="alert">{error}</p>}
          {output && <article className="answer"><small>{source}</small><div>{output}</div></article>}
        </div>
      </div>
      <form onSubmit={(event) => { event.preventDefault(); if (ready && question.trim()) { void run({ kind: 'ask', question }); setQuestion(''); } }}>
        <div className="assistant-ask">
          <input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask about this page" aria-label="Ask about this page" disabled={!configured || !onWeb} />
          <button type="submit" className="button primary" disabled={!ready || !question.trim()}>Ask</button>
        </div>
        <p>Page text is sent to Google’s Gemini API. Answers can be wrong.</p>
      </form>
    </aside>
  );
}
