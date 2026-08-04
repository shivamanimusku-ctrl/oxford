import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, Send, Brain } from "lucide-react";
import { PageHeader, Panel, Avatar, Pill } from "@/components/erp/bits";
import { useErp } from "@/lib/erp/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { SUBJECTS } from "@/lib/erp/data";

export const Route = createFileRoute("/app/ai-analytics")({
  component: AiAnalyticsPage,
});

function AiAnalyticsPage() {
  const { session, students, records } = useErp();
  const [query, setQuery] = useState("");
  const [conversation, setConversation] = useState<
    { role: "user" | "ai"; content: React.ReactNode }[]
  >([]);

  // Function to process query
  const handleAsk = () => {
    if (!query.trim()) return;

    setConversation((prev) => [...prev, { role: "user", content: query }]);

    // Process query using naive NLP rules (regex)
    const q = query.toLowerCase();
    let aiResponse: React.ReactNode = "I could not find an answer for that in the ERP data.";

    // "Highest mark student in a particular subject"
    if (q.includes("highest mark") || q.includes("topper")) {
      const matchedSubject = SUBJECTS.find((s) => q.includes(s.toLowerCase()));
      if (matchedSubject) {
        // Highest mark in matchedSubject
        const top = students.reduce(
          (prev, curr) => (curr.marks[matchedSubject] > prev.marks[matchedSubject] ? curr : prev),
          students[0],
        );
        aiResponse = (
          <div className="flex flex-col gap-2">
            <div>The highest scoring student in {matchedSubject} is:</div>
            <div className="flex items-center gap-3 rounded-lg border p-3">
              <Avatar src={top.photo} name={top.name} size={40} />
              <div>
                <div className="font-bold">{top.name}</div>
                <div className="text-xs text-muted-foreground">
                  {top.className}
                  {top.section} · Roll {top.roll}
                </div>
              </div>
              <div className="ml-auto text-xl font-bold text-primary">
                {top.marks[matchedSubject]}/100
              </div>
            </div>
          </div>
        );
      } else if (q.includes("class")) {
        // highest in class... extract class name from query if possible?
        // just a naive search for "8a", "9b", etc.
        const match = q.match(/class (\d+[a-z])/i) || q.match(/(\d+[a-z])/i);
        const cls = match ? match[1].toUpperCase() : null;
        if (cls) {
          const clsStudents = students.filter((s) => s.classId === cls);
          if (clsStudents.length) {
            const top = clsStudents.reduce(
              (prev, curr) => (curr.performance > prev.performance ? curr : prev),
              clsStudents[0],
            );
            aiResponse = (
              <div className="flex flex-col gap-2">
                <div>The highest performing student in Class {cls} is:</div>
                <div className="flex items-center gap-3 rounded-lg border p-3">
                  <Avatar src={top.photo} name={top.name} size={40} />
                  <div>
                    <div className="font-bold">{top.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {top.className}
                      {top.section} · Roll {top.roll}
                    </div>
                  </div>
                  <div className="ml-auto text-xl font-bold text-primary">{top.performance}%</div>
                </div>
              </div>
            );
          } else {
            aiResponse = `No students found in class ${cls}.`;
          }
        } else {
          aiResponse = "Please specify a valid class (e.g., 8A, 9B).";
        }
      } else if (q.includes("school") || q.includes("overall")) {
        const top = students.reduce(
          (prev, curr) => (curr.performance > prev.performance ? curr : prev),
          students[0],
        );
        aiResponse = (
          <div className="flex flex-col gap-2">
            <div>The overall school topper is:</div>
            <div className="flex items-center gap-3 rounded-lg border p-3">
              <Avatar src={top.photo} name={top.name} size={40} />
              <div>
                <div className="font-bold">{top.name}</div>
                <div className="text-xs text-muted-foreground">
                  {top.className}
                  {top.section} · Roll {top.roll}
                </div>
              </div>
              <div className="ml-auto text-xl font-bold text-primary">{top.performance}%</div>
            </div>
          </div>
        );
      }
    }

    if (q.includes("highest attendance") && !aiResponse.toString().includes("school topper")) {
      const top = students.reduce(
        (prev, curr) => (curr.attendance > prev.attendance ? curr : prev),
        students[0],
      );
      aiResponse = (
        <div className="flex flex-col gap-2">
          <div>The student with the highest attendance is:</div>
          <div className="flex items-center gap-3 rounded-lg border p-3">
            <Avatar src={top.photo} name={top.name} size={40} />
            <div>
              <div className="font-bold">{top.name}</div>
              <div className="text-xs text-muted-foreground">
                {top.className}
                {top.section} · Roll {top.roll}
              </div>
            </div>
            <div className="ml-auto text-xl font-bold text-success">{top.attendance}%</div>
          </div>
        </div>
      );
    } else if (q.includes("lowest attendance")) {
      const bot = students.reduce(
        (prev, curr) => (curr.attendance < prev.attendance ? curr : prev),
        students[0],
      );
      aiResponse = (
        <div className="flex flex-col gap-2">
          <div>The student with the lowest attendance is:</div>
          <div className="flex items-center gap-3 rounded-lg border p-3">
            <Avatar src={bot.photo} name={bot.name} size={40} />
            <div>
              <div className="font-bold">{bot.name}</div>
              <div className="text-xs text-muted-foreground">
                {bot.className}
                {bot.section} · Roll {bot.roll}
              </div>
            </div>
            <div className="ml-auto text-xl font-bold text-destructive">{bot.attendance}%</div>
          </div>
        </div>
      );
    } else if (q.includes("top-performing class") || q.includes("top performing class")) {
      const classAverages = students.reduce(
        (acc, s) => {
          if (!acc[s.classId]) acc[s.classId] = { total: 0, count: 0 };
          acc[s.classId].total += s.performance;
          acc[s.classId].count++;
          return acc;
        },
        {} as Record<string, { total: number; count: number }>,
      );

      const topClass = Object.entries(classAverages).reduce((prev, curr) =>
        curr[1].total / curr[1].count > prev[1].total / prev[1].count ? curr : prev,
      );

      aiResponse = `The top-performing class is Class ${topClass[0]} with an average performance of ${(topClass[1].total / topClass[1].count).toFixed(1)}%.`;
    } else if (q.includes("subject-wise toppers") || q.includes("subject wise")) {
      aiResponse = (
        <div className="flex flex-col gap-3">
          <div>Subject-wise toppers across the school:</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SUBJECTS.map((sub) => {
              const top = students.reduce(
                (prev, curr) => (curr.marks[sub] > prev.marks[sub] ? curr : prev),
                students[0],
              );
              return (
                <div key={sub} className="flex items-center gap-3 rounded-lg border p-2">
                  <div className="w-20 text-xs font-semibold">{sub}</div>
                  <Avatar src={top.photo} name={top.name} size={32} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold">{top.name}</div>
                    <div className="text-[10px] text-muted-foreground">Class {top.classId}</div>
                  </div>
                  <div className="text-sm font-bold text-primary">{top.marks[sub]}</div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    setConversation((prev) => [...prev, { role: "ai", content: aiResponse }]);
    setQuery("");
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col gap-4">
      <PageHeader
        title="AI Analytics"
        subtitle="Ask natural language queries about school data in real-time."
      />

      <div className="flex flex-1 flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {conversation.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
              <div className="mb-4 grid size-16 place-items-center rounded-full brand-gradient text-primary-foreground shadow-lg">
                <Brain className="size-8" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">ERP AI Assistant</h3>
              <p className="mt-2 max-w-sm text-sm">
                Ask me about highest marks, attendance, top-performing classes, and subject-wise
                toppers.
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-2 max-w-xl">
                {[
                  "Highest mark student in Mathematics",
                  "Highest mark student in class 8A",
                  "Overall school topper",
                  "Highest attendance student",
                  "Lowest attendance student",
                  "Top-performing class",
                  "Subject-wise toppers",
                ].map((q) => (
                  <button
                    key={q}
                    onClick={() => setQuery(q)}
                    className="rounded-full border bg-muted/50 px-3 py-1.5 text-xs transition-colors hover:bg-muted"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            conversation.map((msg, i) => (
              <div
                key={i}
                className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-4 py-3 text-[14px] shadow-sm",
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground rounded-tr-sm"
                      : "bg-muted/50 text-foreground border border-border rounded-tl-sm",
                  )}
                >
                  {msg.content}
                </div>
              </div>
            ))
          )}
        </div>
        <div className="border-t bg-muted/30 p-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk();
            }}
            className="flex gap-2"
          >
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything about student data..."
              className="flex-1 rounded-xl bg-background"
            />
            <Button
              type="submit"
              size="icon"
              className="shrink-0 rounded-xl brand-gradient text-white shadow-md"
            >
              <Send className="size-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
