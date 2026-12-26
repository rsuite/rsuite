import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { LuCheck, LuCopy, LuAlertCircle } from 'react-icons/lu';
import { useApp } from '@/hooks/useApp';

interface Props {
  value: string;
  label: string;
  children: ReactNode;
  className?: string;
  iconOnly?: boolean;
}

export default function CopyButton({ value, label, children, className, iconOnly }: Props) {
  const {
    locales: { docs }
  } = useApp();
  const [message, setMessage] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => {
    setMessage('');
    return () => clearTimeout(timer.current);
  }, [value]);

  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      title={message || label}
      onClick={async () => {
        clearTimeout(timer.current);
        try {
          await navigator.clipboard.writeText(value);
          setMessage(docs.copied);
        } catch {
          setMessage(docs.copyError);
        }
        timer.current = setTimeout(() => setMessage(''), 1600);
      }}
    >
      {iconOnly ? (
        <>
          <span className="rs-visually-hidden" aria-live="polite">
            {message}
          </span>
          {message ? (
            message === docs.copied ? (
              <LuCheck aria-hidden />
            ) : (
              <LuAlertCircle aria-hidden />
            )
          ) : (
            children
          )}
        </>
      ) : (
        <>
          <span aria-live="polite">{message || children}</span>
          {message === docs.copied ? <LuCheck aria-hidden /> : <LuCopy aria-hidden />}
        </>
      )}
    </button>
  );
}
