import { forwardRef, useState, type ReactNode } from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownSeparator,
  DropdownTrigger,
} from "./dropdown.js";

export type RailRecentAction = "rename" | "duplicate" | "share" | "export" | "delete";

export interface RailRecentMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  confirmLabel?: string;
  separatorBefore?: boolean;
}

export interface RailRecentMenuProps {
  onAction: (action: RailRecentAction | (string & {})) => void;
  items?: readonly RailRecentMenuItem[];
  trigger?: ReactNode;
  triggerLabel?: string;
  cancelLabel?: string;
  className?: string;
  "data-preview-state"?: PreviewState;
}

const DEFAULT_ITEMS: readonly RailRecentMenuItem[] = [
  { id: "rename", label: "重命名" },
  { id: "duplicate", label: "创建副本" },
  { id: "share", label: "分享" },
  { id: "export", label: "导出 ZIP" },
  { id: "delete", label: "删除", danger: true, confirmLabel: "确认删除", separatorBefore: true },
];

export const RailRecentMenu = forwardRef<HTMLDivElement, RailRecentMenuProps>(
  function RailRecentMenu(
    {
      onAction,
      items = DEFAULT_ITEMS,
      trigger = "•••",
      triggerLabel = "项目操作",
      cancelLabel = "取消",
      className,
      "data-preview-state": previewState,
    },
    ref
  ) {
    const [confirming, setConfirming] = useState<RailRecentMenuItem | null>(null);

    return (
      <div
        ref={ref}
        data-slot="rail-recent-menu"
        data-odui-component="rail-recent-menu"
        data-preview-state={previewState}
        className={cn("inline-flex", className)}
      >
        <Dropdown onOpenChange={() => setConfirming(null)}>
          <DropdownTrigger aria-label={triggerLabel} data-preview-state={previewState}>
            {trigger}
          </DropdownTrigger>
          <DropdownContent>
            {confirming ? (
              <>
                <DropdownItem
                  tone={confirming.danger ? "danger" : undefined}
                  onClick={() => onAction(confirming.id)}
                >
                  {confirming.confirmLabel ?? confirming.label}
                </DropdownItem>
                <DropdownItem onClick={() => setConfirming(null)}>{cancelLabel}</DropdownItem>
              </>
            ) : (
              items.map((item) => (
                <span key={item.id} className="contents">
                  {item.separatorBefore && <DropdownSeparator />}
                  <DropdownItem
                    tone={item.danger ? "danger" : undefined}
                    icon={item.icon}
                    closeOnClick={!item.confirmLabel}
                    onClick={() => {
                      if (item.confirmLabel) setConfirming(item);
                      else onAction(item.id);
                    }}
                  >
                    {item.label}
                  </DropdownItem>
                </span>
              ))
            )}
          </DropdownContent>
        </Dropdown>
      </div>
    );
  }
);
RailRecentMenu.displayName = "RailRecentMenu";
