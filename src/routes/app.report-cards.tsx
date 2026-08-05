import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "motion/react";
import {
  Award,
  CheckCircle,
  Download,
  FileCheck2,
  FileSpreadsheet,
  Filter,
  GraduationCap,
  Lock,
  Printer,
  Search,
  ShieldAlert,
  Sparkles,
  UserCheck,
  UserRound,
  X,
  ScrollText,
  BadgeCheck,
} from "lucide-react";
import { PageHeader, Panel, Pill, Avatar, perfTone } from "@/components/erp/bits";
import { useErp } from "@/lib/erp/store";
import {
  CLASSES,
  STUDENTS,
  SUBJECTS,
  TEACHERS,
  SCHOOL,
  gradeOf,
  cgpaOf,
  remarksFor,
  type Student,
} from "@/lib/erp/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/report-cards")({
  head: () => ({
    meta: [
      { title: "Report Cards — Oxford High School ERP" },
      {
        name: "description",
        content:
          "Generate and issue official student report cards for Oxford High School.",
      },
    ],
  }),
  component: ReportCardsPage,
});

export function ReportCardsPage() {
  const { session, pushNotification } = useErp();

  // ONLY Principal and Admin can generate report cards
  const canGenerate = session?.role === "admin" || session?.role === "principal";

  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState("all");
  const [generatedMap, setGeneratedMap] = useState<Record<string, { date: string; generatedBy: string }>>({
    [STUDENTS[0].id]: { date: "2026-08-01", generatedBy: "Dr. Meera Raghavan (Principal)" },
    [STUDENTS[1].id]: { date: "2026-08-01", generatedBy: "Dr. Meera Raghavan (Principal)" },
    [STUDENTS[124].id]: { date: "2026-08-02", generatedBy: "Arun Deshpande (Admin)" },
  });

  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [principalRemark, setPrincipalRemark] = useState(
    "Exemplary conduct and strong academic performance throughout Term 1. Keep up the high standards."
  );
  const [isGenerating, setIsGenerating] = useState(false);

  const filteredStudents = STUDENTS.filter((s) => {
    const matchesClass = selectedClass === "all" || s.classId === selectedClass;
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.roll.toString().includes(search) ||
      s.admissionNo.toLowerCase().includes(search.toLowerCase());
    return matchesClass && matchesSearch;
  });

  const handleOpenReportCard = (s: Student) => {
    setSelectedStudent(s);
  };

  const handleGenerate = (s: Student) => {
    if (!canGenerate) {
      toast.error("Access Denied: Only Principal & Admin can generate report cards.", {
        description: "Your current role is restricted from signing or issuing official academic reports.",
      });
      return;
    }

    setIsGenerating(true);
    setTimeout(() => {
      setGeneratedMap((prev) => ({
        ...prev,
        [s.id]: {
          date: new Date().toISOString().slice(0, 10),
          generatedBy: session?.name ?? "Principal / Admin",
        },
      }));

      // Push real-time notification
      pushNotification({
        title: `📄 Report Card Generated for ${s.name}`,
        description: `Official Term 1 Report Card generated and signed by ${session?.name}.`,
        tag: "general",
      });

      toast.success(`Report Card generated & published for ${s.name}!`, {
        description: `Signed by ${session?.name}`,
      });
      setIsGenerating(false);
    }, 600);
  };

  const handleBatchGenerate = () => {
    if (!canGenerate) {
      toast.error("Access Denied: Only Principal & Admin can generate report cards.");
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    const updated: Record<string, { date: string; generatedBy: string }> = { ...generatedMap };
    filteredStudents.slice(0, 20).forEach((s) => {
      updated[s.id] = { date: today, generatedBy: session?.name ?? "Principal" };
    });

    setGeneratedMap(updated);
    toast.success(`Batch generated report cards for ${Math.min(filteredStudents.length, 20)} students!`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Report Cards"
        subtitle="Generate, inspect, and issue official term progress reports."
        actions={
          canGenerate ? (
            <Button size="sm" onClick={handleBatchGenerate}>
              <Sparkles className="size-4 mr-1.5" /> Batch Generate Reports
            </Button>
          ) : (
            <div className="flex items-center gap-1.5 rounded-full bg-amber-100 dark:bg-amber-950/60 px-3 py-1 text-xs font-medium text-amber-800 dark:text-amber-300">
              <Lock className="size-3.5" /> Generation Restricted to Principal & Admin
            </div>
          )
        }
      />

      {/* Role Access Banner */}
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-xs font-medium",
          canGenerate
            ? "border-emerald-200 bg-emerald-50/90 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200"
            : "border-amber-200 bg-amber-50/90 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200"
        )}
      >
        <div className="flex items-center gap-2">
          {canGenerate ? (
            <BadgeCheck className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Lock className="size-5 shrink-0 text-amber-600 dark:text-amber-400" />
          )}
          <div>
            <span className="font-bold text-sm">
              {canGenerate
                ? "Full Authorized Generator Access"
                : "View-Only Access (Principal & Admin Restricted)"}
            </span>
            <p className="mt-0.5 text-[11px] opacity-90">
              {canGenerate
                ? `Logged in as ${session?.role.toUpperCase()} (${session?.name}). You have full authority to generate, sign, and issue student report cards.`
                : `Logged in as ${session?.role.toUpperCase()}. Only the Principal (Dr. Meera Raghavan) and Administrator can generate and sign official report cards.`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-background/80 px-2.5 py-1 text-[11px] font-mono shadow-xs border">
            Role: {session?.role}
          </span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student by name, roll, admission..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap gap-1.5 w-full sm:w-auto">
          {(["all", ...CLASSES.map((c) => c.id)] as string[]).map((cls) => (
            <button
              key={cls}
              onClick={() => setSelectedClass(cls)}
              className={cn(
                "rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
                selectedClass === cls
                  ? "brand-gradient text-primary-foreground border-primary shadow-xs"
                  : "bg-card hover:bg-muted border-border"
              )}
            >
              {cls === "all" ? "All Classes" : cls}
            </button>
          ))}
        </div>
      </div>

      {/* Student Report Cards Table */}
      <Panel title={`Students Directory (${filteredStudents.length})`} description="Academic evaluations & report card issuance status">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b bg-muted/40 font-semibold uppercase text-muted-foreground text-[11px]">
              <tr>
                <th className="p-3">Roll</th>
                <th className="p-3">Student</th>
                <th className="p-3">Class</th>
                <th className="p-3">Attendance</th>
                <th className="p-3">Overall %</th>
                <th className="p-3">Grade & CGPA</th>
                <th className="p-3">Report Card Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredStudents.map((s) => {
                const overall = Math.round(
                  SUBJECTS.reduce((a, x) => a + s.marks[x], 0) / SUBJECTS.length
                );
                const isGenerated = Boolean(generatedMap[s.id]);
                const genData = generatedMap[s.id];

                return (
                  <tr key={s.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-mono font-medium">{s.roll}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar src={s.photo} name={s.name} size={32} />
                        <div>
                          <div className="font-semibold text-sm">{s.name}</div>
                          <div className="text-[11px] text-muted-foreground">
                            Adm: {s.admissionNo} · {s.parentName}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 font-medium">{s.classId}</td>
                    <td className="p-3 font-mono">{s.attendance}%</td>
                    <td className="p-3 font-semibold text-sm">{overall}%</td>
                    <td className="p-3">
                      <div className="flex items-center gap-1.5">
                        <Pill tone={perfTone(overall)}>{gradeOf(overall)}</Pill>
                        <span className="font-mono text-muted-foreground">{cgpaOf(overall)} GPA</span>
                      </div>
                    </td>
                    <td className="p-3">
                      {isGenerated ? (
                        <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                          <CheckCircle className="size-3.5" />
                          <span>Generated ({genData.date})</span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground italic">Pending Generation</span>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => handleOpenReportCard(s)}
                        >
                          <ScrollText className="size-3.5 mr-1" /> View Card
                        </Button>

                        {canGenerate ? (
                          <Button
                            size="xs"
                            onClick={() => handleGenerate(s)}
                            disabled={isGenerating}
                            className={cn(isGenerated && "bg-emerald-600 hover:bg-emerald-700")}
                          >
                            {isGenerated ? "Re-generate" : "⚡ Generate"}
                          </Button>
                        ) : (
                          <Button
                            size="xs"
                            variant="ghost"
                            disabled
                            className="opacity-50 cursor-not-allowed text-muted-foreground"
                            title="Only Principal and Admin can generate report cards"
                          >
                            <Lock className="size-3 mr-1" /> Restricted
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredStudents.length === 0 && (
            <div className="py-12 text-center text-muted-foreground">
              No students found matching filters.
            </div>
          )}
        </div>
      </Panel>

      {/* ─── OFFICIAL REPORT CARD MODAL ─── */}
      {selectedStudent && (
        <Dialog open={Boolean(selectedStudent)} onOpenChange={() => setSelectedStudent(null)}>
          <DialogContent className="sm:max-w-[750px] max-h-[90vh] overflow-y-auto p-6">
            <DialogHeader className="border-b pb-4">
              <div className="flex items-center justify-between">
                <DialogTitle className="text-xl font-bold flex items-center gap-2">
                  <ScrollText className="size-5 text-primary" /> Official Student Report Card
                </DialogTitle>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={() => window.print()}>
                    <Printer className="size-4 mr-1.5" /> Print / PDF
                  </Button>
                  {canGenerate && (
                    <Button
                      size="sm"
                      onClick={() => handleGenerate(selectedStudent)}
                      disabled={isGenerating}
                    >
                      <CheckCircle className="size-4 mr-1.5" /> Sign & Issue
                    </Button>
                  )}
                </div>
              </div>
            </DialogHeader>

            {/* Printable Report Card Content */}
            <div className="space-y-6 pt-2 text-foreground print:p-6 print:bg-white" id="report-card-print">
              {/* Header / Crest */}
              <div className="flex items-center justify-between border-b pb-4">
                <div className="flex items-center gap-3">
                  <img src="/school-logo.svg" alt="Oxford Logo" className="w-14 h-14 object-contain" />
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white leading-tight">
                      {SCHOOL.name}
                    </h2>
                    <p className="text-xs text-muted-foreground">{SCHOOL.address} · Affiliation No. 1030492</p>
                    <p className="text-[11px] font-semibold text-primary mt-0.5">ACADEMIC EVALUATION — TERM 1 ({SCHOOL.session})</p>
                  </div>
                </div>

                <div className="text-right text-xs text-muted-foreground">
                  <div className="font-bold text-foreground">Date: {new Date().toLocaleDateString()}</div>
                  <div>Report Card ID: RC-{selectedStudent.id.toUpperCase()}</div>
                </div>
              </div>

              {/* Student Info Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-muted/40 p-4 rounded-xl border border-border">
                <div>
                  <span className="text-muted-foreground font-medium">Student Name:</span>
                  <div className="font-bold text-sm text-foreground">{selectedStudent.name}</div>
                </div>
                <div>
                  <span className="text-muted-foreground font-medium">Class & Section:</span>
                  <div className="font-semibold text-foreground">{selectedStudent.className}-{selectedStudent.section}</div>
                </div>
                <div>
                  <span className="text-muted-foreground font-medium">Roll Number:</span>
                  <div className="font-semibold text-foreground">{selectedStudent.roll}</div>
                </div>
                <div>
                  <span className="text-muted-foreground font-medium">Admission No:</span>
                  <div className="font-semibold text-foreground">{selectedStudent.admissionNo}</div>
                </div>
                <div>
                  <span className="text-muted-foreground font-medium">Parent / Guardian:</span>
                  <div className="font-semibold text-foreground">{selectedStudent.parentName}</div>
                </div>
                <div>
                  <span className="text-muted-foreground font-medium">Attendance Rate:</span>
                  <div className="font-semibold text-emerald-600 dark:text-emerald-400">{selectedStudent.attendance}%</div>
                </div>
              </div>

              {/* Subject Marks Table */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                  Academic Performance Breakdown
                </h3>
                <table className="w-full text-left text-xs border border-border rounded-xl overflow-hidden">
                  <thead className="bg-muted font-semibold border-b">
                    <tr>
                      <th className="p-2.5">Subject</th>
                      <th className="p-2.5 text-center">Max Marks</th>
                      <th className="p-2.5 text-center">Marks Obtained</th>
                      <th className="p-2.5 text-center">Grade</th>
                      <th className="p-2.5">Teacher Remark</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {SUBJECTS.map((sub) => {
                      const m = selectedStudent.marks[sub];
                      const g = gradeOf(m);
                      return (
                        <tr key={sub} className="hover:bg-muted/20">
                          <td className="p-2.5 font-semibold">{sub}</td>
                          <td className="p-2.5 text-center font-mono text-muted-foreground">100</td>
                          <td className="p-2.5 text-center font-bold text-sm">{m}</td>
                          <td className="p-2.5 text-center">
                            <Pill tone={perfTone(m)}>{g}</Pill>
                          </td>
                          <td className="p-2.5 text-muted-foreground text-[11px]">
                            {m >= 85 ? "Excellent performance" : m >= 70 ? "Good conceptual grasp" : "Needs steady improvement"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Overall Composite Score */}
              {(() => {
                const overall = Math.round(
                  SUBJECTS.reduce((a, x) => a + selectedStudent.marks[x], 0) / SUBJECTS.length
                );
                const totalScore = SUBJECTS.reduce((a, x) => a + selectedStudent.marks[x], 0);

                return (
                  <div className="grid grid-cols-3 gap-3 p-4 bg-primary/5 rounded-xl border border-primary/20 text-center">
                    <div>
                      <div className="text-[11px] font-semibold text-muted-foreground uppercase">Total Score</div>
                      <div className="text-xl font-bold text-primary">{totalScore} / 600</div>
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-muted-foreground uppercase">Percentage & Grade</div>
                      <div className="text-xl font-bold text-primary">{overall}% ({gradeOf(overall)})</div>
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-muted-foreground uppercase">CGPA</div>
                      <div className="text-xl font-bold text-primary">{cgpaOf(overall)} / 10.0</div>
                    </div>
                  </div>
                );
              })()}

              {/* Principal & Class Teacher Remarks */}
              <div className="space-y-3 border-t pt-4">
                <div className="space-y-1">
                  <Label className="text-xs font-bold uppercase text-muted-foreground">
                    Principal's Official Evaluation Note:
                  </Label>
                  {canGenerate ? (
                    <Textarea
                      value={principalRemark}
                      onChange={(e) => setPrincipalRemark(e.target.value)}
                      rows={2}
                      className="text-xs"
                    />
                  ) : (
                    <p className="text-xs italic bg-muted/30 p-2.5 rounded-lg border">
                      "{principalRemark}"
                    </p>
                  )}
                </div>
              </div>

              {/* Signatures & Seal */}
              <div className="grid grid-cols-2 gap-6 pt-6 border-t mt-4">
                <div className="text-center">
                  <div className="font-serif italic text-sm text-slate-700 dark:text-slate-300 font-bold mb-1">
                    Kavya Iyer
                  </div>
                  <div className="border-t pt-1 text-[11px] text-muted-foreground font-semibold">
                    Class Teacher Signature
                  </div>
                </div>

                <div className="text-center relative">
                  <div className="font-serif italic text-sm text-blue-700 dark:text-blue-400 font-bold mb-1 flex items-center justify-center gap-1">
                    <BadgeCheck className="size-4 text-blue-600" /> Dr. Meera Raghavan
                  </div>
                  <div className="border-t pt-1 text-[11px] text-muted-foreground font-semibold">
                    Principal Signature & School Seal
                  </div>
                  <div className="text-[9px] text-blue-600 dark:text-blue-400 font-semibold mt-0.5">
                    AUTHENTICATED REPORT CARD
                  </div>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
