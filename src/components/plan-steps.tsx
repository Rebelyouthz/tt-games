import type { Plan } from "@/data/catalog"

const label = { done: "Done", now: "Now", next: "Next", later: "Later" } as const

export function PlanSteps({ plan, accent }: { plan: Plan; accent: string }) {
  return (
    <ol className="mt-8 space-y-2">
      {plan.steps.map((step) => (
        <li
          key={step.id}
          className="grid grid-cols-[4.5rem_1fr] items-baseline gap-4 border-b border-[var(--line)] py-3"
          data-state={step.state}
        >
          <span
            className="kicker text-[0.68rem]"
            style={{ color: step.state === "done" ? "var(--good)" : step.state === "now" ? accent : "var(--dim)" }}
          >
            {step.state === "now" ? "● " : ""}
            {label[step.state]}
          </span>
          <span>
            <span className={step.state === "later" ? "text-muted" : "text-paper"}>{step.title}</span>
            <span className="mt-1 block text-sm text-dim">{step.detail}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}
