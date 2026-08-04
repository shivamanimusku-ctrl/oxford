import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  FileDown,
  FileSpreadsheet,
  Pencil,
  Trash2,
  Upload,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import {
  Avatar,
  Meter,
  PageHeader,
  Panel,
  Pill,
  attendanceTone,
  perfTone,
} from "@/components/erp/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CLASSES, STUDENTS, gradeOf } from "@/lib/erp/data";
import { useErp } from "@/lib/erp/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/students/")({
  validateSearch: (s: Record<string, unknown>) => ({
    cls: typeof s.cls === "string" ? s.cls : "all",
  }),
  head: () => ({
    meta: [
      { title: "Students — Oxford High School ERP" },
      {
        name: "description",
        content:
          "Searchable master register of all 300 students with attendance, performance and parent details.",
      },
      { property: "og:title", content: "Student Management — Oxford High School ERP" },
      {
        property: "og:description",
        content: "Filter, search and manage the full student register.",
      },
    ],
  }),
  component: StudentsPage,
});

const PAGE = 10;

function StudentsPage() {
  const { cls } = Route.useSearch();
  const navigate = useNavigate();
  const { students, openAddStudentModal } = useErp();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return students.filter(
      (s) =>
        (cls === "all" || s.classId === cls) &&
        (status === "all" || s.status === status) &&
        (s.name.toLowerCase().includes(query.toLowerCase()) ||
          s.admissionNo.toLowerCase().includes(query.toLowerCase()) ||
          s.parentName.toLowerCase().includes(query.toLowerCase())),
    );
  }, [cls, status, query, students]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PAGE, current * PAGE);

  return (
    <div>
      <PageHeader
        title="Student Management"
        subtitle={`${filtered.length} of ${students.length} students · ${CLASSES.length} sections`}
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => toast.success("students-import-template.xlsx downloaded")}
            >
              <Upload className="size-4" /> Import
            </Button>
            <Button
              variant="outline"
              onClick={() => toast.success("students-master.xlsx exported")}
            >
              <FileSpreadsheet className="size-4" /> Excel
            </Button>
            <Button variant="outline" onClick={() => toast.success("students-master.pdf exported")}>
              <FileDown className="size-4" /> PDF
            </Button>
            <Button onClick={() => openAddStudentModal(cls)}>
              <UserPlus className="size-4" /> Add Student
            </Button>
          </>
        }
      />

      <Panel index={0}>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Input
            placeholder="Search by name, admission number or parent…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            className="max-w-sm"
          />
          <Select
            value={cls}
            onValueChange={(v) => {
              navigate({ to: "/app/students", search: { cls: v } });
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Class" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All classes</SelectItem>
              {CLASSES.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={status}
            onValueChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="On Leave">On Leave</SelectItem>
            </SelectContent>
          </Select>
          <span className="ml-auto text-xs text-muted-foreground">
            Page {current} of {pages}
          </span>
        </div>

        <div className="scrollbar-slim overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                {[
                  "Student",
                  "Roll",
                  "Class",
                  "Attendance",
                  "Performance",
                  "Parent",
                  "Phone",
                  "Status",
                  "",
                ].map((h) => (
                  <th key={h} className="px-3 py-2.5">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((s, i) => (
                <motion.tr
                  key={s.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="border-b border-border/60 text-[13px] transition-colors hover:bg-muted/50"
                >
                  <td className="px-3 py-2.5">
                    <Link
                      to="/app/students/$id"
                      params={{ id: s.id }}
                      className="flex items-center gap-3"
                    >
                      <Avatar src={s.photo} name={s.name} size={34} />
                      <div>
                        <div className="font-semibold">{s.name}</div>
                        <div className="num text-[11px] text-muted-foreground">{s.admissionNo}</div>
                      </div>
                    </Link>
                  </td>
                  <td className="num px-3 py-2.5">{s.roll}</td>
                  <td className="px-3 py-2.5">
                    {s.className}
                    <span className="text-muted-foreground">-{s.section}</span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "num w-11 font-semibold",
                          s.attendance < 85 && "text-destructive",
                        )}
                      >
                        {s.attendance}%
                      </span>
                      <div className="w-16">
                        <Meter value={s.attendance} tone={attendanceTone(s.attendance)} />
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <Pill tone={perfTone(s.performance)}>
                      {gradeOf(s.performance)} · {s.performance}%
                    </Pill>
                  </td>
                  <td className="px-3 py-2.5 text-muted-foreground">{s.parentName}</td>
                  <td className="num px-3 py-2.5 text-muted-foreground">{s.phone}</td>
                  <td className="px-3 py-2.5">
                    <Pill tone={s.status === "Active" ? "success" : "warning"}>{s.status}</Pill>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex justify-end gap-1">
                      <Link
                        to="/app/students/$id"
                        params={{ id: s.id }}
                        className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-primary-soft hover:text-primary"
                        aria-label={`View ${s.name}`}
                      >
                        <Eye className="size-4" />
                      </Link>
                      <button
                        onClick={() => toast.success(`Editing ${s.name}`)}
                        className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                        aria-label={`Edit ${s.name}`}
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        onClick={() =>
                          toast.error(`${s.name} archived`, {
                            description: "Restore from Settings → Archive within 30 days.",
                          })
                        }
                        className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-destructive-soft hover:text-destructive"
                        aria-label={`Delete ${s.name}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            Showing {(current - 1) * PAGE + 1}–{Math.min(current * PAGE, filtered.length)} of{" "}
            {filtered.length}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={current === 1}
            >
              <ChevronLeft className="size-4" /> Prev
            </Button>
            {Array.from({ length: Math.min(5, pages) }, (_, i) => {
              const n = Math.max(1, Math.min(pages - 4, current - 2)) + i;
              return (
                <button
                  key={n}
                  onClick={() => setPage(n)}
                  className={cn(
                    "num size-8 rounded-lg text-[13px] font-semibold",
                    n === current ? "brand-gradient text-primary-foreground" : "hover:bg-muted",
                  )}
                >
                  {n}
                </button>
              );
            })}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              disabled={current === pages}
            >
              Next <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      </Panel>
    </div>
  );
}
