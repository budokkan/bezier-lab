import type { ReactNode } from 'react';

interface CollapsiblePanelProps {
  id: string;
  title: string;
  eyebrow: string;
  expanded: boolean;
  onToggle: () => void;
  children: ReactNode;
}

export default function CollapsiblePanel({ id, title, eyebrow, expanded, onToggle, children }: CollapsiblePanelProps) {
  return (
    <section className="collapsible-panel">
      <h2 className="visually-hidden" id={`${id}-heading`}>{title}</h2>
      <button
        className="collapsible-trigger"
        type="button"
        aria-expanded={expanded}
        aria-controls={`${id}-content`}
        onClick={onToggle}
      >
        <span><span className="eyebrow">{eyebrow}</span><strong>{title}</strong></span>
        <span className="collapsible-icon" aria-hidden="true">{expanded ? '−' : '+'}</span>
      </button>
      <div id={`${id}-content`} className="collapsible-content" hidden={!expanded}>
        {children}
      </div>
    </section>
  );
}
