'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

export interface TerminalBlockProps {
  code: string;
  title?: string;
}

export function TerminalBlock({ code, title = 'SYS//TERMINAL' }: TerminalBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts.
    }
  };

  return (
    <div className="chamfer-sm my-5 overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-void)]">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 font-mono text-[11px] text-[var(--text-muted)] uppercase">
        <span className="text-[var(--accent-primary)]">{title}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1.5 text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'COPIED' : 'COPY'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
        <code>{code}</code>
      </pre>
    </div>
  );
}
