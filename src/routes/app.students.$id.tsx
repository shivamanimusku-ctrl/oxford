import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  Activity,
  ArrowLeft,
  Award,
  Bus,
  CalendarCheck,
  Download,
  Droplet,
  Heart,
  Home,
  MessageSquare,
  Phone,
  Printer,
  Send,
  ShieldAlert,
  Sparkles,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, Meter, Panel, Pill, attendanceTone, perfTone } from "@/components/erp/bits";
import { Heatmap, SubjectRadar, TrendLines } from "@/components/erp/charts";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AWARDS,
  COMPLAINTS,
  HOMEWORK,
  SUBJECTS,
  attendanceHistory,
  cgpaOf,
  gradeOf,
  heatmapDays,
  monthlyProgress,
  remarksFor,
  studentById,
} from "@/lib/erp/data";
import { useErp } from "@/lib/erp/store";

export const Route = createFileRoute("/app/students/$id")({
  head: () => ({
    meta: [
      { title: "Student profile — Oxford High School ERP" },
      {
        name: "description",
        content:
          "Complete student record: attendance, marks, remarks, awards, complaints and AI insights.",
      },
      { property: "og:title", content: "Student Profile — Oxford High School ERP" },
      {
        property: "og:description",
        content: "360° student record with academics, conduct and AI-generated insights.",
      },
    ],
  }),
  component: StudentProfile,
  notFoundComponent: () => (
    <div className="p-8 text-center text-muted-foreground">Student not found.</div>
  ),
});

function Field({ icon: Icon, label, value }: { icon: typeof Phone; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-muted/50 p-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
      <div className="min-w-0">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </div>
        <div className="text-[13px] font-medium">{value}</div>
      </div>
    </div>
  );
}

