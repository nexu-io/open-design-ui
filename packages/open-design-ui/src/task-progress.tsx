import type { ReactNode } from "react";
import { cn } from "./cn.js";
export interface TaskProgressProps {
  steps: readonly {
    id: string;
    title: string;
    status: "done" | "running" | "pending";
    details: ReactNode;
  }[];
  elapsed?: string;
  className?: string;
}
export function TaskProgress({ steps, elapsed, className }: TaskProgressProps) {
  const done = steps.filter((s) => s.status === "done").length;
  return (
    <details
      data-slot="task-progress"
      data-odui-component="task-progress"
      open
      className={cn("w-full text-step-14 text-text-0", className)}
    >
      <summary className="cursor-pointer focus-visible:outline-ring data-[preview-state=focus]:outline-ring">
        <span role="status">
          {done === steps.length ? "已完成" : "进行中"} · {done}/{steps.length}
        </span>{" "}
        <span className="text-text-muted">{elapsed}</span>
      </summary>
      {steps.map((step) => (
        <details key={step.id} open={step.status === "running"} className="mt-3 pl-4">
          <summary className="cursor-pointer">
            <span className={cn("mr-2", step.status === "running" && "motion-safe:animate-pulse")}>
              {{ done: "✓ 已完成", running: "◉ 进行中", pending: "○ 待处理" }[step.status]}
            </span>
            {step.title}
          </summary>
          <div className="mt-2 pl-4 text-step-13 text-text-1">{step.details}</div>
        </details>
      ))}
    </details>
  );
}
