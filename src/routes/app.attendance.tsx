import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CheckCircle2,
  CircleSlash,
  Clock,
  Download,
  MessageCircle,
  PieChart as PieIcon,
  Send,
  Smartphone,
  Timer,
  UserCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, Meter, PageHeader, Panel, Pill, StatCard } from "@/components/erp/bits";
import {
  AttendanceArea,
  ClassBars,
  DonutChart,
  Heatmap,
  TrendLines,
} from "@/components/erp/charts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CLASSES,
  MONTHS,
  SCHOOL,
  attendanceTrend,
  classPerformance,
  heatmapDays,
  studentsOf,
  weeklyAttendance,
  type AttendanceStatus,
} from "@/lib/erp/data";
import { TODAY, useErp } from "@/lib/erp/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/attendance")({
  head: () => ({
    meta: [
      { title: "Attendance — Oxford High School ERP" },
      {
        name: "description",
        content: "One-click class attendance with instant parent SMS and WhatsApp notifications.",
      },
      { property: "og:title", content: "Attendance Module — Oxford High School ERP" },
      {
        property: "og:description",
        content: "Mark, submit and analyse attendance with live charts and parent alerts.",
      },
    ],
  }),
  component: AttendancePage,
});

const STATUSES: {
  key: AttendanceStatus;
  label: string;
  tone: string;
  icon: typeof CheckCircle2;
}[] = [
  { key: "present", label: "Present", tone: "success", icon: CheckCircle2 },
  { key: "absent", label: "Absent", tone: "danger", icon: CircleSlash },
  { key: "late", label: "Late", tone: "warning", icon: Clock },
  { key: "halfday", label: "Half Day", tone: "primary", icon: Timer },
];

const btnTone: Record<string, string> = {
  success:
    "data-[on=true]:bg-success data-[on=true]:text-success-foreground data-[on=true]:border-success",
  danger:
    "data-[on=true]:bg-destructive data-[on=true]:text-destructive-foreground data-[on=true]:border-destructive",
  warning:
    "data-[on=true]:bg-warning data-[on=true]:text-warning-foreground data-[on=true]:border-warning",
  primary:
    "data-[on=true]:bg-primary data-[on=true]:text-primary-foreground data-[on=true]:border-primary",
};

