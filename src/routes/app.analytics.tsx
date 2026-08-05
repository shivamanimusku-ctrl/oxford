import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "motion/react";
import {
  BarChart3,
  TrendingUp,
  Users,
  Award,
  BookOpen,
  ClipboardCheck,
  Zap,
  Target,
  Sparkles,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  FileSpreadsheet,
} from "lucide-react";
import { PageHeader, Panel, Pill, Meter, perfTone, attendanceTone } from "@/components/erp/bits";
import { Heatmap, SubjectRadar, TrendLines } from "@/components/erp/charts";
import { useErp } from "@/lib/erp/store";
import { CLASSES, STUDENTS, SUBJECTS, gradeOf, cgpaOf } from "@/lib/erp/data";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  PieChart as RePie,
  Pie,
} from "recharts";

export const Route = createFileRoute("/app/analytics")({
  head: () => ({
    meta: [
      { title: "Academic Analytics — Oxford High School ERP" },
      {
        name: "description",
        content:
          "Comprehensive school-wide performance, attendance analytics, and academic intelligence dashboards.",
      },
    ],
  }),
  component: AnalyticsPage,
});

export function AnalyticsPage() {
  const { students } = useErp();
  const [selectedClass, setSelectedClass] = useState<string>("all");

  const filteredStudents =
    selectedClass === "all"
      ? students
      : students.filter((s) => s.classId === selectedClass);

  // Overall metrics calculation
  const totalStudents = filteredStudents.length;
  const avgAttendance = (
    filteredStudents.reduce((a, s) => a + s.attendance, 0) / (totalStudents || 1)
  ).toFixed(1);

  const avgPerformance = (
    filteredStudents.reduce((a, s) => a + s.performance, 0) / (totalStudents || 1)
  ).toFixed(1);

  const avgHomework = (
    filteredStudents.reduce((a, s) => a + s.homeworkCompletion, 0) / (totalStudents || 1)
  ).toFixed(1);

  // Class performance comparative data
  const classData = CLASSES.map((cls) => {
    const clsStudents = students.filter((s) => s.classId === cls.id);
    const avgScore = clsStudents.length
      ? Math.round(clsStudents.reduce((a, s) => a + s.performance, 0) / clsStudents.length)
      : 0;
    const avgAtt = clsStudents.length
      ? Math.round(clsStudents.reduce((a, s) => a + s.attendance, 0) / clsStudents.length)
      : 0;
    return {
      name: cls.id,
      score: avgScore,
      attendance: avgAtt,
      students: clsStudents.length,
    };
  });

  // Subject average breakdown
  const subjectAverages = SUBJECTS.map((sub) => {
    const total = filteredStudents.reduce((a, s) => a + (s.marks[sub] || 0), 0);
    const avg = Math.round(total / (totalStudents || 1));
    return {
      subject: sub,
      average: avg,
      grade: gradeOf(avg),
    };
  });

  // Grade distribution
  const gradeDistribution = [
    { grade: "A1 (90%+)", count: filteredStudents.filter((s) => s.performance >= 90).length, color: "#10b981" },
    { grade: "A2 (80-89%)", count: filteredStudents.filter((s) => s.performance >= 80 && s.performance < 90).length, color: "#3b82f6" },
    { grade: "B1 (70-79%)", count: filteredStudents.filter((s) => s.performance >= 70 && s.performance < 80).length, color: "#6366f1" },
    { grade: "B2 (60-69%)", count: filteredStudents.filter((s) => s.performance >= 60 && s.performance < 70).length, color: "#f59e0b" },
    { grade: "C & Below (<60%)", count: filteredStudents.filter((s) => s.performance < 60).length, color: "#ef4444" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="School Analytics & Intelligence"
        subtitle="Deep academic insights, class performance benchmarking, and attendance trends."
        actions={
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => window.print()}>
              <FileSpreadsheet className="size-4 mr-1.5" /> Export Report
            </Button>
          </div>
        }
      />

      {/* Class Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider mr-1">Class Filter:</span>
        {(["all", ...CLASSES.map((c) => c.id)] as string[]).map((cls) => (
          <button
            key={cls}
            onClick={() => setSelectedClass(cls)}
            className={cn(
              "rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors",
              selectedClass === cls
                ? "brand-gradient text-primary-foreground border-primary shadow-xs"
                : "bg-card hover:bg-muted border-border"
            )}
          >
            {cls === "all" ? "All Classes" : `Class ${cls}`}
          </button>
        ))}
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase">Total Students</span>
            <div className="grid size-9 place-items-center rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
              <Users className="size-5" />
            </div>
          </div>
          <div className="num mt-3 text-3xl font-extrabold">{totalStudents}</div>
          <div className="mt-2 flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            <ArrowUpRight className="size-3.5" /> +4.2% from last term
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase">Avg Attendance</span>
            <div className="grid size-9 place-items-center rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
              <ClipboardCheck className="size-5" />
            </div>
          </div>
          <div className="num mt-3 text-3xl font-extrabold">{avgAttendance}%</div>
          <div className="mt-2 flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            <ArrowUpRight className="size-3.5" /> +1.8% school target
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase">Academic Average</span>
            <div className="grid size-9 place-items-center rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
              <Award className="size-5" />
            </div>
          </div>
          <div className="num mt-3 text-3xl font-extrabold">{avgPerformance}%</div>
          <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
            Grade: <span className="font-bold text-primary">{gradeOf(Number(avgPerformance))}</span> ({cgpaOf(Number(avgPerformance))} GPA)
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase">Homework Completion</span>
            <div className="grid size-9 place-items-center rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400">
              <BookOpen className="size-5" />
            </div>
          </div>
          <div className="num mt-3 text-3xl font-extrabold">{avgHomework}%</div>
          <div className="mt-2 text-xs text-muted-foreground">
            {filteredStudents.filter((s) => s.homeworkCompletion >= 85).length} students at &gt;85% completion
          </div>
        </motion.div>
      </div>

      {/* Main Analytics Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Class Performance Comparison Bar Chart */}
        <Panel title="Class Performance Benchmarking" description="Average academic score across all sections" className="lg:col-span-2">
          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={classData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
                <XAxis dataKey="name" tickLine={false} axisLine={false} className="text-xs" />
                <YAxis domain={[0, 100]} tickLine={false} axisLine={false} className="text-xs" />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="rounded-xl border bg-card p-3 shadow-md text-xs space-y-1">
                          <div className="font-bold text-sm">Class {data.name}</div>
                          <div>Avg Score: <span className="font-bold text-primary">{data.score}%</span></div>
                          <div>Avg Attendance: <span className="font-bold text-emerald-600">{data.attendance}%</span></div>
                          <div>Total Students: {data.students}</div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="score" radius={[8, 8, 0, 0]}>
                  {classData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.score >= 80 ? "var(--chart-1, #3b82f6)" : entry.score >= 70 ? "var(--chart-2, #6366f1)" : "#f59e0b"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        {/* Grade Distribution Breakdown */}
        <Panel title="Academic Grade Distribution" description="Student distribution across performance tiers">
          <div className="space-y-3.5 pt-2">
            {gradeDistribution.map((item) => (
              <div key={item.grade}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold">{item.grade}</span>
                  <span className="font-mono text-muted-foreground">
                    {item.count} students ({Math.round((item.count / (totalStudents || 1)) * 100)}%)
                  </span>
                </div>
                <Meter
                  value={(item.count / (totalStudents || 1)) * 100}
                  tone={
                    item.grade.includes("A1")
                      ? "success"
                      : item.grade.includes("A2") || item.grade.includes("B1")
                      ? "primary"
                      : item.grade.includes("B2")
                      ? "warning"
                      : "danger"
                  }
                />
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Subject Averages Table & Radar */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Subject-Wise Performance Averages" description="School-wide subject mastery scores">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b bg-muted/40 font-semibold uppercase text-muted-foreground text-[11px]">
                <tr>
                  <th className="p-3">Subject</th>
                  <th className="p-3">Avg Score</th>
                  <th className="p-3">Grade</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {subjectAverages.map((sub) => (
                  <tr key={sub.subject} className="hover:bg-muted/30">
                    <td className="p-3 font-semibold text-sm">{sub.subject}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">{sub.average}/100</span>
                        <div className="w-24">
                          <Meter value={sub.average} tone={perfTone(sub.average)} />
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <Pill tone={perfTone(sub.average)}>{sub.grade}</Pill>
                    </td>
                    <td className="p-3 text-muted-foreground">
                      {sub.average >= 80 ? "High Mastery" : sub.average >= 70 ? "Satisfactory" : "Needs Target Remedial"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Subject Mastery Radar Chart" description="Subject balance across the curriculum">
          <SubjectRadar
            height={260}
            data={subjectAverages.map((s) => ({
              subject: s.subject,
              student: s.average,
              classAvg: 75,
            }))}
          />
        </Panel>
      </div>
    </div>
  );
}
