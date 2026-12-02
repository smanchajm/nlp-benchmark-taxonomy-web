/** Copies a plain-text citation and says so, politely, to screen readers. */
import { useState } from 'react';

type CopyStatus = 'idle' | 'copied' | 'failed';

const LABELS: Record<CopyStatus, string> = {
  idle: 'Copy citation',
  copied: 'Citation copied',
  failed: 'Copy failed',
};

export default function CopyCitationButton({ citation }: { citation: string }) {
  const [status, setStatus] = useState<CopyStatus>('idle');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(citation);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  };

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-cd-accent underline-offset-2 hover:underline"
    >
      <span aria-live="polite">{LABELS[status]}</span>
    </button>
  );
}
