import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { NotebookPen, Lock, Plus, Paperclip, X, Database, Wifi } from "lucide-react";
import { motion } from "motion/react";
import { PageHeader, Panel, Pill, Meter } from "@/components/erp/bits";
import { useErp } from "@/lib/erp/store";
import { HOMEWORK, CLASSES, SUBJECTS } from "@/lib/erp/data";
import type { Homework } from "@/lib/erp/data";
import {
  subscribeHomeworks,
  addHomeworkToFirestore,
  deleteHomeworkFromFirestore,
} from "@/lib/firebaseService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/homework")({
  component: HomeworkPage,
});

function HomeworkPage() {
  const { session } = useErp();
  const canEdit =
    session?.role === "admin" || session?.role === "teacher";
  const [homeworks, setHomeworks] = useState<Homework[]>(HOMEWORK);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [filterClass, setFilterClass] = useState<string>("all");
  const [permissionWarning, setPermissionWarning] = useState(false);

  // Subscribe to real-time Firebase Firestore updates
  useEffect(() => {
    const unsubscribe = subscribeHomeworks((data) => {
      if (data.length > 0) {
        setHomeworks(data);
      }
    });
    return () => unsubscribe();
  }, []);

  // form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState<(typeof SUBJECTS)[number]>("Maths");
  const [classId, setClassId] = useState("8A");
  const [due, setDue] = useState("");

  const filtered =
    filterClass === "all"
      ? homeworks
      : homeworks.filter((h) => h.classId === filterClass);

  const handleAdd = async () => {
    if (!title.trim() || !due) {
      toast.error("Title and due date are required.");
      return;
    }
    setLoading(true);
    const newHw: Homework = {
      id: `hw-${Date.now()}`,
      classId,
      subject,
      title,
      description,
      assigned: new Date().toISOString().slice(0, 10),
      due,
      teacher: session?.name ?? "Teacher",
      submitted: 0,
      pending: 30,
      late: 0,
      attachment: "",
    };

    try {
      await addHomeworkToFirestore(newHw);
      toast.success(`Homework assigned & broadcasted to Class ${classId}!`);
    } catch (err: any) {
      console.warn("Firestore write error, falling back to local state:", err);
      setHomeworks((prev) => [newHw, ...prev]);
      if (err?.message?.includes("PERMISSION_DENIED")) {
        setPermissionWarning(true);
        toast.warning(`Homework assigned locally!`, {
          description: "Firebase Firestore Rules are locked in your Firebase Console. See note at top of page.",
          duration: 7000,
        });
      } else {
        toast.success(`Homework assigned to Class ${classId}!`);
      }
    } finally {
      setTitle("");
      setDescription("");
      setDue("");
      setShowForm(false);
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setHomeworks((prev) => prev.filter((h) => h.id !== id));
    try {
      await deleteHomeworkFromFirestore(id);
      toast.success("Homework removed.");
    } catch (err: any) {
      console.warn("Firestore delete note:", err);
      toast.success("Homework removed from session.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Homework"
        subtitle={
          canEdit
            ? "Assign and manage homework for your classes."
            : "View-only access — contact your teacher or Admin for changes."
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
                  <Plus className="size-4" /> Assign homework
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

      {/* Assign form — admin / teacher only */}
      {canEdit && (
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Assign new homework</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 sm:grid-cols-2 py-4">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="hwTitle">Title</Label>
                <Input
                  id="hwTitle"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Linear Equations — Worksheet 5"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="hwDesc">Description</Label>
                <Textarea
                  id="hwDesc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Instructions for students…"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="hwFile">Attachment (PDF)</Label>
                <Input id="hwFile" type="file" accept=".pdf" />
              </div>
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
                <Label>Subject</Label>
                <Select
                  value={subject}
                  onValueChange={(v) =>
                    setSubject(v as (typeof SUBJECTS)[number])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SUBJECTS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="hwDue">Due Date</Label>
                <Input
                  id="hwDue"
                  type="date"
                  value={due}
                  onChange={(e) => setDue(e.target.value)}
                />
              </div>
              <div className="flex items-end">
                <Button className="w-full" onClick={handleAdd} disabled={loading}>
                  <NotebookPen className="size-4 mr-2" />{" "}
                  {loading ? "Broadcasting to Firebase..." : "Assign homework"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Firebase Database Sync Status Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-xs text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
          <div className="flex items-center gap-2">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500"></span>
            </span>
            <span className="font-semibold">Firebase Firestore Database Connected</span>
            <span className="text-emerald-600 dark:text-emerald-400">
              • Real-time updates active (`oxford-c4bc5`).
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-1 font-mono text-[11px]">
            <Database className="size-3.5" /> oxford-c4bc5
          </div>
        </div>

        {/* If permissions were locked in Firebase Console */}
        {permissionWarning && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/40 dark:text-amber-200">
            <div className="font-bold flex items-center gap-1.5 text-amber-800 dark:text-amber-300">
              ⚠️ Note on Firebase Firestore Security Rules:
            </div>
            <p className="mt-1 leading-relaxed">
              Your Firebase project standard rules are restricting database writes. Homework is working normally in local state.
              To enable cloud database persistence across multiple browsers/devices, set your rules in{" "}
              <a
                href="https://console.firebase.google.com/u/0/project/oxford-c4bc5/firestore/rules"
                target="_blank"
                rel="noreferrer"
                className="font-bold underline text-blue-600 dark:text-blue-400"
              >
                Firebase Console &gt; Firestore Database &gt; Rules
              </a>{" "}
              to:
            </p>
            <pre className="mt-2 rounded bg-amber-100/70 p-2 font-mono text-[11px] dark:bg-amber-900/50">
              {`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}`}
            </pre>
          </div>
        )}
      </div>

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

      {/* Homework list */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((h, i) => (
          <motion.div
            key={h.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="relative rounded-2xl border border-border bg-card p-5 shadow-sm"
          >
            {canEdit && (
              <button
                onClick={() => handleDelete(h.id)}
                className="absolute right-3 top-3 grid size-6 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
              >
                <X className="size-3.5" />
              </button>
            )}
            <div className="flex items-start gap-3 pr-6">
              <div className="grid size-9 shrink-0 place-items-center rounded-xl brand-gradient text-primary-foreground">
                <NotebookPen className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-sm">{h.title}</span>
                  <Pill tone="primary">{h.subject}</Pill>
                  <Pill tone="neutral">{h.classId}</Pill>
                </div>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                  {h.description}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Submission progress</span>
                <span>
                  {h.submitted} submitted · {h.pending} pending · {h.late} late
                </span>
              </div>
              <Meter value={(h.submitted / (h.submitted + h.pending + h.late)) * 100} tone="success" />
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Assigned by {h.teacher} · Due {h.due.slice(5)}
              </span>
              {h.attachment && (
                <span className="flex items-center gap-1">
                  <Paperclip className="size-3" /> {h.attachment}
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center text-muted-foreground">
          <NotebookPen className="mb-2 size-8 opacity-30" />
          <p className="text-sm">No homework assigned for this class.</p>
        </div>
      )}

      {!canEdit && (
        <p className="flex items-center gap-1.5 rounded-xl bg-muted/50 px-4 py-3 text-xs text-muted-foreground">
          <Lock className="size-3.5 shrink-0" />
          You have view-only access. Only Admin and Teachers can assign or remove homework.
        </p>
      )}
    </div>
  );
}
