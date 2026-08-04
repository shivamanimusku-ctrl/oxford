import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  BookOpen,
  Bus,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  CreditCard,
  FileDown,
  FileSpreadsheet,
  GraduationCap,
  IndianRupee,
  Megaphone,
  MessageSquare,
  NotebookPen,
  Percent,
  Send,
  Sparkles,
  TrendingUp,
  Trophy,
  UserPlus,
  Users,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, Meter, Panel, Pill, StatCard, attendanceTone, perfTone } from "./bits";
import { AttendanceArea, ClassBars, DonutChart, Heatmap, SubjectRadar, TrendLines } from "./charts";
import {
  ADMISSIONS,
  AWARDS,
  BUSES,
  CLASSES,
  COMPLAINTS,
  EVENTS,
  HOMEWORK,
  STUDENTS,
  SUBJECTS,
  SUMMARIES,
  TEACHERS,
  TIMETABLE,
  attendanceHistory,
  attendanceTrend,
  classPerformance,
  feeCollection,
  gradeOf,
  heatmapDays,
  inr,
  monthlyProgress,
  remarksFor,
  studentById,
  studentsOf,
  subjectAverages,
} from "@/lib/erp/data";
import { useErp } from "@/lib/erp/store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function useTodayAttendance() {
  const { records } = useErp();
  const marked = records.flatMap((r) => Object.values(r.marks));
  const extraAbsent = marked.filter((m) => m === "absent").length;
  const extraLate = marked.filter((m) => m === "late").length;
  const base = { present: 289, absent: 11, late: 6 };
  if (!records.length) return { ...base, pct: 96.3, submitted: 0 };
  const present = 300 - extraAbsent - Math.max(0, 11 - extraAbsent);
  const absent = Math.max(extraAbsent, 4);
  return {
    present: 300 - absent,
    absent,
    late: extraLate + 3,
    pct: Number((((300 - absent) / 300) * 100).toFixed(1)),
    submitted: records.length,
    _p: present,
  };
}

function QuickAction({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof Users;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group flex items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2.5 text-left text-[13px] font-semibold transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[var(--shadow-soft)]"
    >
      <span className="grid size-8 place-items-center rounded-lg bg-primary-soft text-primary transition-colors group-hover:brand-gradient group-hover:text-primary-foreground">
        <Icon className="size-4" />
      </span>
      {label}
    </button>
  );
}