function StudentProfile() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { records } = useErp();
  const s = studentById(id);

  if (!s) return <div className="p-8 text-center text-muted-foreground">Student not found.</div>;

  const rec = records.find((r) => r.classId === s.classId);
  const today = rec?.marks[s.id];
  const complaints = COMPLAINTS.filter((c) => c.studentId === s.id);
  const overall = Math.round(SUBJECTS.reduce((a, x) => a + s.marks[x], 0) / SUBJECTS.length);
  const strongest = SUBJECTS.reduce((a, b) => (s.marks[a] > s.marks[b] ? a : b));
  const weakest = SUBJECTS.reduce((a, b) => (s.marks[a] < s.marks[b] ? a : b));

  return (
    <div>
      <button
        onClick={() => navigate({ to: "/app/students", search: { cls: "all" } })}
        className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to students
      </button>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card relative overflow-hidden p-6"
      >
        <div
          className="pointer-events-none absolute -right-24 -top-28 size-72 rounded-full opacity-10"
          style={{ background: "var(--gradient-brand)" }}
        />
        <div className="relative flex flex-wrap items-start gap-6">
          <Avatar src={s.photo} name={s.name} size={92} ring />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-extrabold">{s.name}</h1>
              <Pill tone={s.status === "Active" ? "success" : "warning"}>{s.status}</Pill>
              {today && (
                <Pill
                  tone={today === "present" ? "success" : today === "absent" ? "danger" : "warning"}
                >
                  Today: {today}
                </Pill>
              )}
            </div>
            <p className="mt-1 text-[13px] text-muted-foreground">
              {s.className}-{s.section} · Roll {s.roll} · Admission {s.admissionNo} · {s.house}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Attendance", `${s.attendance}%`, attendanceTone(s.attendance)],
                ["Overall grade", gradeOf(overall), perfTone(overall)],
                ["CGPA", `${cgpaOf(overall)}`, "primary"],
                [
                  "Homework",
                  `${s.homeworkCompletion}%`,
                  s.homeworkCompletion > 80 ? "success" : "warning",
                ],
              ].map(([l, v]) => (
                <div key={l as string} className="rounded-xl border border-border bg-card/70 p-3">
                  <div className="num text-xl font-bold">{v as string}</div>
                  <div className="text-[11px] text-muted-foreground">{l as string}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Button
              onClick={() => {
                if (session?.role === "admin" || session?.role === "principal") {
                  toast.success(`Report Card generated & signed for ${s.name}`, {
                    description: `Signed by ${session?.name}`,
                  });
                  navigate({ to: "/app/report-cards" });
                } else {
                  toast.info(`Opening ${s.name}'s Report Card view`, {
                    description: "Note: Report card generation is restricted to Principal and Admin.",
                  });
                  navigate({ to: "/app/report-cards" });
                }
              }}
            >
              <Download className="size-4" /> Report card
            </Button>
            <Button
              variant="outline"
              onClick={() => toast.success("SMS sent to parent", { description: s.parentPhone })}
            >
              <Send className="size-4" /> Message parent
            </Button>
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="size-4" /> Print profile
            </Button>
          </div>
        </div>
      </motion.div>

      <div className="mt-6">
        <Tabs defaultValue="overview">
          <TabsList className="flex-wrap">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="academics">Academics</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="homework">Homework</TabsTrigger>
            <TabsTrigger value="conduct">Conduct & awards</TabsTrigger>
            <TabsTrigger value="ai">AI insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-4">
            <div className="grid gap-4 lg:grid-cols-3">
              <Panel title="Personal details" className="lg:col-span-2">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field icon={Droplet} label="Blood group" value={s.bloodGroup} />
                  <Field icon={CalendarCheck} label="Date of birth" value={s.dob} />
                  <Field
                    icon={UserRound}
                    label="Parent / guardian"
                    value={`${s.parentName} · ${s.parentOccupation}`}
                  />
                  <Field icon={Phone} label="Parent phone" value={s.parentPhone} />
                  <Field icon={Phone} label="Student phone" value={s.phone} />
                  <Field icon={ShieldAlert} label="Emergency contact" value={s.emergencyContact} />
                  <Field icon={Home} label="Address" value={s.address} />
                  <Field
                    icon={Bus}
                    label="Transport"
                    value={`${s.busRoute} · Stop ${(s.roll % 10) + 1}`}
                  />
                  <Field icon={Heart} label="Medical notes" value={s.medicalNotes} />
                  <Field icon={Activity} label="Behaviour score" value={`${s.behaviour}/100`} />
                </div>
              </Panel>
              <div className="space-y-4">
                <Panel title="Performance trend" description="Monthly composite score">
                  <TrendLines
                    height={200}
                    data={monthlyProgress(s)}
                    keys={[
                      { key: "score", label: "Student", color: "var(--chart-1)" },
                      { key: "classAvg", label: "Class", color: "var(--chart-2)" },
                    ]}
                  />
                </Panel>
                <Panel title="Teacher remarks">
                  <ul className="space-y-3">
                    {remarksFor(s).map((r) => (
                      <li key={r.subject} className="rounded-xl bg-muted/50 p-3">
                        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                          <MessageSquare className="size-3.5" />
                          <span className="font-semibold text-foreground">{r.teacher}</span> ·{" "}
                          {r.subject} · {r.date}
                        </div>
                        <p className="mt-1 text-[13px]">{r.text}</p>
                      </li>
                    ))}
                  </ul>
                </Panel>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="academics" className="mt-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Panel title="Subject marks" description="Latest assessment">
                <ul className="space-y-3">
                  {SUBJECTS.map((sub) => (
                    <li key={sub}>
                      <div className="mb-1 flex items-center justify-between text-[13px]">
                        <span className="font-semibold">{sub}</span>
                        <span className="num text-muted-foreground">
                          {s.marks[sub]} / 100 · {gradeOf(s.marks[sub])}
                        </span>
                      </div>
                      <Meter value={s.marks[sub]} tone={perfTone(s.marks[sub])} />
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex gap-2">
                  <Button className="flex-1" asChild>
                    <Link to="/app/report-cards">Open report card</Link>
                  </Button>
                </div>
              </Panel>
              <Panel title="Subject radar" description="Student vs class average">
                <SubjectRadar
                  data={SUBJECTS.map((x) => ({ subject: x, student: s.marks[x], classAvg: 72 }))}
                />
              </Panel>
            </div>
          </TabsContent>

          <TabsContent value="attendance" className="mt-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Panel title="Attendance history" description="Month-wise percentage">
                <TrendLines
                  data={attendanceHistory(s)}
                  keys={[{ key: "pct", label: "Attendance %", color: "var(--chart-1)" }]}
                  domain={[60, 100]}
                />
              </Panel>
              <Panel title="Attendance heatmap" description="Last 5 weeks">
                <div className="max-w-sm">
                  <Heatmap days={heatmapDays(s.roll * 3)} />
                </div>
              </Panel>
            </div>
          </TabsContent>

          <TabsContent value="homework" className="mt-4">
            <Panel title="Assignments" description={`Completion rate ${s.homeworkCompletion}%`}>
              <ul className="space-y-3">
                {HOMEWORK.filter((h) => h.classId === s.classId)
                  .concat(HOMEWORK.slice(0, 2))
                  .map((h, i) => (
                    <li
                      key={h.id + i}
                      className="flex flex-wrap items-center gap-3 rounded-xl border border-border p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-semibold">{h.title}</div>
                        <div className="text-[11px] text-muted-foreground">
                          {h.subject} · due {h.due} · {h.teacher}
                        </div>
                      </div>
                      <Pill tone={i % 3 === 0 ? "success" : i % 3 === 1 ? "warning" : "danger"}>
                        {i % 3 === 0 ? "Submitted" : i % 3 === 1 ? "Pending" : "Late submission"}
                      </Pill>
                    </li>
                  ))}
              </ul>
            </Panel>
          </TabsContent>

          <TabsContent value="conduct" className="mt-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Panel title="Awards & achievements">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {AWARDS.slice(0, (s.roll % 3) + 3).map((a, i) => (
                    <motion.div
                      key={a.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.06, type: "spring", stiffness: 220, damping: 18 }}
                      whileHover={{ y: -4 }}
                      className="rounded-2xl border border-border p-3 text-center"
                    >
                      <div className="mx-auto grid size-10 place-items-center rounded-full brand-gradient text-primary-foreground">
                        <Award className="size-5" />
                      </div>
                      <div className="mt-2 text-[12px] font-bold">{a.title}</div>
                      <div className="text-[10px] text-muted-foreground">{a.description}</div>
                    </motion.div>
                  ))}
                </div>
              </Panel>
              <Panel title="Complaints & behaviour">
                {complaints.length ? (
                  <ul className="space-y-3">
                    {complaints.map((c) => (
                      <li key={c.id} className="rounded-xl border border-border p-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[13px] font-semibold">{c.type}</span>
                          <Pill tone={c.status === "Resolved" ? "success" : "warning"}>
                            {c.status}
                          </Pill>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">{c.note}</p>
                        <div className="mt-1 text-[11px] text-muted-foreground/80">
                          {c.raisedBy} · {c.date}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="rounded-xl bg-success-soft p-4 text-[13px] font-semibold text-success">
                    No complaints on record.
                  </div>
                )}
                <div className="mt-4 rounded-xl bg-muted/50 p-3">
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Behaviour score
                  </div>
                  <Meter value={s.behaviour} tone={s.behaviour > 85 ? "success" : "warning"} />
                </div>
              </Panel>
            </div>
          </TabsContent>

          <TabsContent value="ai" className="mt-4">
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <div
                  className="rounded-2xl border border-primary/25 p-6"
                  style={{
                    background:
                      "linear-gradient(135deg, color-mix(in oklab, var(--primary) 10%, var(--card)), var(--card))",
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span className="grid size-9 place-items-center rounded-xl brand-gradient text-primary-foreground">
                      <Sparkles className="size-4" />
                    </span>
                    <div>
                      <div className="font-bold">AI Insights for {s.name}</div>
                      <div className="text-[11px] text-muted-foreground">
                        Model: OHS-Insight v3 · updated today
                      </div>
                    </div>
                    <span className="ml-auto rounded-full brand-gradient px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                      AI
                    </span>
                  </div>
                  <ul className="mt-4 space-y-2.5 text-[13px] leading-relaxed">
                    {[
                      `Attendance is ${s.attendance}% — ${s.attendance < 90 ? `a decline of ${(97 - s.attendance).toFixed(1)} points versus the term start.` : "consistently above the school benchmark."}`,
                      `${weakest} is the weakest subject at ${s.marks[weakest]}%, ${Math.max(1, s.marks[strongest] - s.marks[weakest])} points below ${strongest}.`,
                      `Homework completion is ${s.homeworkCompletion}%${s.homeworkCompletion < 75 ? " — a leading indicator of the next assessment dip." : " and trending upward."}`,
                      s.attendance < 90 || s.homeworkCompletion < 70
                        ? "Recommend a parent meeting within the next 10 days."
                        : "No intervention required this cycle; keep monitoring monthly.",
                      `Recommend extra ${weakest} practice — 20 minutes daily, focused on application-type questions.`,
                    ].map((t) => (
                      <li key={t} className="flex gap-2.5">
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <Panel title="Overall performance score">
                <div className="grid place-items-center py-6">
                  <div className="num text-5xl font-extrabold text-primary">{overall}%</div>
                  <div className="mt-1 text-[13px] text-muted-foreground">
                    Grade {gradeOf(overall)} · CGPA {cgpaOf(overall)}
                  </div>
                  <div className="mt-4 w-full">
                    <Meter value={overall} />
                  </div>
                </div>
                <Button
                  className="w-full"
                  onClick={() =>
                    toast.success("Parent meeting request sent", {
                      description: `${s.parentName} · ${s.parentPhone}`,
                    })
                  }
                >
                  Request parent meeting
                </Button>
              </Panel>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
