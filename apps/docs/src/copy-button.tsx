import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from 'open-design-ui/button';
import { DocIcon, type IconName } from './icons';
import { useLocale } from './locale';

interface CopyButtonProps {
  text: string;
  label: string;
  accessibleLabel?: string;
  icon?: IconName;
  compact?: boolean;
  failure?: string;
}

const CopyFeedbackContext = createContext<(message: string) => void>(() => {});

export function useCopyFeedback() {
  return useContext(CopyFeedbackContext);
}

export function CopyFeedback({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<{ message: string; id: number }>();
  const [shown, setShown] = useState(false);
  const toastRef = useRef<HTMLDivElement>(null);

  const notify = useCallback((message: string) => {
    setNotice({ message, id: Date.now() });
    setShown(true);
  }, []);

  useEffect(() => {
    const el = toastRef.current;
    if (!notice) return;
    if (el && typeof el.showPopover === 'function') {
      try {
        el.hidePopover();
      } catch {
        // not currently open
      }
      try {
        el.showPopover();
      } catch {
        // ignore unsupported popover errors
      }
    }
    const hideTimer = window.setTimeout(() => setShown(false), 2600);
    const clearTimer = window.setTimeout(() => {
      if (el && typeof el.hidePopover === 'function') {
        try {
          el.hidePopover();
        } catch {
          // already hidden
        }
      }
      setNotice(undefined);
    }, 2800);
    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(clearTimer);
    };
  }, [notice]);

  return (
    <CopyFeedbackContext.Provider value={notify}>
      {children}
      <div
        ref={toastRef}
        popover="manual"
        className={shown ? 'od-toast show' : 'od-toast'}
        role="status"
        aria-live="polite"
      >
        <DocIcon name="check-line" className="od-toast-icon" size={16} />
        <span>{notice?.message ?? ''}</span>
      </div>
    </CopyFeedbackContext.Provider>
  );
}

export function CopyButton({
  text,
  label,
  accessibleLabel = label,
  icon = 'file-copy-line',
  compact,
  failure,
}: CopyButtonProps) {
  const notify = useCopyFeedback();
  const { t } = useLocale();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      notify(
        text.length > 60
          ? t(`已复制 ${label}`, `Copied ${label}`)
          : t(`已复制 ${text}`, `Copied ${text}`),
      );
    } catch {
      notify(failure ?? t('复制失败，请手动复制。', 'Copy failed. Please copy manually.'));
    }
  };

  return (
    <Button
      type="button"
      variant={compact ? 'ghost' : 'secondary'}
      size={compact ? 'sm' : 'md'}
      aria-label={accessibleLabel}
      onClick={copy}
      icon={<DocIcon name={icon} size={14} />}
    >
      {label}
    </Button>
  );
}
