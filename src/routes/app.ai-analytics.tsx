import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Bot,
  Brain,
  ChevronRight,
  Lightbulb,
  Send,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
  Zap,
  BarChart2,
  BookOpen,
  ClipboardCheck,
  MessageCircle,
  Star,
  AlertTriangle,
  Trophy,
} from "lucide-react";
import { PageHeader, Avatar, Pill, Meter, perfTone, attendanceTone } from "@/components/erp/bits";
import { useErp } from "@/lib/erp/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  SUBJECTS,
  CLASSES,
  gradeOf,
  cgpaOf,
  HOMEWORK,
  type Student,
} from "@/lib/erp/data";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from "recharts";

export const Route = createFileRoute("/app/ai-analytics")({
  head: () => ({
    meta: [
      { title: "AI Analytics — Oxford High School ERP" },
      {
        name: "description",
        content: "AI-powered school analytics. Ask questions about student performance, attendance, and academic trends.",
      },
    ],
  }),
  component: AiAnalyticsPage,
});

// ─── PROMPT CHIP TYPE ──────────────────────────────────────────────────────────
const PROMPT_GROUPS = [
  {
    label: "🏆 Performance",
    prompts: [
      "Who is the overall school topper?",
      "Show subject-wise toppers",
      "Which class has the highest average?",
      "Who has the lowest performance?",
      "Compare all class averages",
    ],
  },
  {
    label: "📋 Attendance",
    prompts: [
      "Who has the highest attendance?",
      "Who has the lowest attendance?",
      "How many students have below 75% attendance?",
      "Show attendance summary by class",
    ],
  },
  {
    label: "📚 Subjects",
    prompts: [
      "What is the average score in Maths?",
      "Show all subject averages",
      "Which subject has the lowest average?",
      "Which subject has the highest average?",
    ],
  },
  {
    label: "⚠️ Early Warning",
    prompts: [
      "Who needs urgent attention?",
      "Show at-risk students",
      "How many students are failing?",
      "Show students with poor attendance and low marks",
    ],
  },
  {
    label: "📊 Statistics",
    prompts: [
      "How many students are there in total?",
      "What is the school-wide average?",
      "Show fee status summary",
      "How many students are on leave?",
    ],
  },
];

