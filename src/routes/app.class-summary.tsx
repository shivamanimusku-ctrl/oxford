import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Table2, Lock, Plus, CheckCircle2, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { PageHeader, Panel, Pill } from "@/components/erp/bits";
import { useErp } from "@/lib/erp/store";
import { SUMMARIES, CLASSES } from "@/lib/erp/data";
import type { ClassSummary } from "@/lib/erp/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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

export const Route = createFileRoute("/app/class-summary")({
  component: ClassSummaryPage,
});

function ClassSummaryPage() {
  const { session } = useErp();
  const canEdit =
    session?.role === "admin" || session?.role === "teacher";

  const [summaries, setSummaries] = useState<ClassSummary[]>(SUMMARIES);
  const [showForm, setShowForm] = useState(false);
  const [filterClass, setFilterClass] = useState<string>("all");

  // form state
  const [classId, setClassId] = useState("8A");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [topics, setTopics] = useState("");
  const [activities, setActivities] = useState("");
  const [assignments, setAssignments] = useState("");
  const [announcements, setAnnouncements] = useState("");

  const filtered =
    filterClass === "all"
      ? summaries
      : summaries.filter((s) => s.classId === filterClass);

  const handleAdd = () => {
    if (!topics.trim()) {
      toast.error("At least one topic is required.");
      return;
    }
    const summary: ClassSummary = {
      id: `cs-${Date.now()}`,
      classId,
      date,
      teacher: session?.name ?? "Teacher",
      topics: topics.split("\n").filter(Boolean),
      activities: activities.split("\n").filter(Boolean),
      assignments: assignments.split("\n").filter(Boolean),
      announcements,
    };
    setSummaries((prev) => [summary, ...prev]);
    toast.success(`Class summary added for ${classId}!`);
    setTopics("");
    setActivities("");
    setAssignments("");
    setAnnouncements("");
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    setSummaries((prev) => prev.filter((s) => s.id !== id));
    toast.success("Summary removed.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Class Summary"
        subtitle={
          canEdit
            ? "Record and view daily class summaries across sections."
            : "View-only access — only Admin and Teachers can add summaries."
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
                  <Plus className="size-4" /> Add summary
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

      {/* Add form — admin / teacher only */}
      <AnimatePresence>
        {canEdit && showForm && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <Panel title="New class summary">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Class</Label>
                  <Select value={classId} onValueChange={setClassId}>
                    <SelectTrigger>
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
                <div className="space-y-1.5">
                  <Label htmlFor="csDate">Date</Label>
                  <Input
                    id="csDate"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="csTopics">Topics covered (one per line)</Label>
                  <Textarea
                    id="csTopics"
                    value={topics}
                    onChange={(e) => setTopics(e.target.value)}
                    rows={3}
                    placeholder="Maths — Algebraic identities&#10;Science — Plant cell organelles"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="csActivities">Activities (one per line)</Label>
                  <Textarea
                    id="csActivities"
                    value={activities}
                    onChange={(e) => setActivities(e.target.value)}
                    rows={2}
                    placeholder="Group quiz&#10;Lab observation"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="csAssignments">Assignments (one per line)</Label>
                  <Textarea
                    id="csAssignments"
                    value={assignments}
                    onChange={(e) => setAssignments(e.target.value)}
                    rows={2}
                    placeholder="Worksheet 4 due Monday&#10;Read pages 80–90"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="csAnnouncements">Announcements</Label>
                  <Input
                    id="csAnnouncements"
                    value={announcements}
                    onChange={(e) => setAnnouncements(e.target.value)}
                    placeholder="Science exhibition team selections on Wednesday."
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end">
                  <Button onClick={handleAdd}>
                    <Table2 className="size-4" /> Save summary
                  </Button>
                </div>
              </div>
            </Panel>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter */}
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

      {/* Summaries list */}
      <div className="space-y-4">
        {filtered.map((s, i) => (
          <motion.div
            key={s.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="relative rounded-2xl border border-border bg-card p-5 shadow-sm"
          >
            {canEdit && (
              <button
                onClick={() => handleDelete(s.id)}
                className="absolute right-3 top-3 grid size-6 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
              >
                <X className="size-3.5" />
              </button>
            )}
            <div className="flex flex-wrap items-center gap-2 pr-8">
              <Pill tone="primary">{s.classId}</Pill>
              <span className="text-xs text-muted-foreground">{s.date}</span>
              <span className="text-xs text-muted-foreground">·</span>
              <span className="text-xs text-muted-foreground">
                {s.teacher}
              </span>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Topics
                </p>
                <ul className="space-y-1">
                  {s.topics.map((t) => (
                    <li key={t} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-success" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              {s.activities.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Activities
                  </p>
                  <ul className="space-y-1">
                    {s.activities.map((a) => (
                      <li key={a} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {s.assignments.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Assignments
                  </p>
                  <ul className="space-y-1">
                    {s.assignments.map((a) => (
                      <li key={a} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-warning" />
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {s.announcements && (
              <p className="mt-4 rounded-xl bg-muted/40 px-4 py-2.5 text-sm text-muted-foreground">
                📢 {s.announcements}
              </p>
            )}
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center text-muted-foreground">
          <Table2 className="mb-2 size-8 opacity-30" />
          <p className="text-sm">No summaries recorded for this class yet.</p>
        </div>
      )}

      {!canEdit && (
        <p className="flex items-center gap-1.5 rounded-xl bg-muted/50 px-4 py-3 text-xs text-muted-foreground">
          <Lock className="size-3.5 shrink-0" />
          You have view-only access. Only Admin and Teachers can add or remove summaries.
        </p>
      )}
    </div>
  );
}