function AttendancePage() {
  const { session, saveAttendance, recordFor, pushNotification } = useErp();
  const navigate = useNavigate();

  useEffect(() => {
    if (session && session.role === "student") {
      navigate({ to: "/app" });
    }
  }, [session, navigate]);

  const [classId, setClassId] = useState("8A");
  const [date, setDate] = useState(TODAY);
  const [query, setQuery] = useState("");
  const [marks, setMarks] = useState<Record<string, AttendanceStatus>>({});
  const [confirm, setConfirm] = useState(false);
  const [step, setStep] = useState(0);

  const roster = useMemo(() => studentsOf(classId), [classId]);

  if (session?.role === "student") return null;
  const saved = recordFor(classId, date);
  const current = saved?.marks ?? marks;
  const visible = roster.filter((s) => s.name.toLowerCase().includes(query.toLowerCase()));

  const counts = STATUSES.reduce(
    (acc, s) => ({ ...acc, [s.key]: Object.values(current).filter((v) => v === s.key).length }),
    {} as Record<AttendanceStatus, number>,
  );
  const marked = Object.keys(current).length;
  const pct = marked
    ? Number((((counts.present + counts.halfday * 0.5) / roster.length) * 100).toFixed(1))
    : 0;
  const absentees = roster.filter((s) => current[s.id] === "absent");

  function setMark(id: string, status: AttendanceStatus) {
    if (saved) return;
    setMarks((m) => ({ ...m, [id]: status }));
  }

  function markAll(status: AttendanceStatus) {
    if (saved) return;
    setMarks(Object.fromEntries(roster.map((s) => [s.id, status])));
  }

  function submit() {
    if (marked < roster.length) {
      toast.error(`${roster.length - marked} students are still unmarked`, {
        description: "Use “Mark all present” and then adjust the exceptions.",
      });
      return;
    }
    saveAttendance({
      classId,
      date,
      marks,
      submittedBy: session?.name ?? "Class Teacher",
      submittedAt: "09:12 AM",
    });
    pushNotification({
      title: "Attendance marked",
      body: `Class ${classId} attendance submitted — ${counts.present} present, ${counts.absent} absent.`,
      type: "attendance",
    });
    setConfirm(true);
    setStep(0);
    [1, 2, 3].forEach((s) => setTimeout(() => setStep(s), 700 * s));
  }

  const dailyReport = STATUSES.map((s) => ({
    name: s.label,
    value: counts[s.key] || 0,
    color:
      s.tone === "success"
        ? "var(--chart-2)"
        : s.tone === "danger"
          ? "var(--destructive)"
          : s.tone === "warning"
            ? "var(--chart-3)"
            : "var(--chart-1)",
  }));

  return (
    <div>
      <PageHeader
        title="Attendance"
        subtitle="Mark attendance in one click — parents are notified automatically."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => toast.success("Daily attendance report exported (PDF)")}
            >
              <Download className="size-4" /> Daily report
            </Button>
            <Button
              variant="outline"
              onClick={() => toast.success("Monthly attendance workbook exported (Excel)")}
            >
              <Download className="size-4" /> Monthly report
            </Button>
          </>
        }
      />

      <Panel className="mb-6" index={0}>
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Class
            </label>
            <Select
              value={classId}
              onValueChange={(v) => {
                setClassId(v);
                setMarks({});
              }}
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CLASSES.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Date
            </label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-[170px]"
            />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Search student
            </label>
            <Input
              placeholder="Search by name…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => markAll("present")} disabled={!!saved}>
              <UserCheck className="size-4" /> Mark all present
            </Button>
            <Button onClick={submit} disabled={!!saved}>
              {saved ? "Submitted" : "Submit attendance"}
            </Button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl bg-muted/50 p-3 text-[13px]">
          <span className="font-semibold">{CLASSES.find((c) => c.id === classId)?.label}</span>
          <span className="text-muted-foreground">
            Class teacher: {CLASSES.find((c) => c.id === classId)?.classTeacher}
          </span>
          <span className="text-muted-foreground">
            {CLASSES.find((c) => c.id === classId)?.room}
          </span>
          <span className="ml-auto text-muted-foreground">
            Marked <span className="num font-bold text-foreground">{marked}</span> / {roster.length}
          </span>
          <div className="w-32">
            <Meter value={(marked / roster.length) * 100} />
          </div>
          {saved && (
            <Pill tone="success">
              <CheckCircle2 className="size-3" /> Submitted at {saved.submittedAt}
            </Pill>
          )}
        </div>
      </Panel>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={CheckCircle2}
          label="Present"
          value={counts.present || 0}
          tone="success"
          index={0}
        />
        <StatCard
          icon={CircleSlash}
          label="Absent"
          value={counts.absent || 0}
          tone="danger"
          index={1}
        />
        <StatCard icon={Clock} label="Late" value={counts.late || 0} tone="warning" index={2} />
        <StatCard
          icon={PieIcon}
          label="Attendance %"
          value={`${pct}%`}
          tone="primary"
          index={3}
          footer={<Meter value={pct} />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          title={`Roster — ${CLASSES.find((c) => c.id === classId)?.label}`}
          description="Tap a status for each student. One click, no forms."
          className="lg:col-span-2"
          index={0}
        >
          <div className="scrollbar-slim max-h-[560px] space-y-2 overflow-y-auto pr-1">
            {visible.map((s, i) => {
              const status = current[s.id];
              return (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.012, 0.3) }}
                  className={cn(
                    "flex flex-wrap items-center gap-3 rounded-xl border p-2.5 transition-colors",
                    status ? "border-border bg-muted/30" : "border-border",
                  )}
                >
                  <span className="num w-7 text-center text-xs font-bold text-muted-foreground">
                    {s.roll}
                  </span>
                  <Avatar src={s.photo} name={s.name} size={34} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-semibold">{s.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      Attendance {s.attendance}% · {s.parentName}
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    {STATUSES.map((st) => (
                      <button
                        key={st.key}
                        data-on={status === st.key}
                        onClick={() => setMark(s.id, st.key)}
                        disabled={!!saved}
                        className={cn(
                          "flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-semibold text-muted-foreground transition-all hover:border-foreground/30 hover:text-foreground disabled:opacity-70",
                          btnTone[st.tone],
                        )}
                      >
                        <st.icon className="size-3.5" />
                        <span className="hidden sm:inline">{st.label}</span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Today's split" description="Live as you mark" index={1}>
            <DonutChart
              data={
                dailyReport.filter((d) => d.value > 0).length
                  ? dailyReport
                  : [{ name: "Unmarked", value: 1, color: "var(--muted)" }]
              }
              centerValue={`${pct}%`}
              centerLabel="Attendance"
              height={220}
            />
          </Panel>
          <Panel title="Absentee list" description="Auto-generated on submit" index={2}>
            {absentees.length ? (
              <ul className="space-y-2">
                {absentees.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center gap-2.5 rounded-xl bg-destructive-soft/60 p-2.5"
                  >
                    <Avatar src={s.photo} name={s.name} size={28} />
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-semibold">{s.name}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {s.parentName} · {s.parentPhone}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13px] text-muted-foreground">No absentees marked yet.</p>
            )}
          </Panel>
        </div>
      </div>

      <div className="mt-6">
        <Tabs defaultValue="daily">
          <TabsList>
            <TabsTrigger value="daily">Daily report</TabsTrigger>
            <TabsTrigger value="weekly">Weekly report</TabsTrigger>
            <TabsTrigger value="monthly">Monthly report</TabsTrigger>
            <TabsTrigger value="heatmap">Heatmap</TabsTrigger>
          </TabsList>
          <TabsContent value="daily" className="mt-4">
            <Panel title="Class-wise attendance today">
              <ClassBars
                data={classPerformance()}
                keys={[{ key: "attendance", label: "Attendance %", color: "var(--chart-2)" }]}
              />
            </Panel>
          </TabsContent>
          <TabsContent value="weekly" className="mt-4">
            <Panel title="This week — present vs absent">
              <ClassBars
                xKey="day"
                data={weeklyAttendance()}
                keys={[
                  { key: "present", label: "Present", color: "var(--chart-2)" },
                  { key: "absent", label: "Absent", color: "var(--destructive)" },
                ]}
              />
            </Panel>
          </TabsContent>
          <TabsContent value="monthly" className="mt-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Panel title="Monthly attendance trend">
                <AttendanceArea data={attendanceTrend()} />
              </Panel>
              <Panel title="Section comparison">
                <TrendLines
                  data={MONTHS.slice(0, 6).map((m, i) => ({
                    month: m,
                    "8A": 92 + ((i * 3) % 5),
                    "9A": 90 + ((i * 2) % 6),
                    "10A": 94 + ((i * 4) % 4),
                  }))}
                  keys={[
                    { key: "8A", label: "Class 8A", color: "var(--chart-1)" },
                    { key: "9A", label: "Class 9A", color: "var(--chart-3)" },
                    { key: "10A", label: "Class 10A", color: "var(--chart-2)" },
                  ]}
                  domain={[85, 100]}
                />
              </Panel>
            </div>
          </TabsContent>
          <TabsContent value="heatmap" className="mt-4">
            <Panel title="Attendance heatmap" description="Last 5 weeks for the selected class">
              <div className="max-w-md">
                <Heatmap days={heatmapDays(classId.charCodeAt(0) + classId.charCodeAt(1))} />
              </div>
            </Panel>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent className="max-w-lg p-0 overflow-hidden">
          <div className="brand-gradient p-6 text-primary-foreground">
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 16 }}
              className="mx-auto grid size-14 place-items-center rounded-full bg-white/20"
            >
              <CheckCircle2 className="size-8" />
            </motion.div>
            <h2 className="mt-3 text-center text-xl font-extrabold">
              Attendance Saved Successfully
            </h2>
            <p className="mt-1 text-center text-[13px] text-primary-foreground/80">
              Class {classId} · {date} · {counts.present} present, {counts.absent} absent,{" "}
              {counts.late} late
            </p>
          </div>
          <div className="space-y-3 p-6">
            <AnimatePresence>
              {[
                {
                  icon: Smartphone,
                  label: "SMS sent to parents",
                  detail: `${absentees.length} absentee alerts delivered`,
                  show: step >= 1,
                },
                {
                  icon: MessageCircle,
                  label: "WhatsApp notification sent",
                  detail: "Delivered via school business account",
                  show: step >= 2,
                },
                {
                  icon: Send,
                  label: "Parents notified successfully",
                  detail: "Read receipts will sync in the parent portal",
                  show: step >= 3,
                },
              ].map((s) =>
                s.show ? (
                  <motion.div
                    key={s.label}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3 rounded-xl border border-success/30 bg-success-soft p-3"
                  >
                    <span className="grid size-9 place-items-center rounded-lg bg-success text-success-foreground">
                      <s.icon className="size-4" />
                    </span>
                    <div>
                      <div className="text-[13px] font-bold text-success">{s.label}</div>
                      <div className="text-[11px] text-success/80">{s.detail}</div>
                    </div>
                    <CheckCircle2 className="ml-auto size-4 text-success" />
                  </motion.div>
                ) : null,
              )}
            </AnimatePresence>

            {absentees.length > 0 && (
              <div className="rounded-xl border border-border bg-muted/40 p-4 text-[13px] leading-relaxed">
                <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <MessageCircle className="size-3.5" /> Message preview
                </div>
                <p>Dear Parent,</p>
                <p className="mt-1">
                  Your child <span className="font-semibold">{absentees[0].name}</span> was absent
                  today.
                </p>
                <p className="mt-1 text-muted-foreground">
                  Date: {date}
                  <br />
                  Status: Absent
                  <br />
                  Teacher: {session?.name}
                  <br />
                </p>
                <p className="mt-1">
                  Regards,
                  <br />
                  {SCHOOL.name}
                </p>
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => toast.success("Absentee list exported (PDF)")}
              >
                <Download className="size-4" /> Export absentees
              </Button>
              <Button className="flex-1" onClick={() => setConfirm(false)}>
                Done
              </Button>
            </div>
            <p className="text-center text-[11px] text-muted-foreground">
              <Users className="mr-1 inline size-3" /> Demo environment — no real SMS or WhatsApp
              messages are sent.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