// ─── AI ENGINE ─────────────────────────────────────────────────────────────────
function generateAiResponse(
  rawQuery: string,
  students: Student[]
): React.ReactNode {
  const q = rawQuery.toLowerCase().trim();
  const total = students.length;

  const getAvgPerf = (list: Student[]) =>
    list.length ? +(list.reduce((a, s) => a + s.performance, 0) / list.length).toFixed(1) : 0;
  const getAvgAtt = (list: Student[]) =>
    list.length ? +(list.reduce((a, s) => a + s.attendance, 0) / list.length).toFixed(1) : 0;

  const StudentCard = ({ s, metric }: { s: Student; metric: React.ReactNode }) => (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card/80 p-3">
      <Avatar src={s.photo} name={s.name} size={44} ring />
      <div className="min-w-0 flex-1">
        <div className="font-bold truncate">{s.name}</div>
        <div className="text-xs text-muted-foreground">
          Class {s.classId} · Roll {s.roll} · {s.house}
        </div>
      </div>
      {metric}
    </div>
  );

  // ── School Topper ──
  if ((q.includes("school topper") || q.includes("overall topper") || (q.includes("topper") && (q.includes("school") || q.includes("overall"))))) {
    const top = [...students].sort((a, b) => b.performance - a.performance)[0];
    const overallGrade = gradeOf(top.performance);
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium">🏆 Overall school topper based on composite academic performance:</p>
        <StudentCard s={top} metric={
          <div className="text-right">
            <div className="text-2xl font-extrabold text-primary">{top.performance}%</div>
            <Pill tone="success">{overallGrade}</Pill>
          </div>
        } />
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-lg bg-muted p-2 text-center"><div className="font-bold text-primary">{cgpaOf(top.performance)}</div><div className="text-muted-foreground">CGPA</div></div>
          <div className="rounded-lg bg-muted p-2 text-center"><div className="font-bold text-emerald-600">{top.attendance}%</div><div className="text-muted-foreground">Attendance</div></div>
          <div className="rounded-lg bg-muted p-2 text-center"><div className="font-bold text-indigo-600">{top.homeworkCompletion}%</div><div className="text-muted-foreground">HW Completion</div></div>
        </div>
      </div>
    );
  }

  // ── Subject Toppers ──
  if (q.includes("subject-wise") || q.includes("subject wise") || q.includes("subject toppers") || q.includes("show toppers")) {
    return (
      <div className="space-y-2">
        <p className="text-sm font-medium mb-3">🎯 Subject-wise toppers across the entire school:</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {SUBJECTS.map((sub) => {
            const top = [...students].sort((a, b) => b.marks[sub] - a.marks[sub])[0];
            return (
              <div key={sub} className="flex items-center gap-2.5 rounded-xl border bg-card p-2.5">
                <div className="size-8 rounded-lg bg-primary/10 grid place-items-center text-primary font-bold text-xs shrink-0">{sub.slice(0, 3)}</div>
                <Avatar src={top.photo} name={top.name} size={30} />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-sm truncate">{top.name}</div>
                  <div className="text-[11px] text-muted-foreground">Class {top.classId}</div>
                </div>
                <div className="font-bold text-primary shrink-0">{top.marks[sub]}/100</div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ── Specific Subject Average ──
  const matchedSubject = SUBJECTS.find((s) => q.includes(s.toLowerCase()));
  if (matchedSubject && (q.includes("average") || q.includes("score") || q.includes("marks"))) {
    const avg = +(students.reduce((a, s) => a + s.marks[matchedSubject], 0) / students.length).toFixed(1);
    const toppers = [...students].sort((a, b) => b.marks[matchedSubject] - a.marks[matchedSubject]).slice(0, 3);
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium">📊 {matchedSubject} performance across the school:</p>
        <div className="flex gap-3">
          <div className="flex-1 rounded-xl bg-primary/10 p-3 text-center">
            <div className="text-3xl font-extrabold text-primary">{avg}</div>
            <div className="text-xs text-muted-foreground mt-1">School Average / 100</div>
          </div>
          <div className="flex-1 rounded-xl bg-muted p-3 text-center">
            <div className="text-2xl font-bold">{gradeOf(avg)}</div>
            <div className="text-xs text-muted-foreground mt-1">Overall Grade</div>
          </div>
        </div>
        <p className="text-xs font-semibold text-muted-foreground">Top 3 in {matchedSubject}:</p>
        <div className="space-y-2">
          {toppers.map((s, i) => (
            <StudentCard key={s.id} s={s} metric={
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-muted-foreground">#{i + 1}</span>
                <div className="font-bold text-primary">{s.marks[matchedSubject]}/100</div>
              </div>
            } />
          ))}
        </div>
      </div>
    );
  }

  // ── Specific Subject Highest Mark ──
  if (matchedSubject && (q.includes("highest") || q.includes("topper") || q.includes("best"))) {
    const top = [...students].sort((a, b) => b.marks[matchedSubject] - a.marks[matchedSubject])[0];
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium">🥇 Highest scorer in <strong>{matchedSubject}</strong>:</p>
        <StudentCard s={top} metric={
          <div className="text-right">
            <div className="text-2xl font-extrabold text-primary">{top.marks[matchedSubject]}/100</div>
            <Pill tone={perfTone(top.marks[matchedSubject])}>{gradeOf(top.marks[matchedSubject])}</Pill>
          </div>
        } />
      </div>
    );
  }

  // ── Class Average Chart ──
  if ((q.includes("class average") || q.includes("compare") || q.includes("all class") || q.includes("class performance") || q.includes("highest class"))) {
    const classData = CLASSES.map((cls) => {
      const list = students.filter((s) => s.classId === cls.id);
      return { name: cls.id, avg: getAvgPerf(list), att: getAvgAtt(list), count: list.length };
    });
    const topClass = [...classData].sort((a, b) => b.avg - a.avg)[0];
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium">📈 Class-wise academic performance comparison:</p>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={classData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
              <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
              <YAxis domain={[50, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 10 }} />
              <Tooltip content={({ active, payload }) => active && payload?.length ? (
                <div className="rounded-lg border bg-card p-2 shadow text-xs">
                  <div className="font-bold">Class {payload[0].payload.name}</div>
                  <div>Avg: {payload[0].payload.avg}%</div>
                  <div>{payload[0].payload.count} students</div>
                </div>
              ) : null} />
              <Bar dataKey="avg" radius={[6, 6, 0, 0]}>
                {classData.map((e, i) => (
                  <Cell key={i} fill={e.name === topClass.name ? "#3b82f6" : "#6366f170"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-muted-foreground">🏅 Top class: <strong>Class {topClass.name}</strong> with {topClass.avg}% average</p>
      </div>
    );
  }

  // ── Attendance: Highest ──
  if (q.includes("highest attendance")) {
    const top = [...students].sort((a, b) => b.attendance - a.attendance)[0];
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium">✅ Student with highest attendance:</p>
        <StudentCard s={top} metric={<div className="text-xl font-bold text-emerald-600">{top.attendance}%</div>} />
      </div>
    );
  }

  // ── Attendance: Lowest ──
  if (q.includes("lowest attendance")) {
    const bot = [...students].sort((a, b) => a.attendance - b.attendance)[0];
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium">⚠️ Student with lowest attendance:</p>
        <StudentCard s={bot} metric={<div className="text-xl font-bold text-red-500">{bot.attendance}%</div>} />
        <p className="text-xs text-muted-foreground">This student may be at risk of disciplinary action if attendance falls below 75%.</p>
      </div>
    );
  }

  // ── Below 75% Attendance ──
  if (q.includes("below 75") || q.includes("poor attendance") || q.includes("attendance warning")) {
    const atRisk = students.filter((s) => s.attendance < 75);
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium">🚨 Students with attendance below 75% (at risk of detention):</p>
        <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 p-3 text-center">
          <div className="text-3xl font-extrabold text-red-600">{atRisk.length}</div>
          <div className="text-xs text-muted-foreground mt-1">students require immediate follow-up</div>
        </div>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {atRisk.slice(0, 10).map((s) => (
            <StudentCard key={s.id} s={s} metric={<div className="text-sm font-bold text-red-600">{s.attendance}%</div>} />
          ))}
          {atRisk.length > 10 && <p className="text-xs text-center text-muted-foreground">…and {atRisk.length - 10} more</p>}
        </div>
      </div>
    );
  }

  // ── Attendance Summary by Class ──
  if (q.includes("attendance") && (q.includes("class") || q.includes("summary") || q.includes("by class"))) {
    const data = CLASSES.map((cls) => {
      const list = students.filter((s) => s.classId === cls.id);
      const avg = getAvgAtt(list);
      return { cls: cls.id, avg, count: list.length, low: list.filter((s) => s.attendance < 75).length };
    });
    return (
      <div className="space-y-2">
        <p className="text-sm font-medium">📋 Attendance summary by class:</p>
        <table className="w-full text-xs border-collapse">
          <thead><tr className="border-b text-muted-foreground uppercase text-[11px]">
            <th className="py-2 text-left">Class</th>
            <th className="py-2 text-center">Avg Attendance</th>
            <th className="py-2 text-center">At-Risk ({"<"}75%)</th>
          </tr></thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.cls} className="border-b hover:bg-muted/30">
                <td className="py-2 font-semibold">Class {d.cls}</td>
                <td className="py-2 text-center">
                  <Pill tone={attendanceTone(d.avg)}>{d.avg}%</Pill>
                </td>
                <td className="py-2 text-center">
                  {d.low > 0 ? <span className="text-red-500 font-bold">{d.low}</span> : <span className="text-emerald-500">0</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // ── At-Risk / Needs Attention ──
  if (q.includes("at-risk") || q.includes("at risk") || q.includes("urgent attention") || q.includes("needs attention") || q.includes("struggling")) {
    const atRisk = students.filter((s) => s.performance < 60 || s.attendance < 75).slice(0, 8);
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium">🚨 Students flagged as needing urgent attention (low marks {"<"}60% or attendance {"<"}75%):</p>
        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 p-3 text-center mb-2">
          <div className="text-3xl font-extrabold text-amber-600">{students.filter((s) => s.performance < 60 || s.attendance < 75).length}</div>
          <div className="text-xs text-muted-foreground">students require early intervention</div>
        </div>
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {atRisk.map((s) => (
            <div key={s.id} className="flex items-center gap-2.5 rounded-lg border bg-card p-2.5">
              <Avatar src={s.photo} name={s.name} size={36} />
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-sm truncate">{s.name}</div>
                <div className="text-[11px] text-muted-foreground">Class {s.classId}</div>
              </div>
              <div className="flex gap-1.5 flex-wrap justify-end">
                {s.performance < 60 && <Pill tone="danger">Score: {s.performance}%</Pill>}
                {s.attendance < 75 && <Pill tone="warning">Att: {s.attendance}%</Pill>}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── Failing Students ──
  if (q.includes("failing") || q.includes("failed")) {
    const failing = students.filter((s) => s.performance < 40);
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium">❌ Students with academic score below 40% (failing threshold):</p>
        <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 p-3 text-center">
          <div className="text-3xl font-extrabold text-red-600">{failing.length}</div>
          <div className="text-xs text-muted-foreground">students below passing threshold</div>
        </div>
        {failing.length === 0 && <p className="text-sm text-emerald-600 font-medium text-center">✅ No students are currently below the failing threshold. Great school-wide performance!</p>}
      </div>
    );
  }

  // ── All Subject Averages ──
  if ((q.includes("all subject") || q.includes("subject average") || q.includes("every subject"))) {
    const avgs = SUBJECTS.map((sub) => {
      const avg = +(students.reduce((a, s) => a + s.marks[sub], 0) / students.length).toFixed(1);
      return { subject: sub, avg };
    }).sort((a, b) => b.avg - a.avg);
    return (
      <div className="space-y-2">
        <p className="text-sm font-medium">📚 School-wide subject averages (ranked):</p>
        {avgs.map((s, i) => (
          <div key={s.subject} className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground w-4 text-right">{i + 1}.</span>
            <span className="w-20 text-xs font-semibold">{s.subject}</span>
            <div className="flex-1"><Meter value={s.avg} tone={perfTone(s.avg)} /></div>
            <span className="font-bold text-sm text-primary w-12 text-right">{s.avg}%</span>
            <Pill tone={perfTone(s.avg)}>{gradeOf(s.avg)}</Pill>
          </div>
        ))}
      </div>
    );
  }

  // ── Highest / Lowest Subject ──
  if ((q.includes("highest subject") || q.includes("best subject") || q.includes("subject has the highest"))) {
    const best = SUBJECTS.map((sub) => ({ sub, avg: +(students.reduce((a, s) => a + s.marks[sub], 0) / students.length).toFixed(1) })).sort((a, b) => b.avg - a.avg)[0];
    return <p className="text-sm">📈 The subject with the <strong>highest</strong> school-wide average is <strong>{best.sub}</strong> with an average of <strong className="text-primary">{best.avg}%</strong> ({gradeOf(best.avg)} grade).</p>;
  }
  if ((q.includes("lowest subject") || q.includes("weakest subject") || q.includes("subject has the lowest"))) {
    const worst = SUBJECTS.map((sub) => ({ sub, avg: +(students.reduce((a, s) => a + s.marks[sub], 0) / students.length).toFixed(1) })).sort((a, b) => a.avg - b.avg)[0];
    return <p className="text-sm">📉 The subject needing the most school-wide attention is <strong>{worst.sub}</strong> with an average of <strong className="text-red-500">{worst.avg}%</strong>. Consider targeted remedial classes.</p>;
  }

  // ── Total Students ──
  if (q.includes("total") || q.includes("how many students")) {
    const byClass = CLASSES.map((c) => ({ cls: c.id, count: students.filter((s) => s.classId === c.id).length }));
    return (
      <div className="space-y-2">
        <p className="text-sm"><strong className="text-primary text-2xl font-extrabold">{total}</strong> students enrolled across all classes.</p>
        <div className="grid grid-cols-2 gap-1.5">
          {byClass.map((c) => (
            <div key={c.cls} className="flex justify-between rounded-lg bg-muted px-3 py-2 text-xs">
              <span className="font-semibold">Class {c.cls}</span>
              <span className="font-bold text-primary">{c.count}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── School-wide Average ──
  if (q.includes("school-wide") || q.includes("school average") || q.includes("overall average")) {
    const avg = +(students.reduce((a, s) => a + s.performance, 0) / total).toFixed(1);
    const attAvg = +(students.reduce((a, s) => a + s.attendance, 0) / total).toFixed(1);
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium">📊 School-wide overview stats:</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-primary/10 p-3 text-center"><div className="text-2xl font-extrabold text-primary">{avg}%</div><div className="text-xs text-muted-foreground">Academic Average</div><Pill tone={perfTone(avg)} >{gradeOf(avg)}</Pill></div>
          <div className="rounded-xl bg-emerald-500/10 p-3 text-center"><div className="text-2xl font-extrabold text-emerald-600">{attAvg}%</div><div className="text-xs text-muted-foreground">Attendance Average</div><Pill tone={attendanceTone(attAvg)}>{attAvg >= 90 ? "Excellent" : attAvg >= 80 ? "Good" : "Below Target"}</Pill></div>
        </div>
      </div>
    );
  }

  // ── Fee Status ──
  if (q.includes("fee")) {
    const paid = students.filter((s) => s.feeStatus === "Paid").length;
    const partial = students.filter((s) => s.feeStatus === "Partial").length;
    const due = students.filter((s) => s.feeStatus === "Due").length;
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium">💰 Fee collection status overview:</p>
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 p-3"><div className="text-2xl font-bold text-emerald-600">{paid}</div><div className="text-muted-foreground">Fully Paid</div></div>
          <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 p-3"><div className="text-2xl font-bold text-amber-600">{partial}</div><div className="text-muted-foreground">Partial</div></div>
          <div className="rounded-lg bg-red-50 dark:bg-red-950/30 p-3"><div className="text-2xl font-bold text-red-600">{due}</div><div className="text-muted-foreground">Due</div></div>
        </div>
      </div>
    );
  }

  // ── On Leave ──
  if (q.includes("leave") || q.includes("on leave")) {
    const onLeave = students.filter((s) => s.status === "On Leave");
    return <p className="text-sm">📌 Currently <strong className="text-amber-600">{onLeave.length}</strong> student{onLeave.length !== 1 ? "s are" : " is"} on leave. {onLeave.slice(0, 3).map((s) => s.name).join(", ")}{onLeave.length > 3 ? " and more." : "."}</p>;
  }

  // ── Lowest Performance ──
  if (q.includes("lowest performance") || q.includes("worst performance") || q.includes("bottom student")) {
    const bot = [...students].sort((a, b) => a.performance - b.performance)[0];
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium">📉 Student with the lowest academic performance:</p>
        <StudentCard s={bot} metric={<div className="text-xl font-bold text-red-500">{bot.performance}%</div>} />
        <p className="text-xs text-muted-foreground">Recommend scheduling a Parent-Teacher Meeting and reviewing remedial support options.</p>
      </div>
    );
  }

  // ── Fallback ──
  return (
    <div className="space-y-2">
      <p className="text-sm">I couldn't find an exact answer for that. Here are things I can help with:</p>
      <div className="grid grid-cols-2 gap-1.5 text-xs">
        {["School topper", "Subject averages", "Attendance summary", "At-risk students", "Class comparison", "Fee status"].map((hint) => (
          <div key={hint} className="rounded-lg bg-muted px-2.5 py-1.5 font-medium">{hint}</div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
function AiAnalyticsPage() {
  const { session, students } = useErp();
  const [query, setQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState(0);
  const [conversation, setConversation] = useState<
    { role: "user" | "ai"; content: React.ReactNode; timestamp: string }[]
  >([]);
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation, isTyping]);

  const handleAsk = (override?: string) => {
    const q = override ?? query;
    if (!q.trim()) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setConversation((prev) => [...prev, { role: "user", content: q, timestamp }]);
    setQuery("");
    setIsTyping(true);

    // Simulate AI thinking delay
    setTimeout(() => {
      const response = generateAiResponse(q, students);
      setConversation((prev) => [
        ...prev,
        { role: "ai", content: response, timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },
      ]);
      setIsTyping(false);
    }, 600 + Math.random() * 400);
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col gap-0">
      {/* Header */}
      <PageHeader
        title="AI School Intelligence"
        subtitle="Ask natural-language questions about your entire school — performance, attendance, trends, and alerts."
      />

      <div className="flex flex-1 gap-4 overflow-hidden mt-4">
        {/* Left sidebar: Prompt Groups */}
        <div className="hidden lg:flex w-64 shrink-0 flex-col gap-2 overflow-y-auto">
          <div className="rounded-2xl border border-border bg-card p-3 space-y-3">
            <div className="flex items-center gap-2 px-1">
              <Sparkles className="size-4 text-primary" />
              <span className="text-xs font-bold text-foreground uppercase tracking-wider">Prompt Library</span>
            </div>
            {PROMPT_GROUPS.map((group, gi) => (
              <div key={gi}>
                <button
                  onClick={() => setActiveGroup(gi)}
                  className={cn(
                    "w-full text-left rounded-xl px-3 py-2 text-[12px] font-semibold transition-all",
                    activeGroup === gi
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  {group.label}
                </button>
                {activeGroup === gi && (
                  <div className="mt-1.5 space-y-1 pl-2">
                    {group.prompts.map((p) => (
                      <button
                        key={p}
                        onClick={() => handleAsk(p)}
                        className="w-full text-left rounded-lg px-2 py-1.5 text-[11px] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors flex items-center gap-1.5"
                      >
                        <ChevronRight className="size-3 shrink-0 text-primary" />
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* School Pulse */}
          <div className="rounded-2xl border border-border bg-card p-3 space-y-2.5">
            <div className="flex items-center gap-2 px-1">
              <Zap className="size-4 text-amber-500" />
              <span className="text-xs font-bold uppercase tracking-wider">School Pulse</span>
            </div>
            {[
              { label: "School Avg", value: `${+(students.reduce((a, s) => a + s.performance, 0) / students.length).toFixed(1)}%`, color: "text-primary" },
              { label: "Avg Attendance", value: `${+(students.reduce((a, s) => a + s.attendance, 0) / students.length).toFixed(1)}%`, color: "text-emerald-600" },
              { label: "At-Risk Students", value: `${students.filter((s) => s.performance < 60 || s.attendance < 75).length}`, color: "text-amber-600" },
              { label: "Total Students", value: `${students.length}`, color: "text-indigo-600" },
            ].map((m) => (
              <div key={m.label} className="flex justify-between items-center text-xs px-1">
                <span className="text-muted-foreground">{m.label}</span>
                <span className={cn("font-bold", m.color)}>{m.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          {/* Chat messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {conversation.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex h-full flex-col items-center justify-center text-center text-muted-foreground"
              >
                <div className="mb-5 relative">
                  <div className="size-20 rounded-2xl brand-gradient grid place-items-center shadow-xl">
                    <Brain className="size-10 text-white" />
                  </div>
                  <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-emerald-500 text-white text-[9px] font-bold">AI</span>
                </div>
                <h3 className="text-xl font-bold text-foreground">Oxford ERP AI Assistant</h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed">
                  I can analyse <strong>{students.length}</strong> students across {CLASSES.length} classes. Ask me anything about school performance, attendance trends, or academic alerts.
                </p>

                {/* Quick chips */}
                <div className="mt-6 flex flex-wrap justify-center gap-2 max-w-2xl">
                  {[
                    "Who is the overall school topper?",
                    "Show all subject averages",
                    "Who needs urgent attention?",
                    "Compare all class averages",
                    "How many students are below 75% attendance?",
                    "What is the school average?",
                  ].map((q) => (
                    <button
                      key={q}
                      onClick={() => handleAsk(q)}
                      className="rounded-full border border-border bg-muted/60 hover:bg-muted px-3.5 py-2 text-xs font-medium transition-colors hover:text-foreground hover:border-primary/50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <>
                {conversation.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "justify-start")}
                  >
                    {msg.role === "ai" && (
                      <div className="size-8 shrink-0 grid place-items-center rounded-xl brand-gradient text-white shadow-sm mt-0.5">
                        <Brain className="size-4" />
                      </div>
                    )}
                    <div className={cn(
                      "max-w-[82%] rounded-2xl px-4 py-3 shadow-sm text-sm",
                      msg.role === "user"
                        ? "brand-gradient text-white rounded-tr-sm"
                        : "bg-muted/60 border border-border text-foreground rounded-tl-sm"
                    )}>
                      {msg.content}
                      <div className={cn(
                        "text-[10px] mt-2 font-medium",
                        msg.role === "user" ? "text-white/60 text-right" : "text-muted-foreground"
                      )}>
                        {msg.timestamp}
                      </div>
                    </div>
                    {msg.role === "user" && (
                      <div className="size-8 shrink-0 grid place-items-center rounded-xl bg-muted border border-border text-muted-foreground mt-0.5">
                        {session?.photo ? (
                          <img src={session.photo} className="size-8 rounded-xl object-cover" />
                        ) : (
                          <span className="text-xs font-bold">{session?.name?.charAt(0) ?? "U"}</span>
                        )}
                      </div>
                    )}
                  </motion.div>
                ))}

                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-3 justify-start"
                  >
                    <div className="size-8 shrink-0 grid place-items-center rounded-xl brand-gradient text-white shadow-sm">
                      <Brain className="size-4" />
                    </div>
                    <div className="rounded-2xl rounded-tl-sm border border-border bg-muted/60 px-4 py-3 flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="size-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="size-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </motion.div>
                )}
                <div ref={bottomRef} />
              </>
            )}
          </div>

          {/* Input bar */}
          <div className="border-t bg-muted/20 px-4 py-3">
            <form
              onSubmit={(e) => { e.preventDefault(); handleAsk(); }}
              className="flex gap-2 items-center"
            >
              <div className="relative flex-1">
                <MessageCircle className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                <Input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ask anything about students, attendance, performance, alerts…"
                  className="pl-9 rounded-xl bg-background h-11 text-sm"
                  autoComplete="off"
                />
              </div>
              <Button
                type="submit"
                size="icon"
                className="h-11 w-11 shrink-0 rounded-xl brand-gradient text-white shadow-md"
                disabled={isTyping || !query.trim()}
              >
                <Send className="size-4" />
              </Button>
            </form>
            <p className="text-[10px] text-muted-foreground mt-1.5 text-center">
              AI analyses live ERP data — {students.length} students · {CLASSES.length} classes · {SUBJECTS.length} subjects
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
