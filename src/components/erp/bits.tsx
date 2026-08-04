import { motion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

const toneMap = {
  primary: "bg-primary-soft text-primary",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-destructive-soft text-destructive",
} as const;

export type Tone = keyof typeof toneMap;

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  delta,
  tone = "primary",
  index = 0,
  footer,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  hint?: string;
  delta?: number;
  tone?: Tone;
  index?: number;
  footer?: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="glass-card lift relative overflow-hidden p-5"
    >
      <div
        className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full opacity-[0.07] blur-2xl"
        style={{ background: "var(--gradient-brand)" }}
      />
      <div className="flex items-start justify-between">
        <div className={cn("grid size-10 place-items-center rounded-xl", toneMap[tone])}>
          <Icon className="size-[18px]" />
        </div>
        {typeof delta === "number" && (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold",
              delta >= 0 ? "bg-success-soft text-success" : "bg-destructive-soft text-destructive",
            )}
          >
            {delta >= 0 ? (
              <ArrowUpRight className="size-3" />
            ) : (
              <ArrowDownRight className="size-3" />
            )}
            {Math.abs(delta)}%
          </span>
        )}
      </div>
      <div className="mt-4 num text-[28px] font-bold leading-none">{value}</div>
      <div className="mt-2 text-[13px] font-semibold text-foreground/80">{label}</div>
      {hint && <div className="mt-0.5 text-xs text-muted-foreground">{hint}</div>}
      {footer && <div className="mt-3">{footer}</div>}
    </motion.div>
  );
}

export function Panel({
  title,
  description,
  action,
  children,
  className,
  index = 0,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  index?: number;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn("panel p-5", className)}
    >
      {(title || action) && (
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-[15px] font-bold tracking-tight">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </motion.section>
  );
}

export function Pill({
  tone = "primary",
  children,
  className,
}: {
  tone?: Tone | "neutral";
  children: ReactNode;
  className?: string;
}) {
  const map = {
    ...toneMap,
    neutral: "bg-muted text-muted-foreground",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
        map[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Meter({ value, tone = "primary" }: { value: number; tone?: Tone }) {
  const bar = {
    primary: "bg-primary",
    success: "bg-success",
    warning: "bg-warning",
    danger: "bg-destructive",
  }[tone];
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className={cn("h-full rounded-full", bar)}
      />
    </div>
  );
}

export function attendanceTone(pct: number): Tone {
  if (pct >= 92) return "success";
  if (pct >= 85) return "primary";
  if (pct >= 78) return "warning";
  return "danger";
}

export function perfTone(score: number): Tone {
  if (score >= 80) return "success";
  if (score >= 65) return "primary";
  if (score >= 50) return "warning";
  return "danger";
}

export function Avatar({
  src,
  name,
  size = 36,
  ring,
}: {
  src: string;
  name: string;
  size?: number;
  ring?: boolean;
}) {
  return (
    <img
      src={src}
      alt={name}
      width={size}
      height={size}
      loading="lazy"
      className={cn(
        "shrink-0 rounded-full bg-primary-soft object-cover",
        ring && "ring-2 ring-primary/30 ring-offset-2 ring-offset-background",
      )}
      style={{ width: size, height: size }}
    />
  );
}
