import { useEffect, useRef, useState } from 'react';
import { IconAlertCircle, IconCheck, IconCopy } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface CopyButtonProps {
  readonly text: string;
  readonly className?: string;
}

type CopyStatus = 'idle' | 'copied' | 'failed';

const RESET_DELAY_MS = 1500;

const STATUS_CLASS: Record<CopyStatus, string> = {
  idle: 'text-muted-foreground/60 hover:text-foreground',
  copied: 'text-link',
  failed: 'text-destructive',
};

const STATUS_LABEL: Record<CopyStatus, string> = {
  idle: 'Copy',
  copied: 'Copied',
  failed: 'Failed to copy',
};

export function CopyButton({ text, className }: CopyButtonProps) {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    return () => {
      if (timerRef.current !== undefined) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const scheduleReset = () => {
    if (timerRef.current !== undefined) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => setStatus('idle'), RESET_DELAY_MS);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
      scheduleReset();
    } catch (error) {
      console.error('Clipboard write failed:', error);
      setStatus('failed');
      scheduleReset();
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon-xs"
      onClick={handleCopy}
      aria-label={STATUS_LABEL[status]}
      className={cn(
        'size-6 transition-[color,background-color,opacity,transform] duration-150 ease-out active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100',
        STATUS_CLASS[status],
        className,
      )}
    >
      {status === 'failed' ? (
        <IconAlertCircle className="size-3" aria-hidden="true" />
      ) : status === 'copied' ? (
        <IconCheck className="size-3" aria-hidden="true" />
      ) : (
        <IconCopy className="size-3" aria-hidden="true" />
      )}
    </Button>
  );
}
