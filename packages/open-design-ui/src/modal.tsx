import { Dialog } from "@base-ui/react/dialog";
import { useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { Button, type ButtonVariant, type PreviewState } from "./button.js";
import { cn } from "./cn.js";
import { usePortalTheme } from "./use-portal-theme.js";

export type ModalSize = "sm" | "md" | "lg";

export interface ModalProps {
  /** A single button that accepts a ref. Omit when opening from application state. */
  trigger?: ReactElement;
  title: ReactNode;
  children?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Invoked when clicking the confirm button. Return `false` (or a Promise
   * resolving to `false` / rejecting) to keep the modal open.
   */
  onConfirm?: () => void | boolean | Promise<void | boolean>;
  /** Cancel button, close button, Escape, or backdrop dismissal. */
  onCancel?: () => void;
  /** Custom footer actions, or `null` to omit the footer altogether. */
  footer?: ReactNode | null;
  /** Dialog panel width preset: `360px` (`sm`), `420px` (`md`, default), or `560px` (`lg`). */
  size?: ModalSize;
  /** Visual variant for the default confirm button. Defaults to `"primary"`. */
  confirmVariant?: ButtonVariant;
  /** Controlled loading state for the default confirm button. */
  confirmLoading?: boolean;
  labels?: { cancel?: string; confirm?: string; close?: string };
  /** Applied to the dialog panel. */
  className?: string;
  "data-preview-state"?: PreviewState;
}

const modalSizes: Record<ModalSize, string> = {
  sm: "w-[360px]",
  md: "w-[420px]",
  lg: "w-[560px]",
};

const fade = cn(
  "transition-opacity duration-open data-[ending-style]:duration-close motion-reduce:transition-none",
  "data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
);

export function Modal({
  trigger,
  title,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  onConfirm,
  onCancel,
  footer,
  size = "md",
  confirmVariant = "primary",
  confirmLoading = false,
  labels,
  className,
  "data-preview-state": preview,
}: ModalProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [pendingConfirm, setPendingConfirm] = useState(false);
  const mountedRef = useRef(true);
  const isOpen = open ?? internalOpen;
  const isConfirmLoading = confirmLoading || pendingConfirm;
  const { ref, theme } = usePortalTheme<HTMLSpanElement>(isOpen);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  function setOpen(next: boolean) {
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  }

  async function handleConfirm() {
    if (isConfirmLoading) return;
    if (!onConfirm) {
      setOpen(false);
      return;
    }
    try {
      const result = onConfirm();
      if (result && typeof (result as PromiseLike<void | boolean>).then === "function") {
        setPendingConfirm(true);
        try {
          const resolved = await result;
          if (!mountedRef.current) return;
          setPendingConfirm(false);
          if (resolved !== false) setOpen(false);
        } catch {
          if (mountedRef.current) setPendingConfirm(false);
        }
        return;
      }
      if (result !== false) setOpen(false);
    } catch {
      // Keep the modal open if synchronous confirmation throws.
    }
  }

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(next) => {
        if (!next && isConfirmLoading) return;
        if (!next) onCancel?.();
        setOpen(next);
      }}
    >
      <span ref={ref} data-slot="modal" data-odui-component="modal" className="contents">
        {trigger && <Dialog.Trigger type="button" data-slot="modal-trigger" render={trigger} />}
      </span>
      <Dialog.Portal data-theme={theme}>
        <Dialog.Backdrop
          data-slot="modal-backdrop"
          className={cn("fixed inset-0 z-50 bg-(--od-dialog-scrim)", fade)}
        />
        <Dialog.Popup
          data-slot="modal-panel"
          data-size={size}
          data-odui-component="modal"
          aria-modal="true"
          className={cn(
            "fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
            modalSizes[size],
            "max-w-[calc(100%-32px)] max-h-[calc(100dvh-32px)] overflow-y-auto overscroll-contain",
            "rounded-(--r4) bg-raised p-4 font-sans text-text-0 wrap-anywhere shadow-popover outline-none",
            fade,
            className,
          )}
        >
          <Dialog.Title className="m-0 pe-8 text-step-16 leading-6 font-medium">
            {title}
          </Dialog.Title>
          <Dialog.Close
            aria-label={labels?.close ?? "关闭"}
            disabled={isConfirmLoading}
            data-preview-state={preview}
            render={<Button type="button" variant="ghost" />}
            className="absolute end-3 top-3 size-8 rounded-full p-0 text-text-muted"
          >
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path d="M2.5 2.5l11 11m0-11-11 11" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </Dialog.Close>
          {children != null && (
            <Dialog.Description render={<div />} className="m-0 mt-2 text-step-13 leading-[22px]">
              {children}
            </Dialog.Description>
          )}
          {footer !== null && (
            <div data-slot="modal-footer" className="mt-3 flex flex-wrap justify-end gap-2">
              {footer !== undefined ? (
                footer
              ) : (
                <>
                  <Dialog.Close
                    disabled={isConfirmLoading}
                    render={<Button type="button" variant="outline" />}
                    data-preview-state={preview}
                    className="min-w-16 rounded-full border-border"
                  >
                    {labels?.cancel ?? "取消"}
                  </Dialog.Close>
                  <Button
                    type="button"
                    variant={confirmVariant}
                    loading={isConfirmLoading}
                    data-preview-state={preview}
                    className="min-w-16 rounded-full"
                    onClick={handleConfirm}
                  >
                    {labels?.confirm ?? "确定"}
                  </Button>
                </>
              )}
            </div>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