function EventList() {
  return (
    <ul className="space-y-3">
      {EVENTS.slice(0, 5).map((e) => (
        <li key={e.date + e.title} className="flex items-start gap-3">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
            <span className="num text-[15px] font-bold leading-none">{e.date.slice(8)}</span>
          </div>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold">{e.title}</div>
            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
              <Pill
                tone={e.type === "Holiday" ? "danger" : e.type === "Exam" ? "warning" : "primary"}
              >
                {e.type}
              </Pill>
              Aug {Number(e.date.slice(8))}, 2026
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function NotificationFeed({ limit = 5 }: { limit?: number }) {
  const { notifications } = useErp();
  return (
    <ul className="space-y-3">
      {notifications.slice(0, limit).map((n) => (
        <li key={n.id} className="flex gap-3 rounded-xl p-2 transition-colors hover:bg-muted/50">
          <span
            className={cn(
              "mt-1.5 size-2 shrink-0 rounded-full",
              n.unread ? "bg-primary" : "bg-border",
            )}
          />
          <div className="min-w-0">
            <div className="text-[13px] font-semibold">{n.title}</div>
            <div className="text-xs text-muted-foreground">{n.body}</div>
            <div className="mt-0.5 text-[11px] text-muted-foreground/70">{n.time}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function AiCard({ items, score = 87 }: { items: string[]; score?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-2xl border border-primary/25 p-5"
      style={{
        background:
          "linear-gradient(135deg, color-mix(in oklab, var(--primary) 10%, var(--card)), var(--card))",
      }}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg brand-gradient text-primary-foreground">
            <Sparkles className="size-4" />
          </span>
          <div>
            <div className="text-[15px] font-bold">AI Insights</div>
            <div className="text-[11px] text-muted-foreground">Generated from the last 30 days</div>
          </div>
        </div>
        <span className="rounded-full brand-gradient px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
          AI
        </span>
      </div>
      <ul className="space-y-2.5">
        {items.map((t) => (
          <li key={t} className="flex gap-2.5 text-[13px] leading-relaxed">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
            {t}
          </li>
        ))}
      </ul>
      <div className="mt-4 rounded-xl border border-border bg-card/70 p-3">
        <div className="flex items-center justify-between text-[12px] font-semibold">
          <span>Overall performance score</span>
          <span className="num text-primary">{score}%</span>
        </div>
        <div className="mt-2">
          <Meter value={score} />
        </div>
      </div>
    </motion.div>
  );
}

/* ---------------------------------- ADMIN --------------------------------- */

export function AdminDashboard() {
  const { records, students, openAddStudentModal } = useErp();
  const att = useTodayAttendance();
  const fees = feeCollection();
  const collected = fees.reduce((a, f) => a + f.collected, 0);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Users}
          label="Total Students"
          value={students.length}
          hint="Across 10 sections"
          delta={4}
          index={0}
        />
        <StatCard
          icon={GraduationCap}
          label="Teachers"
          value={25}
          hint="23 present today"
          delta={2}
          tone="success"
          index={1}
        />
        <StatCard
          icon={BookOpen}
          label="Classes"
          value={10}
          hint="Grades 6 to 10"
          index={2}
          tone="warning"
        />
        <StatCard
          icon={Percent}
          label="Today's Attendance"
          value={`${att.pct}%`}
          hint={`${att.present} present · ${att.absent} absent · ${att.late} late`}
          delta={0.8}
          tone="success"
          index={3}
          footer={<Meter value={att.pct} tone="success" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          title="School attendance trend"
          description="Monthly average against the 95% board target"
          className="lg:col-span-2"
          index={0}
        >
          <AttendanceArea data={attendanceTrend()} />
        </Panel>
        <Panel title="Today at a glance" description="Live attendance split" index={1}>
          <DonutChart
            centerValue={`${att.pct}%`}
            centerLabel="Present today"
            data={[
              { name: "Present", value: att.present, color: "var(--chart-2)" },
              { name: "Absent", value: att.absent, color: "var(--destructive)" },
              { name: "Late", value: att.late, color: "var(--chart-3)" },
            ]}
          />
          <div className="mt-2 grid grid-cols-3 gap-2 text-center">
            {[
              ["Present", att.present, "text-success"],
              ["Absent", att.absent, "text-destructive"],
              ["Late", att.late, "text-warning"],
            ].map(([l, v, c]) => (
              <div key={l as string} className="rounded-xl bg-muted/60 py-2">
                <div className={cn("num text-lg font-bold", c as string)}>{v as number}</div>
                <div className="text-[11px] text-muted-foreground">{l as string}</div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          title="Fee collection"
          description={`${inr(collected)} collected this session`}
          index={0}
        >
          <ClassBars
            xKey="month"
            height={230}
            data={fees.map((f) => ({
              month: f.month,
              collected: Math.round(f.collected / 100000),
              pending: Math.round(f.pending / 100000),
            }))}
            keys={[
              { key: "collected", label: "Collected (₹L)", color: "var(--chart-1)" },
              { key: "pending", label: "Pending (₹L)", color: "var(--chart-3)" },
            ]}
          />
        </Panel>
        <Panel title="New admissions" description="Enquiries converted per month" index={1}>
          <TrendLines
            height={230}
            data={ADMISSIONS}
            keys={[
              { key: "enquiries", label: "Enquiries", color: "var(--chart-4)" },
              { key: "admissions", label: "Admissions", color: "var(--chart-2)" },
            ]}
          />
        </Panel>
        <Panel title="Transport status" description="5 routes running" index={2}>
          <ul className="space-y-3">
            {BUSES.map((b) => (
              <li
                key={b.id}
                className="flex items-center gap-3 rounded-xl border border-border p-3"
              >
                <span
                  className={cn(
                    "grid size-9 place-items-center rounded-lg",
                    b.status === "Moving"
                      ? "bg-success-soft text-success"
                      : b.status === "Reached"
                        ? "bg-primary-soft text-primary"
                        : "bg-warning-soft text-warning",
                  )}
                >
                  <Bus className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-semibold">{b.number}</div>
                  <div className="truncate text-[11px] text-muted-foreground">{b.location}</div>
                </div>
                <Pill
                  tone={
                    b.status === "Moving"
                      ? "success"
                      : b.status === "Reached"
                        ? "primary"
                        : "warning"
                  }
                >
                  {b.status}
                </Pill>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Quick actions" description="Everything an administrator does daily" index={0}>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <QuickAction
            icon={UserPlus}
            label="Add Student"
            onClick={() => openAddStudentModal("all")}
          />
          <QuickAction
            icon={GraduationCap}
            label="Add Teacher"
            onClick={() => toast.success("Staff onboarding form opened")}
          />
          <QuickAction
            icon={NotebookPen}
            label="Generate Report Card"
            onClick={() => toast.success("Report card generator queued for Grade 8")}
          />
          <QuickAction
            icon={Send}
            label="Send SMS"
            onClick={() => toast.success("SMS broadcast sent to 300 parents")}
          />
          <QuickAction
            icon={ClipboardCheck}
            label="Attendance Report"
            onClick={() => toast.success("Daily attendance report generated")}
          />
          <QuickAction
            icon={Megaphone}
            label="Issue Circular"
            onClick={() => toast.success("Circular #115 published")}
          />
          <QuickAction
            icon={FileSpreadsheet}
            label="Export Excel"
            onClick={() => toast.success("students-master.xlsx exported")}
          />
          <QuickAction
            icon={FileDown}
            label="Export PDF"
            onClick={() => toast.success("school-summary.pdf exported")}
          />
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Today's events" description="Academic calendar" index={0}>
          <EventList />
        </Panel>
        <Panel title="Recent notifications" index={1}>
          <NotificationFeed />
        </Panel>
        <Panel title="Attendance heatmap" description="Last 5 weeks, school-wide" index={2}>
          <Heatmap days={heatmapDays(11)} />
        </Panel>
      </div>
    </div>
  );
}

/* -------------------------------- PRINCIPAL ------------------------------- */

export function PrincipalDashboard() {
  const att = useTodayAttendance();
  const perf = classPerformance();
  const top = [...STUDENTS].sort((a, b) => b.performance - a.performance).slice(0, 6);
  const weak = [...STUDENTS].sort((a, b) => a.performance - b.performance).slice(0, 6);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Percent}
          label="School attendance"
          value={`${att.pct}%`}
          hint="Board target 95%"
          delta={1.2}
          tone="success"
          index={0}
        />
        <StatCard
          icon={TrendingUp}
          label="Average performance"
          value="74.6%"
          hint="+3.1 vs last quarter"
          delta={3.1}
          index={1}
        />
        <StatCard
          icon={UserCheck}
          label="Teacher attendance"
          value="94.8%"
          hint="23 of 25 present"
          delta={-0.6}
          tone="warning"
          index={2}
        />
        <StatCard
          icon={AlertTriangle}
          label="Students at risk"
          value={28}
          hint="Attendance or marks below threshold"
          tone="danger"
          index={3}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          title="Attendance trend"
          description="School-wide monthly average"
          className="lg:col-span-2"
          index={0}
        >
          <AttendanceArea data={attendanceTrend()} height={280} />
        </Panel>
        <Panel title="Pass distribution" index={1}>
          <DonutChart
            centerValue="92.4%"
            centerLabel="Overall pass"
            data={[
              { name: "Distinction", value: 96, color: "var(--chart-2)" },
              { name: "First class", value: 132, color: "var(--chart-1)" },
              { name: "Pass", value: 49, color: "var(--chart-3)" },
              { name: "Needs support", value: 23, color: "var(--destructive)" },
            ]}
          />
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title="Class performance comparison"
          description="Average marks and attendance by section"
          index={0}
        >
          <ClassBars
            data={perf}
            keys={[
              { key: "average", label: "Avg marks", color: "var(--chart-1)" },
              { key: "attendance", label: "Attendance %", color: "var(--chart-2)" },
            ]}
          />
        </Panel>
        <Panel title="Subject analytics" description="School average per subject" index={1}>
          <ClassBars
            xKey="subject"
            data={subjectAverages()}
            keys={[{ key: "school", label: "School average", color: "var(--chart-4)" }]}
          />
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Top students" description="Ranked by composite score" index={0}>
          <ul className="space-y-2.5">
            {top.map((s, i) => (
              <li key={s.id}>
                <Link
                  to="/app/students/$id"
                  params={{ id: s.id }}
                  className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-muted/60"
                >
                  <span className="num w-5 text-center text-sm font-bold text-muted-foreground">
                    {i + 1}
                  </span>
                  <Avatar src={s.photo} name={s.name} size={32} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-semibold">{s.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      Class {s.classId} · {gradeOf(s.performance)}
                    </div>
                  </div>
                  <Pill tone="success">{s.performance}%</Pill>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Students needing support" description="Flagged for intervention" index={1}>
          <ul className="space-y-2.5">
            {weak.map((s) => (
              <li key={s.id}>
                <Link
                  to="/app/students/$id"
                  params={{ id: s.id }}
                  className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-muted/60"
                >
                  <Avatar src={s.photo} name={s.name} size={32} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-semibold">{s.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      Class {s.classId} · attendance {s.attendance}%
                    </div>
                  </div>
                  <Pill tone="danger">{s.performance}%</Pill>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Teacher performance" description="Rating and attendance" index={2}>
          <ul className="space-y-2.5">
            {TEACHERS.slice(0, 6).map((t) => (
              <li key={t.id} className="flex items-center gap-3 rounded-xl p-2">
                <Avatar src={t.photo} name={t.name} size={32} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-semibold">{t.name}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {t.subject} · {t.experience} yrs
                  </div>
                </div>
                <Pill tone={t.rating >= 4.5 ? "success" : "primary"}>★ {t.rating}</Pill>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Panel
            title="Daily activity heatmap"
            description="Attendance density over the last 5 weeks"
          >
            <Heatmap days={heatmapDays(3)} />
          </Panel>
        </div>
        <AiCard
          score={91}
          items={[
            "Grade 9B attendance dropped 4.2 points this month — the steepest decline school-wide.",
            "Mathematics remains the weakest subject with a 68.4% average; Science leads at 79.1%.",
            "Two teachers have crossed 3 late check-ins this month. Consider a scheduling review.",
            "Recommend PTM prioritisation for the 28 students flagged as at-risk.",
          ]}
        />
      </div>
    </div>
  );
}

/* --------------------------------- TEACHER -------------------------------- */

export function TeacherDashboard() {
  const { session } = useErp();
  const classId = "8A";
  const roster = studentsOf(classId);
  const weak = [...roster].sort((a, b) => a.performance - b.performance).slice(0, 5);
  const { records } = useErp();
  const done = records.some((r) => r.classId === classId);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={CalendarClock}
          label="Today's classes"
          value={5}
          hint="Next: Maths · 09:50 AM"
          index={0}
        />
        <StatCard
          icon={ClipboardCheck}
          label="Attendance pending"
          value={done ? 0 : 1}
          hint={done ? "Class 8A submitted" : "Class 8A not marked yet"}
          tone={done ? "success" : "danger"}
          index={1}
        />
        <StatCard
          icon={NotebookPen}
          label="Homework to review"
          value={19}
          hint="Across 3 assignments"
          tone="warning"
          index={2}
        />
        <StatCard
          icon={Users}
          label="Students in 8A"
          value={roster.length}
          hint="Class teacher"
          index={3}
        />
      </div>

      {!done && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-primary-soft p-4"
        >
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl brand-gradient text-primary-foreground">
              <ClipboardCheck className="size-5" />
            </span>
            <div>
              <div className="text-sm font-bold text-primary">
                Attendance for Class 8A is pending
              </div>
              <div className="text-xs text-primary/80">
                Mark it before 09:30 AM to auto-notify parents.
              </div>
            </div>
          </div>
          <Button asChild>
            <Link to="/app/attendance">
              Take attendance <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </motion.div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          title="Today's timetable"
          description={`${session?.name} · Class 8A`}
          className="lg:col-span-2"
          index={0}
        >
          <ul className="divide-y divide-border">
            {TIMETABLE.slice(0, 7).map((row) => (
              <li key={row.period} className="flex items-center gap-4 py-2.5">
                <span className="num w-28 shrink-0 text-xs text-muted-foreground">
                  {row.period}
                </span>
                <span className="flex-1 text-[13px] font-semibold">{row.Mon}</span>
                <Pill tone={row.Mon === "Break" || row.Mon === "Lunch" ? "neutral" : "primary"}>
                  {row.Mon === "Break" || row.Mon === "Lunch" ? "Recess" : "Class 8A"}
                </Pill>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Class 8A performance" description="Subject-wise vs class average" index={1}>
          <SubjectRadar
            data={SUBJECTS.map((s) => ({
              subject: s,
              student: Math.round(roster.reduce((a, x) => a + x.marks[s], 0) / roster.length),
              classAvg: 72,
            }))}
          />
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Homework status" description="Assignments you created" index={0}>
          <ul className="space-y-3">
            {HOMEWORK.filter((h) => h.classId === "8A").map((h) => (
              <li key={h.id} className="rounded-xl border border-border p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold">{h.title}</span>
                  <Pill tone="primary">{h.subject}</Pill>
                </div>
                <div className="mt-2 flex gap-3 text-[11px] text-muted-foreground">
                  <span className="text-success">{h.submitted} submitted</span>
                  <span className="text-warning">{h.pending} pending</span>
                  <span className="text-destructive">{h.late} late</span>
                </div>
                <div className="mt-2">
                  <Meter value={(h.submitted / 30) * 100} tone="success" />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Students needing attention" index={1}>
          <ul className="space-y-2.5">
            {weak.map((s) => (
              <li key={s.id}>
                <Link
                  to="/app/students/$id"
                  params={{ id: s.id }}
                  className="flex items-center gap-3 rounded-xl p-2 hover:bg-muted/60"
                >
                  <Avatar src={s.photo} name={s.name} size={32} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-semibold">{s.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      Homework {s.homeworkCompletion}% · Attendance {s.attendance}%
                    </div>
                  </div>
                  <Pill tone={perfTone(s.performance)}>{s.performance}%</Pill>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Upcoming exams & notices" index={2}>
          <EventList />
        </Panel>
      </div>

      <AiCard
        score={78}
        items={[
          "Class 8A average attendance slipped from 94.1% to 91.6% over the last three weeks.",
          "Homework completion is 68% — the lowest among Grade 8 sections.",
          "5 students have shown a double-digit drop in Mathematics. Recommend a remedial slot.",
          "English scores improved by 6.4 points after the reading-circle initiative.",
        ]}
      />
    </div>
  );
}

/* --------------------------------- PARENT --------------------------------- */

export function ParentDashboard() {
  const { session, records } = useErp();
  const child = studentById(session?.studentId ?? "") ?? STUDENTS[124];
  const rec = records.find((r) => r.classId === child.classId);
  const todayStatus = rec?.marks[child.id];
  const complaints = COMPLAINTS.filter((c) => c.studentId === child.id);
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card flex flex-wrap items-center gap-5 p-5"
      >
        <Avatar src={child.photo} name={child.name} size={64} ring />
        <div className="min-w-0 flex-1">
          <div className="text-lg font-extrabold">{child.name}</div>
          <div className="text-[13px] text-muted-foreground">
            {child.className}
            {child.section} · Roll {child.roll} · Admission {child.admissionNo}
          </div>
        </div>
        {todayStatus && (
          <Pill
            tone={
              todayStatus === "present"
                ? "success"
                : todayStatus === "absent"
                  ? "danger"
                  : "warning"
            }
          >
            Today: {todayStatus === "halfday" ? "Half day" : todayStatus}
          </Pill>
        )}
        <Button
          variant="outline"
          onClick={() => toast.success("Leave application submitted to class teacher")}
        >
          Apply for leave
        </Button>
        <Button asChild>
          <Link to="/app/report-cards">Download report card</Link>
        </Button>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Percent}
          label="Attendance"
          value={`${child.attendance}%`}
          tone={attendanceTone(child.attendance)}
          hint="This academic year"
          index={0}
          footer={<Meter value={child.attendance} tone={attendanceTone(child.attendance)} />}
        />
        <StatCard
          icon={TrendingUp}
          label="Overall performance"
          value={`${child.performance}%`}
          hint={`Grade ${gradeOf(child.performance)}`}
          tone={perfTone(child.performance)}
          index={1}
        />
        <StatCard
          icon={NotebookPen}
          label="Homework completion"
          value={`${child.homeworkCompletion}%`}
          hint="Last 30 days"
          tone="warning"
          index={2}
        />
        <StatCard
          icon={CreditCard}
          label="Fee status"
          value={child.feeStatus}
          hint={child.feeDue ? `${inr(child.feeDue)} due` : "All dues cleared"}
          tone={child.feeStatus === "Paid" ? "success" : "danger"}
          index={3}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          title="Attendance history"
          description="Month-wise attendance for your child"
          className="lg:col-span-2"
          index={0}
        >
          <TrendLines
            data={attendanceHistory(child)}
            keys={[{ key: "pct", label: "Attendance %", color: "var(--chart-1)" }]}
            domain={[60, 100]}
          />
        </Panel>
        <Panel title="Bus status" description={child.busRoute} index={1}>
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-xl border border-border p-3">
              <span className="grid size-10 place-items-center rounded-xl bg-success-soft text-success animate-pulse-ring">
                <Bus className="size-5" />
              </span>
              <div>
                <div className="text-[13px] font-semibold">{BUSES[0].number}</div>
                <div className="text-[11px] text-muted-foreground">{BUSES[0].location}</div>
              </div>
              <Pill tone="success" className="ml-auto">
                {BUSES[0].status}
              </Pill>
            </div>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl bg-muted/60 py-3">
                <div className="num text-lg font-bold">{BUSES[0].eta}</div>
                <div className="text-[11px] text-muted-foreground">ETA to stop</div>
              </div>
              <div className="rounded-xl bg-muted/60 py-3">
                <div className="num text-lg font-bold">{BUSES[0].speed} km/h</div>
                <div className="text-[11px] text-muted-foreground">Current speed</div>
              </div>
            </div>
            <div className="text-[11px] text-muted-foreground">
              Driver {BUSES[0].driver} · {BUSES[0].driverPhone}
            </div>
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Today's homework" index={0}>
          <ul className="space-y-3">
            {HOMEWORK.filter((h) => h.classId === child.classId).map((h) => (
              <li key={h.id} className="rounded-xl border border-border p-3">
                <div className="flex justify-between gap-2">
                  <span className="text-[13px] font-semibold">{h.title}</span>
                  <Pill tone="primary">{h.subject}</Pill>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{h.description}</p>
                <div className="mt-2 text-[11px] text-muted-foreground">
                  Due {h.due} · {h.teacher}
                </div>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Daily class summary" description={SUMMARIES[0].date} index={1}>
          <div className="space-y-3 text-[13px]">
            <div>
              <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Topics covered
              </div>
              <ul className="space-y-1">
                {SUMMARIES[0].topics.map((t) => (
                  <li key={t} className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-success" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Announcements
              </div>
              <p className="text-muted-foreground">{SUMMARIES[0].announcements}</p>
            </div>
          </div>
        </Panel>
        <Panel title="Teacher remarks" index={2}>
          <ul className="space-y-3">
            {remarksFor(child).map((r) => (
              <li key={r.subject} className="rounded-xl bg-muted/50 p-3">
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="font-semibold text-foreground">{r.teacher}</span>
                  <span>{r.date}</span>
                </div>
                <p className="mt-1 text-[13px]">{r.text}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Announcements & notifications" className="lg:col-span-2" index={0}>
          <NotificationFeed limit={6} />
        </Panel>
        <Panel title="Complaints" description="Raised by teachers" index={1}>
          {complaints.length ? (
            <ul className="space-y-3">
              {complaints.map((c) => (
                <li key={c.id} className="rounded-xl border border-border p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-semibold">{c.type}</span>
                    <Pill tone={c.status === "Resolved" ? "success" : "warning"}>{c.status}</Pill>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{c.note}</p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-xl bg-success-soft p-4 text-[13px] font-semibold text-success">
              No complaints on record. Excellent conduct.
            </div>
          )}
        </Panel>
      </div>

      <AiCard
        score={child.performance}
        items={[
          `Attendance is at ${child.attendance}% — ${child.attendance >= 90 ? "comfortably above" : "below"} the school benchmark of 90%.`,
          `Strongest subject: ${SUBJECTS.reduce((a, b) => (child.marks[a] > child.marks[b] ? a : b))} · Weakest: ${SUBJECTS.reduce((a, b) => (child.marks[a] < child.marks[b] ? a : b))}.`,
          `Homework completion is ${child.homeworkCompletion}%. Consistent evening revision would lift the term average.`,
          "Recommend attending the PTM on 12 August to review the improvement plan.",
        ]}
      />
    </div>
  );
}

/* --------------------------------- STUDENT -------------------------------- */

export function StudentDashboard() {
  const { session } = useErp();
  const me = studentById(session?.studentId ?? "") ?? STUDENTS[124];
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl brand-gradient p-6 text-primary-foreground"
      >
        <div className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-wrap items-center gap-5">
          <Avatar src={me.photo} name={me.name} size={64} />
          <div>
            <div className="text-xl font-extrabold">Hello, {me.name.split(" ")[0]} 👋</div>
            <div className="text-[13px] text-primary-foreground/80">
              {me.className}
              {me.section} · Roll {me.roll} · {me.house}
            </div>
          </div>
          <div className="ml-auto flex gap-6">
            <div>
              <div className="num text-2xl font-bold">{me.attendance}%</div>
              <div className="text-[11px] text-primary-foreground/70">Attendance</div>
            </div>
            <div>
              <div className="num text-2xl font-bold">{gradeOf(me.performance)}</div>
              <div className="text-[11px] text-primary-foreground/70">Grade</div>
            </div>
            <div>
              <div className="num text-2xl font-bold">#{(me.roll % 9) + 1}</div>
              <div className="text-[11px] text-primary-foreground/70">Class rank</div>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Percent}
          label="Attendance"
          value={`${me.attendance}%`}
          tone={attendanceTone(me.attendance)}
          index={0}
          footer={<Meter value={me.attendance} tone={attendanceTone(me.attendance)} />}
        />
        <StatCard
          icon={NotebookPen}
          label="Homework due"
          value={HOMEWORK.filter((h) => h.classId === me.classId).length}
          hint="Next due 3 Aug"
          tone="warning"
          index={1}
        />
        <StatCard
          icon={CalendarClock}
          label="Upcoming exams"
          value={2}
          hint="Unit Test II from 4 Aug"
          index={2}
        />
        <StatCard
          icon={Trophy}
          label="Badges earned"
          value={4}
          hint="2 new this term"
          tone="success"
          index={3}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          title="Subject progress"
          description="Your marks vs class average"
          className="lg:col-span-2"
          index={0}
        >
          <SubjectRadar
            data={SUBJECTS.map((s) => ({ subject: s, student: me.marks[s], classAvg: 72 }))}
          />
        </Panel>
        <Panel title="My badges" description="Earned this academic year" index={1}>
          <div className="grid grid-cols-2 gap-3">
            {AWARDS.slice(0, 4).map((a, i) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 * i, type: "spring", stiffness: 220, damping: 18 }}
                whileHover={{ y: -4, rotate: -1.5 }}
                className="rounded-2xl border border-border bg-card p-3 text-center"
              >
                <div className="mx-auto grid size-11 place-items-center rounded-full brand-gradient text-primary-foreground">
                  <Award className="size-5" />
                </div>
                <div className="mt-2 text-[12px] font-bold">{a.title}</div>
                <div className="text-[10px] text-muted-foreground">{a.description}</div>
              </motion.div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Today's homework" index={0}>
          <ul className="space-y-3">
            {HOMEWORK.filter((h) => h.classId === me.classId).map((h) => (
              <li key={h.id} className="rounded-xl border border-border p-3">
                <div className="flex justify-between gap-2">
                  <span className="text-[13px] font-semibold">{h.title}</span>
                  <Pill tone="warning">Due {h.due.slice(5)}</Pill>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{h.description}</p>
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2"
                  onClick={() => toast.success("Submission uploaded for review")}
                >
                  Submit work
                </Button>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Monthly progress" index={1}>
          <TrendLines
            height={240}
            data={monthlyProgress(me)}
            keys={[
              { key: "score", label: "You", color: "var(--chart-1)" },
              { key: "classAvg", label: "Class", color: "var(--chart-2)" },
            ]}
          />
        </Panel>
        <Panel title="Teacher remarks" index={2}>
          <ul className="space-y-3">
            {remarksFor(me).map((r) => (
              <li key={r.subject} className="rounded-xl bg-muted/50 p-3">
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <MessageSquare className="size-3.5" />
                  <span className="font-semibold text-foreground">{r.teacher}</span> · {r.subject}
                </div>
                <p className="mt-1 text-[13px]">{r.text}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          title="Attendance calendar"
          description="Last 5 weeks"
          className="lg:col-span-2"
          index={0}
        >
          <Heatmap days={heatmapDays(me.roll + 4)} />
        </Panel>
        <Panel title="Upcoming" index={1}>
          <EventList />
        </Panel>
      </div>
    </div>
  );
}

export function DashboardGreeting() {
  const { session } = useErp();
  if (!session) return null;
  const cls = CLASSES.length;
  const hint: Record<string, string> = {
    admin: `Full control over ${STUDENTS.length} students, ${TEACHERS.length} teachers and ${cls} sections.`,
    principal: "School-wide analytics, trends and intervention lists.",
    teacher: "Your classes, attendance and homework for today.",
    parent: "Your child's attendance, homework and progress.",
    student: "Your homework, results and achievements.",
  };
  return <p className="text-sm text-muted-foreground">{hint[session.role]}</p>;
}

export const dashboardIcons = { Clock, IndianRupee };
