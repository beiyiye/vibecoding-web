interface SourceMarkProps {
  sourceId: string;
  label: string;
  mini?: boolean;
}

export function SourceMark({ sourceId, label, mini = false }: SourceMarkProps) {
  return <span className={`source-mark ${mini ? 'mini-source' : ''} ${sourceId}`}>{getMark(sourceId, label)}</span>;
}

function getMark(sourceId: string, label: string) {
  if (sourceId === 'douyin') return '抖';
  if (sourceId === 'bilibili') return 'B';
  if (sourceId === 'youtube') return 'YT';
  return label.slice(0, 1);
}
