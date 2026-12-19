import type { ReactNode } from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export interface TaskProgressProps {
  steps: readonly {
    id: string;
    title: string;
    status: "done" | "running" | "pending";
    details: ReactNode;
  }[];
  elapsed?: string;
  /** Optional localized status labels. */
  labels?: {
    done?: string;
    running?: string;
    pending?: string;
  };
  className?: string;
  "data-preview-state"?: PreviewState;
}

const summaryClass = cn(
  "cursor-pointer rounded-sm",
  "hover:bg-hover data-[preview-state=hover]:bg-hover",
  "active:bg-press data-[preview-state=active]:bg-press",
  "focus-visible:outline-2 focus-visible:outline-ring data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-ring"
);

export function TaskProgress({
  steps,
  elapsed,
  labels,
  className,
  "data-preview-state": previewState,
}: TaskProgressProps) {
  const done = steps.filter((s) => s.status === "done").length;
  const doneLabel = labels?.done ?? "已完成";
  const runningLabel = labels?.running ?? "进行中";
  const pendingLabel = labels?.pending ?? "待处理";
  return (
    <details
      data-slot="task-progress"
      data-odui-component="task-progress"
      open
      className={cn("w-full text-step-14 text-text-0", className)}
    >
      <summary data-preview-state={previewState} className={summaryClass}>
        <span role="status">
          {done === steps.length ? doneLabel : runningLabel} · {done}/{steps.length}
        </span>{" "}
        <span className="text-text-muted">{elapsed}</span>
      </summary>
      {steps.map((step) => (
        <details key={step.id} open={step.status === "running"} className="mt-3 pl-4">
          <summary data-preview-state={previewState} className={summaryClass}>
            <span className={cn("mr-2", step.status === "running" && "motion-safe:animate-pulse")}>
              {{
                done: `✓ ${doneLabel}`,
                running: `◉ ${runningLabel}`,
                pending: `○ ${pendingLabel}`,
              }[step.status]}
            </span>
            {step.title}
          </summary>
          <div className="mt-2 pl-4 text-step-13 text-text-1">{step.details}</div>
        </details>
      ))}
    </details>
  );
}
