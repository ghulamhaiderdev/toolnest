import { useId, useState } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from './Icon';

interface Props {
  accept: string;
  multiple?: boolean;
  disabled?: boolean;
  title: string;
  hint: string;
  onFiles: (files: File[]) => void;
}

export function Dropzone({ accept, multiple = true, disabled, title, hint, onFiles }: Props) {
  const id = useId();
  const [over, setOver] = useState(false);
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (!disabled) onFiles(Array.from(e.dataTransfer.files));
      }}
      className={cn(
        'relative rounded-2xl border-2 border-dashed p-6 text-center transition-colors sm:p-8',
        over ? 'border-brand bg-brand-soft' : 'border-line bg-sunken hover:border-brand/60',
        disabled && 'opacity-60',
      )}
    >
      <input
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="peer sr-only"
        onChange={(e) => {
          onFiles(Array.from(e.target.files ?? []));
          e.target.value = '';
        }}
      />
      <label
        htmlFor={id}
        className="flex cursor-pointer flex-col items-center gap-2 rounded-xl peer-focus-visible:ring-2 peer-focus-visible:ring-brand"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-brand">
          <Icon name="upload" size={22} />
        </span>
        <span className="text-base font-semibold text-ink">{title}</span>
        <span className="text-sm text-muted">{hint}</span>
      </label>
    </div>
  );
}
