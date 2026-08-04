import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";

const axis = {
  stroke: "var(--muted-foreground)",
  fontSize: 11,
  tickLine: false,
  axisLine: false,
} as const;

const tooltipStyle = {
  contentStyle: {
    background: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: 12,
    fontSize: 12,
    boxShadow: "var(--shadow-soft)",
    color: "var(--popover-foreground)",
  },
  labelStyle: { fontWeight: 700, color: "var(--popover-foreground)" },
} as const;

export function AttendanceArea({
  data,
  height = 260,
}: {
  data: { month: string; attendance: number; target?: number }[];
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="attGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.45} />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="month" {...axis} />
        <YAxis domain={[80, 100]} {...axis} />
        <Tooltip {...tooltipStyle} />
        <Area
          type="monotone"
          dataKey="attendance"
          stroke="var(--chart-1)"
          strokeWidth={2.5}
          fill="url(#attGrad)"
          animationDuration={900}
        />
        <Line
          type="monotone"
          dataKey="target"
          stroke="var(--chart-3)"
          strokeDasharray="5 4"
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function ClassBars({
  data,
  keys,
  xKey = "className",
  height = 280,
}: {
  data: Record<string, string | number>[];
  keys: { key: string; label: string; color: string }[];
  xKey?: string;
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }} barGap={4}>
        <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" vertical={false} />
        <XAxis dataKey={xKey} {...axis} />
        <YAxis {...axis} />
        <Tooltip {...tooltipStyle} cursor={{ fill: "var(--muted)", opacity: 0.5 }} />
        <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" iconSize={8} />
        {keys.map((k) => (
          <Bar
            key={k.key}
            dataKey={k.key}
            name={k.label}
            fill={k.color}
            radius={[6, 6, 0, 0]}
            animationDuration={900}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function TrendLines({
  data,
  keys,
  xKey = "month",
  height = 280,
  domain,
}: {
  data: Record<string, string | number>[];
  keys: { key: string; label: string; color: string }[];
  xKey?: string;
  height?: number;
  domain?: [number, number];
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" vertical={false} />
        <XAxis dataKey={xKey} {...axis} />
        <YAxis {...axis} {...(domain ? { domain } : {})} />
        <Tooltip {...tooltipStyle} />
        <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" iconSize={8} />
        {keys.map((k) => (
          <Line
            key={k.key}
            type="monotone"
            dataKey={k.key}
            name={k.label}
            stroke={k.color}
            strokeWidth={2.5}
            dot={{ r: 3, strokeWidth: 0, fill: k.color }}
            activeDot={{ r: 5 }}
            animationDuration={900}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

export function DonutChart({
  data,
  height = 240,
  centerLabel,
  centerValue,
}: {
  data: { name: string; value: number; color: string }[];
  height?: number;
  centerLabel?: string;
  centerValue?: string;
}) {
  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius="62%"
            outerRadius="92%"
            paddingAngle={3}
            stroke="none"
            animationDuration={900}
          >
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </Pie>
          <Tooltip {...tooltipStyle} />
        </PieChart>
      </ResponsiveContainer>
      {centerValue && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="text-center">
            <div className="num text-2xl font-bold">{centerValue}</div>
            <div className="text-[11px] text-muted-foreground">{centerLabel}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function SubjectRadar({
  data,
  height = 280,
}: {
  data: { subject: string; student: number; classAvg: number }[];
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadarChart data={data} outerRadius="72%">
        <PolarGrid stroke="var(--border)" />
        <PolarAngleAxis
          dataKey="subject"
          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
        />
        <Radar
          name="Student"
          dataKey="student"
          stroke="var(--chart-1)"
          fill="var(--chart-1)"
          fillOpacity={0.35}
          animationDuration={900}
        />
        <Radar
          name="Class average"
          dataKey="classAvg"
          stroke="var(--chart-2)"
          fill="var(--chart-2)"
          fillOpacity={0.15}
          animationDuration={900}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" iconSize={8} />
        <Tooltip {...tooltipStyle} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

export function Heatmap({ days }: { days: { day: number; value: number }[] }) {
  const cls = (v: number) => {
    if (v < 0) return "bg-muted/50";
    if (v >= 100) return "bg-success";
    if (v >= 96) return "bg-success/70";
    if (v >= 90) return "bg-warning/70";
    return "bg-destructive/70";
  };
  return (
    <div>
      <div className="grid grid-cols-7 gap-1.5">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <div key={i} className="text-center text-[10px] font-semibold text-muted-foreground">
            {d}
          </div>
        ))}
        {days.map((d) => (
          <div
            key={d.day}
            title={d.value < 0 ? "Holiday" : `${d.value}% present`}
            className={cn(
              "aspect-square rounded-md transition-transform hover:scale-110",
              cls(d.value),
            )}
          />
        ))}
      </div>
      <div className="mt-3 flex items-center gap-3 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded bg-success" /> 100%
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded bg-warning/70" /> 90–95%
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded bg-destructive/70" /> below 90%
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded bg-muted" /> Holiday
        </span>
      </div>
    </div>
  );
}
