import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Trophy, Lock, Plus, Award, Star, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { PageHeader, Panel, Avatar, Pill } from "@/components/erp/bits";
import { useErp } from "@/lib/erp/store";
import { AWARDS, STUDENTS, CLASSES } from "@/lib/erp/data";
import type { Award as AwardType } from "@/lib/erp/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/achievements")({
  component: AchievementsPage,
});

interface AwardRecord {
  id: string;
  award: AwardType;
  studentId: string;
  studentName: string;
  classId: string;
  photo?: string;
  date: string;
}

const TONE_CLASSES: Record<string, string> = {
  gold: "from-yellow-400 to-amber-500",
  violet: "from-violet-500 to-purple-600",
  emerald: "from-emerald-400 to-teal-500",
  blue: "from-blue-400 to-indigo-500",
  orange: "from-orange-400 to-red-500",
};

function AchievementsPage() {
  const { session } = useErp();
  const canEdit =
    session?.role === "admin" || session?.role === "principal";

  // Pre-populate some existing award records
  const [records, setRecords] = useState<AwardRecord[]>([
    {
      id: "ar-1",
      award: AWARDS[0],
      studentId: STUDENTS[0].id,
      studentName: STUDENTS[0].name,
      classId: STUDENTS[0].classId,
      photo: STUDENTS[0].photo,
      date: "2026-07-31",
    },
    {
      id: "ar-2",
      award: AWARDS[1],
      studentId: STUDENTS[3].id,
      studentName: STUDENTS[3].name,
      classId: STUDENTS[3].classId,
      photo: STUDENTS[3].photo,
      date: "2026-07-28",
    },
    {
      id: "ar-3",
      award: AWARDS[2],
      studentId: STUDENTS[7].id,
      studentName: STUDENTS[7].name,
      classId: STUDENTS[7].classId,
      photo: STUDENTS[7].photo,
      date: "2026-07-25",
    },
    {
      id: "ar-4",
      award: AWARDS[4],
      studentId: STUDENTS[10].id,
      studentName: STUDENTS[10].name,
      classId: STUDENTS[10].classId,
      photo: STUDENTS[10].photo,
      date: "2026-07-22",
    },
    {
      id: "ar-5",
      award: AWARDS[5],
      studentId: STUDENTS[14].id,
      studentName: STUDENTS[14].name,
      classId: STUDENTS[14].classId,
      photo: STUDENTS[14].photo,
      date: "2026-07-18",
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [awardId, setAwardId] = useState(AWARDS[0].id);
  const [studentId, setStudentId] = useState(STUDENTS[0].id);
  const [filterClass, setFilterClass] = useState("all");

  const filtered =
    filterClass === "all"
      ? records
      : records.filter((r) => r.classId === filterClass);

  const handleGrant = () => {
    const award = AWARDS.find((a) => a.id === awardId);
    const student = STUDENTS.find((s) => s.id === studentId);
    if (!award || !student) return;

    const record: AwardRecord = {
      id: `ar-${Date.now()}`,
      award,
      studentId: student.id,
      studentName: student.name,
      classId: student.classId,
      photo: student.photo,
      date: new Date().toISOString().slice(0, 10),
    };
    setRecords((prev) => [record, ...prev]);
    toast.success(`"${award.title}" awarded to ${student.name}!`);
    setShowForm(false);
  };

  const handleRevoke = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
    toast.success("Achievement revoked.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Achievements"
        subtitle={
          canEdit
            ? "Grant and manage student awards and achievements."
            : "View-only access — only Admin and Principal can manage awards."
        }
        actions={
          canEdit ? (
            <Button size="sm" onClick={() => setShowForm((v) => !v)}>
              {showForm ? (
                <>
                  <X className="size-4" /> Cancel
                </>
              ) : (
                <>
                  <Plus className="size-4" /> Grant award
                </>
              )}
            </Button>
          ) : (
            <div className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs text-muted-foreground">
              <Lock className="size-3" /> View only
            </div>
          )
        }
      />

      {/* Award categories showcase */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {AWARDS.map((a) => (
          <div
            key={a.id}
            className={cn(
              "flex flex-col items-center gap-2 rounded-2xl bg-gradient-to-br p-4 text-white shadow-md",
              TONE_CLASSES[a.tone] ?? "from-gray-400 to-gray-600",
            )}
          >
            <div className="grid size-9 place-items-center rounded-full bg-white/20">
              <Award className="size-5" />
            </div>
            <p className="text-center text-[11px] font-bold leading-tight">
              {a.title}
            </p>
          </div>
        ))}
      </div>

      {/* Grant form — admin / principal only */}
      <AnimatePresence>
        {canEdit && showForm && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <Panel title="Grant a new award">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label>Award</Label>
                  <Select value={awardId} onValueChange={setAwardId}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {AWARDS.map((a) => (
                        <SelectItem key={a.id} value={a.id}>
                          {a.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Student</Label>
                  <Select value={studentId} onValueChange={setStudentId}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="max-h-60">
                      {STUDENTS.slice(0, 60).map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.name} — {s.classId} (Roll {s.roll})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="sm:col-span-3 flex justify-end">
                  <Button onClick={handleGrant}>
                    <Star className="size-4" /> Grant achievement
                  </Button>
                </div>
              </div>
            </Panel>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter by class */}
      <div className="flex flex-wrap gap-2">
        {(["all", ...CLASSES.map((c) => c.id)] as string[]).map((cls) => (
          <button
            key={cls}
            onClick={() => setFilterClass(cls)}
            className={cn(
              "rounded-xl border px-4 py-2 text-sm font-medium transition-colors",
              filterClass === cls
                ? "brand-gradient text-primary-foreground border-primary shadow-sm"
                : "bg-muted/40 hover:bg-muted border-border",
            )}
          >
            {cls === "all" ? "All Classes" : cls}
          </button>
        ))}
      </div>

      {/* Records list */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((r, i) => (
          <motion.div
            key={r.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05, type: "spring", stiffness: 220, damping: 18 }}
            className="relative flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm"
          >
            {canEdit && (
              <button
                onClick={() => handleRevoke(r.id)}
                className="absolute right-3 top-3 grid size-6 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
              >
                <X className="size-3.5" />
              </button>
            )}
            <div
              className={cn(
                "grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-md",
                TONE_CLASSES[r.award.tone] ?? "from-gray-400 to-gray-600",
              )}
            >
              <Trophy className="size-6" />
            </div>
            <div className="min-w-0 flex-1 pr-6">
              <p className="font-bold text-sm">{r.award.title}</p>
              <p className="text-xs text-muted-foreground line-clamp-1">
                {r.award.description}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <Avatar src={r.photo ?? ""} name={r.studentName} size={20} />
                <span className="text-xs font-medium">{r.studentName}</span>
                <Pill tone="neutral">{r.classId}</Pill>
              </div>
              <p className="mt-1 text-[10px] text-muted-foreground">
                Awarded on {r.date}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center text-muted-foreground">
          <Trophy className="mb-2 size-8 opacity-30" />
          <p className="text-sm">No achievements recorded for this class.</p>
        </div>
      )}

      {!canEdit && (
        <p className="flex items-center gap-1.5 rounded-xl bg-muted/50 px-4 py-3 text-xs text-muted-foreground">
          <Lock className="size-3.5 shrink-0" />
          You have view-only access. Only Admin and Principal can grant or revoke achievements.
        </p>
      )}
    </div>
  );
}
