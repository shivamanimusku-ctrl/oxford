import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CalendarDays, Lock, Pencil, Save, X } from "lucide-react";
import { PageHeader, Panel } from "@/components/erp/bits";
import { useErp } from "@/lib/erp/store";
import { TIMETABLE, CLASSES } from "@/lib/erp/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/timetable")({
  component: TimetablePage,
});

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function TimetablePage() {
  const { session } = useErp();
  const isAdmin = session?.role === "admin";
  const [selectedClass, setSelectedClass] = useState("8A");
  const [editMode, setEditMode] = useState(false);
  const [rows, setRows] = useState(TIMETABLE);

  const handleCellChange = (rowIdx: number, day: string, value: string) => {
    setRows((prev) =>
      prev.map((r, i) => (i === rowIdx ? { ...r, [day]: value } : r)),
    );
  };

  const handleSave = () => {
    toast.success("Timetable updated successfully!");
    setEditMode(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Timetable"
        subtitle={
          isAdmin
            ? "View and edit class timetables for the academic year."
            : "View-only access — contact Admin to make changes."
        }
        actions={
          isAdmin ? (
            editMode ? (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setRows(TIMETABLE);
                    setEditMode(false);
                  }}
                >
                  <X className="size-4" /> Cancel
                </Button>
                <Button size="sm" onClick={handleSave}>
                  <Save className="size-4" /> Save changes
                </Button>
              </div>
            ) : (
              <Button size="sm" onClick={() => setEditMode(true)}>
                <Pencil className="size-4" /> Edit timetable
              </Button>
            )
          ) : (
            <div className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs text-muted-foreground">
              <Lock className="size-3" /> View only
            </div>
          )
        }
      />

      {/* Class selector */}
      <div className="flex flex-wrap gap-2">
        {CLASSES.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedClass(c.id)}
            className={cn(
              "rounded-xl border px-4 py-2 text-sm font-medium transition-colors",
              selectedClass === c.id
                ? "brand-gradient text-primary-foreground border-primary shadow-sm"
                : "bg-muted/40 hover:bg-muted border-border",
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      <Panel
        title={`Timetable — Class ${selectedClass}`}
        description="Weekly schedule"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="py-2 pr-4 text-left font-semibold text-muted-foreground w-32">
                  Period
                </th>
                {DAYS.map((d) => (
                  <th
                    key={d}
                    className="py-2 px-3 text-left font-semibold text-muted-foreground"
                  >
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => {
                const isBreak =
                  row.Mon === "Break" ||
                  row.Mon === "Lunch" ||
                  row.Mon === "Assembly";
                return (
                  <tr
                    key={row.period}
                    className={cn(
                      "border-b border-border/60 transition-colors hover:bg-muted/30",
                      isBreak && "bg-muted/20",
                    )}
                  >
                    <td className="py-2.5 pr-4 text-xs text-muted-foreground font-medium whitespace-nowrap">
                      {row.period}
                    </td>
                    {DAYS.map((day) => (
                      <td key={day} className="py-1.5 px-3">
                        {isAdmin && editMode ? (
                          <Input
                            value={(row as Record<string, string>)[day]}
                            onChange={(e) =>
                              handleCellChange(idx, day, e.target.value)
                            }
                            className="h-7 min-w-[100px] text-xs"
                          />
                        ) : (
                          <span
                            className={cn(
                              "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium",
                              isBreak
                                ? "bg-muted text-muted-foreground"
                                : "bg-primary/8 text-primary",
                            )}
                          >
                            {(row as Record<string, string>)[day]}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {!isAdmin && (
          <p className="mt-4 flex items-center gap-1.5 rounded-lg bg-muted/50 px-4 py-3 text-xs text-muted-foreground">
            <Lock className="size-3.5 shrink-0" />
            You have view-only access. Only an Admin can edit the timetable.
          </p>
        )}
      </Panel>

      {/* Class teacher info */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CLASSES.filter((c) => c.id === selectedClass).map((c) => (
          <Panel
            key={c.id}
            title="Class Details"
            description={`Academic Year 2025–26`}
          >
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Class Teacher</span>
                <span className="font-semibold">{c.classTeacher}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Room</span>
                <span className="font-semibold">{c.room}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Strength</span>
                <span className="font-semibold">{c.strength}</span>
              </div>
            </div>
          </Panel>
        ))}

        <Panel title="Period Legend" description="Duration & timings">
          <ul className="space-y-1.5 text-xs text-muted-foreground">
            <li>• Each teaching period is <strong>45 minutes</strong></li>
            <li>• Morning break: 09:30 – 09:50 (20 min)</li>
            <li>• Lunch: 12:05 – 12:45 (40 min)</li>
            <li>• School ends at 14:30</li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}
