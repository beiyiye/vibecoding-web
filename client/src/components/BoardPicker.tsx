import type { HotSource } from '../types/hot';
import { SourceMark } from './SourceMark';

interface BoardPickerProps {
  open: boolean;
  sources: HotSource[];
  selectedSourceIds: string[];
  onToggle: (sourceId: string) => void;
}

export function BoardPicker({ open, sources, selectedSourceIds, onToggle }: BoardPickerProps) {
  return (
    <div className={`custom-popover ${open ? 'open' : ''}`}>
      <p className="popover-title">选择要显示的来源，至少保留一个。</p>
      {sources.map((source) => (
        <label className="source-check" key={source.id}>
          <span className="source-check-left">
            <SourceMark sourceId={source.id} label={source.name} />
            <span>
              <span className="source-name">{source.name}</span>
              <span className="source-desc">{source.description}</span>
            </span>
          </span>
          <input
            type="checkbox"
            checked={selectedSourceIds.includes(source.id)}
            onChange={() => onToggle(source.id)}
          />
        </label>
      ))}
    </div>
  );
}
