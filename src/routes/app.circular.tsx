import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Megaphone, Lock, Plus, Send, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { PageHeader, Panel, Pill } from "@/components/erp/bits";
import { useErp } from "@/lib/erp/store";
import { BASE_NOTIFICATIONS } from "@/lib/erp/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/circular")({
  component: CircularPage,
});

interface Circular {
  id: string;
  title: string;
  body: string;
  date: string;
  audience: string;
  author: string;
}

const INITIAL_CIRCULARS: Circular[] = BASE_NOTIFICATIONS.filter(
  (n) => n.type === "circular",
).map((n, i) => ({
  id: n.id,
  title: n.title,
  body: n.body,
  date: n.time,
  audience: "All Parents & Students",
  author: "Admin",
})).concat([
  {
    id: "c2",
    title: "Circular #113",
    body: "Annual Sports Day scheduled for 20 August. All students must report in PT uniform.",
    date: "3 days ago",
    audience: "All Students",
    author: "Admin",
  },
  {
    id: "c3",
    title: "Circular #112",
    body: "Parent-Teacher Meeting (PTM) slots for Grade 8 are open on 12 August from 9 AM – 1 PM.",
    date: "5 days ago",
    audience: "Grade 8 Parents",
    author: "Admin",
  },
]);

function CircularPage() {
  const { session, pushNotification } = useErp();
  const isAdmin = session?.role === "admin";
  const [circulars, setCirculars] = useState<Circular[]>(INITIAL_CIRCULARS);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState("All Parents & Students");

  const handlePublish = () => {
    if (!title.trim() || !body.trim()) {
      toast.error("Title and body are required.");
      return;
    }
    const newCircular: Circular = {
      id: `c-${Date.now()}`,
      title,
      body,
      date: "Just now",
      audience,
      author: session?.name ?? "Admin",
    };
    setCirculars((prev) => [newCircular, ...prev]);
    pushNotification({
      title: newCircular.title,
      body: newCircular.body,
      type: "circular",
    });
    toast.success("Circular published to " + audience + "!");
    setTitle("");
    setBody("");
    setAudience("All Parents & Students");
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Circulars"
        subtitle={
          isAdmin
            ? "Publish and manage school-wide circulars and notices."
            : "View-only access — only Admin can publish circulars."
        }
        actions={
          isAdmin ? (
            <Button size="sm" onClick={() => setShowForm((v) => !v)}>
              {showForm ? (
                <>
                  <X className="size-4" /> Cancel
                </>
              ) : (
                <>
                  <Plus className="size-4" /> New circular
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

      {/* Compose form — admin only */}
      <AnimatePresence>
        {isAdmin && showForm && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <Panel title="Compose new circular">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="cTitle">Title / Reference</Label>
                  <Input
                    id="cTitle"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Circular #115 — Revised Bus Timings"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cBody">Message</Label>
                  <Textarea
                    id="cBody"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    rows={4}
                    placeholder="Write the circular content here…"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cAudience">Audience</Label>
                  <select
                    id="cAudience"
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                  >
                    <option>All Parents & Students</option>
                    <option>All Students</option>
                    <option>Grade 6 Parents</option>
                    <option>Grade 7 Parents</option>
                    <option>Grade 8 Parents</option>
                    <option>Grade 9 Parents</option>
                    <option>Grade 10 Parents</option>
                    <option>All Teachers</option>
                  </select>
                </div>
                <div className="flex justify-end">
                  <Button onClick={handlePublish}>
                    <Send className="size-4" /> Publish circular
                  </Button>
                </div>
              </div>
            </Panel>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Circulars list */}
      <div className="space-y-3">
        {circulars.map((c, i) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
          >
            <div className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl brand-gradient text-primary-foreground shadow-md">
              <Megaphone className="size-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold text-foreground">{c.title}</h3>
                <Pill tone="primary">{c.audience}</Pill>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{c.body}</p>
              <div className="mt-2 flex gap-3 text-xs text-muted-foreground">
                <span>Issued by {c.author}</span>
                <span>·</span>
                <span>{c.date}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {!isAdmin && (
        <p className="flex items-center gap-1.5 rounded-xl bg-muted/50 px-4 py-3 text-xs text-muted-foreground">
          <Lock className="size-3.5 shrink-0" />
          You have view-only access. Only an Admin can publish or edit circulars.
        </p>
      )}
    </div>
  );
}
