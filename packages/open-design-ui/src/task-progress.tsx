import { forwardRef, useId, useState, type ReactNode } from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export type TaskStepStatus = "done" | "running" | "pending";

export interface TaskProgressStep {
  id: string;
  title: string;
  status: TaskStepStatus;
  details?: ReactNode;
}

export interface TaskProgressProps {
  steps: readonly TaskProgressStep[];
  title?: string;
  elapsed?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  statusLabels?: Partial<Record<TaskStepStatus, string>>;
  className?: string;
  "data-preview-state"?: PreviewState;
}

const DEFAULT_STATUS_LABELS: Record<TaskStepStatus, string> = {
  done: "已完成",
  running: "进行中",
  pending: "待处理",
};

function StepIndicator({ status }: { status: TaskStepStatus }) {
  if (status === "done") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-success text-(--od-on-action)"
      >
        <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M2.5 6.2 5 8.7 9.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  }
  if (status === "running") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-(--od-hover)"
      >
        <span className="size-2 rounded-full bg-info motion-safe:animate-pulse" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-border-strong bg-transparent"
    />
  );
}

export const TaskProgress = forwardRef<HTMLDivElement, TaskProgressProps>(function TaskProgress(
  {
    steps,
    title,
    elapsed,
    open: controlledOpen,
    defaultOpen = true,
    onOpenChange,
    statusLabels,
    className,
    "data-preview-state": previewState,
  },
  ref
) {
  const labels = { ...DEFAULT_STATUS_LABELS, ...statusLabels };
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = controlledOpen ?? uncontrolledOpen;
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(steps.filter((s) => s.status === "running").map((s) => [s.id, true]))
  );
  const bodyId = useId();
  const doneCount = steps.filter((s) => s.status === "done").length;
  const isComplete = steps.length > 0 && doneCount === steps.length;
  const headerLabel = title ?? (isComplete ? labels.done : labels.running);

  function toggleRoot() {
    const next = !open;
    if (controlledOpen === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  function toggleStep(id: string) {
    setExpandedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div
      ref={ref}
      data-slot="task-progress"
      data-odui-component="task-progress"
      data-open={open ? "true" : "false"}
      data-preview-state={previewState}
      className={cn(
        "w-full rounded-xl border border-(--od-border-subtle) bg-raised font-sans text-step-14 text-text-0",
        className
      )}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        data-slot="task-progress-trigger"
        data-preview-state={previewState}
        onClick={toggleRoot}
        className={cn(
          "flex w-full items-center justify-between gap-3 rounded-xl border-0 bg-transparent px-3.5 py-2.5 text-left font-sans text-step-13 font-medium text-text-0 cursor-pointer",
          "transition-colors ease-out-quint duration-press",
          "hover:bg-hover data-[preview-state=hover]:bg-hover",
          "active:bg-(--od-component-active) data-[preview-state=active]:bg-(--od-component-active)",
          "focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2 data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-ring data-[preview-state=focus]:-outline-offset-2"
        )}
      >
        <span role="status" className="inline-flex min-w-0 items-center gap-2">
          <StepIndicator status={isComplete ? "done" : "running"} />
          <span className="truncate">{headerLabel}</span>
          <span className="shrink-0 rounded-full bg-hover px-2 py-0.5 text-step-12 font-medium text-text-2 tabular-nums">
            {doneCount}/{steps.length}
          </span>
          {elapsed && (
            <span className="shrink-0 font-normal text-text-muted tabular-nums">{elapsed}</span>
          )}
        </span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={cn(
            "size-4 shrink-0 text-text-2 transition-transform ease-out-quint duration-press",
            open && "rotate-180"
          )}
        >
          <path d="M12 13.1714L16.9497 8.22168L18.3639 9.63589L12 15.9999L5.63599 9.63589L7.0502 8.22168L12 13.1714Z" />
        </svg>
      </button>

      {open && (
        <ol
          id={bodyId}
          data-slot="task-progress-list"
          className="m-0 list-none border-t border-(--od-border-subtle) p-2 flex flex-col gap-1"
        >
          {steps.map((step) => {
            const hasDetails = step.details !== undefined && step.details !== null;
            const stepOpen = Boolean(expandedSteps[step.id]);
            return (
              <li
                key={step.id}
                data-slot="task-progress-step"
                data-status={step.status}
                className="rounded-lg"
              >
                {hasDetails ? (
                  <button
                    type="button"
                    aria-expanded={stepOpen}
                    onClick={() => toggleStep(step.id)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-lg border-0 bg-transparent px-2.5 py-2 text-left font-sans text-step-13 text-text-0 cursor-pointer",
                      "transition-colors ease-out-quint duration-press hover:bg-hover",
                      "focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2"
                    )}
                  >
                    <span className="inline-flex min-w-0 items-center gap-2">
                      <StepIndicator status={step.status} />
                      <span className="truncate font-medium">{step.title}</span>
                      <span className="sr-only">{labels[step.status]}</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-step-12 text-text-muted">
                      <span>{labels[step.status]}</span>
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                        className={cn(
                          "size-3.5 transition-transform ease-out-quint duration-press",
                          stepOpen && "rotate-180"
                        )}
                      >
                        <path d="M12 13.1714L16.9497 8.22168L18.3639 9.63589L12 15.9999L5.63599 9.63589L7.0502 8.22168L12 13.1714Z" />
                      </svg>
                    </span>
                  </button>
                ) : (
                  <div className="flex items-center justify-between gap-2 px-2.5 py-2 text-step-13 text-text-0">
                    <span className="inline-flex min-w-0 items-center gap-2">
                      <StepIndicator status={step.status} />
                      <span className="truncate font-medium">{step.title}</span>
                    </span>
                    <span className="shrink-0 text-step-12 text-text-muted">
                      {labels[step.status]}
                    </span>
                  </div>
                )}
                {hasDetails && stepOpen && (
                  <div
                    data-slot="task-progress-details"
                    className="ms-6 border-l border-(--od-border-subtle) py-1.5 ps-3 pe-2 text-step-13 text-text-1"
                  >
                    {step.details}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
});
TaskProgress.displayName = "TaskProgress";
