import { useEffect, useRef, useState } from 'react';

export type AssistantAction = { kind: 'summary' } | { kind: 'compare' } | { kind: 'ask'; question: string };

export function useAssistant(privateMode: boolean) {
  const [output, setOutput] = useState('');
  const [source, setSource] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const request = useRef(0);

  // Answers never carry across the normal/private boundary.
  useEffect(() => {
    request.current += 1;
    setOutput(''); setSource(''); setError(''); setBusy(false);
  }, [privateMode]);

  const run = async (action: AssistantAction) => {
    const id = ++request.current;
    setBusy(true); setError(''); setOutput('');
    try {
      const result = action.kind === 'summary' ? await window.niko.summarizePage()
        : action.kind === 'compare' ? await window.niko.compareTabs()
        : await window.niko.askPage(action.question);
      if (!result.ok || !result.text) throw new Error(result.error || 'Niko AI could not complete that request.');
      if (id !== request.current) return;
      setOutput(result.text);
      setSource(result.pageTitle || 'Current page');
    } catch (cause) {
      if (id !== request.current) return;
      // Electron prefixes errors thrown in the main process.
      setError(cause instanceof Error ? cause.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '') : 'Gemini could not be reached.');
    } finally {
      if (id === request.current) setBusy(false);
    }
  };

  return { output, source, busy, error, run };
}
