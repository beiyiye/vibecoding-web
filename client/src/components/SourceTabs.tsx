import type { HotSource } from '../types/hot';
import { SourceMark } from './SourceMark';

interface SourceTabsProps {
  sources: HotSource[];
  activeSourceId: string;
  onSelect: (sourceId: string) => void;
}

export function SourceTabs({ sources, activeSourceId, onSelect }: SourceTabsProps) {
  return (
    <div className="source-tabs" role="tablist" aria-label="来源">
      {sources.map((source) => (
        <button
          className={`tab ${source.id === activeSourceId ? 'active' : ''}`}
          type="button"
          role="tab"
          aria-selected={source.id === activeSourceId}
          key={source.id}
          onClick={() => onSelect(source.id)}
        >
          <SourceMark sourceId={source.id} label={source.name} mini />
          {source.name}
        </button>
      ))}
    </div>
  );
}
