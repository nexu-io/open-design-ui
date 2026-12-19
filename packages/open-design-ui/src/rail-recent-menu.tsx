import { useState } from "react";
import type { PreviewState } from "./button.js";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
  DropdownSeparator,
} from "./dropdown.js";
import { cn } from "./cn.js";

export interface RailRecentMenuLabels {
  trigger?: string;
  rename?: string;
  duplicate?: string;
  share?: string;
  export?: string;
  delete?: string;
  confirmDelete?: string;
  cancel?: string;
}

export interface RailRecentMenuProps {
  onAction: (action: "rename" | "duplicate" | "share" | "export" | "delete") => void;
  labels?: RailRecentMenuLabels;
  className?: string;
  "data-preview-state"?: PreviewState;
}

export function RailRecentMenu({
  onAction,
  labels,
  className,
  "data-preview-state": previewState,
}: RailRecentMenuProps) {
  const [confirm, setConfirm] = useState(false);
  return (
    <div
      data-slot="rail-recent-menu"
      data-odui-component="rail-recent-menu"
      className={cn("inline-flex", className)}
    >
      <Dropdown onOpenChange={() => setConfirm(false)}>
        <DropdownTrigger aria-label={labels?.trigger ?? "项目操作"} data-preview-state={previewState}>
          •••
        </DropdownTrigger>
        <DropdownContent>
          {confirm ? (
            <>
              <DropdownItem onClick={() => onAction("delete")}>{labels?.confirmDelete ?? "确认删除"}</DropdownItem>
              <DropdownItem>{labels?.cancel ?? "取消"}</DropdownItem>
            </>
          ) : (
            <>
              <DropdownItem onClick={() => onAction("rename")}>{labels?.rename ?? "重命名"}</DropdownItem>
              <DropdownItem onClick={() => onAction("duplicate")}>{labels?.duplicate ?? "创建副本"}</DropdownItem>
              <DropdownItem onClick={() => onAction("share")}>{labels?.share ?? "分享"}</DropdownItem>
              <DropdownItem onClick={() => onAction("export")}>{labels?.export ?? "导出 ZIP"}</DropdownItem>
              <DropdownSeparator />
              <DropdownItem closeOnClick={false} onClick={() => setConfirm(true)}>
                {labels?.delete ?? "删除"}
              </DropdownItem>
            </>
          )}
        </DropdownContent>
      </Dropdown>
    </div>
  );
}
