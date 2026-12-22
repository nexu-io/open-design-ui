import { Dialog } from "@base-ui/react/dialog";
import { useState, type ReactElement, type ReactNode } from "react";
import { Button, type PreviewState } from "./button.js";
import { cn } from "./cn.js";
import { usePortalTheme } from "./use-portal-theme.js";

export interface ModalProps {
  /** A single button that accepts a ref. Omit when opening from application state. */
  trigger?: ReactElement;
  title: ReactNode;
  children?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onConfirm?: () => void;
  /** Cancel button, close button, Escape, or backdrop dismissal. */
  onCancel?: () => void;
  labels?: { cancel?: string; confirm?: string; close?: string };
  /** Applied to the dialog panel. */
  className?: string;
  "data-preview-state"?: PreviewState;
}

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
  labels,
  className,
  "data-preview-state": preview,
}: ModalProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open ?? internalOpen;
  const { ref, theme } = usePortalTheme<HTMLSpanElement>(isOpen);

  function setOpen(next: boolean) {
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  }

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(next) => {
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
          data-odui-component="modal"
          aria-modal="true"
          className={cn(
            "fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
            "w-[420px] max-w-[calc(100%-32px)] max-h-[calc(100dvh-32px)] overflow-y-auto overscroll-contain",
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
            data-preview-state={preview}
            render={<Button type="button" variant="ghost" />}
            className="absolute end-3 top-3 size-8 rounded-[78px] p-0 text-text-muted"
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
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <Dialog.Close
              render={<Button type="button" variant="outline" />}
              data-preview-state={preview}
              className="min-w-16 rounded-[85px] border-border"
            >
              {labels?.cancel ?? "取消"}
            </Dialog.Close>
            <Button
              type="button"
              variant="primary"
              data-preview-state={preview}
              className="min-w-16 rounded-[55px]"
              onClick={() => {
                onConfirm?.();
                setOpen(false);
              }}
            >
              {labels?.confirm ?? "确定"}
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
