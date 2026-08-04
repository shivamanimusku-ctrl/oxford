import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/erp/bits";
import {
  AdminDashboard,
  ParentDashboard,
  PrincipalDashboard,
  StudentDashboard,
  TeacherDashboard,
} from "@/components/erp/dashboards";
import { useErp } from "@/lib/erp/store";
import { SCHOOL } from "@/lib/erp/data";
import { Button } from "@/components/ui/button";
import { FileDown, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Oxford High School ERP" },
      {
        name: "description",
        content: "Role-based dashboard with live attendance, performance and operations data.",
      },
      { property: "og:title", content: "Oxford High School ERP Dashboard" },
      {
        property: "og:description",
        content: "Live attendance, academics and operations for Oxford High School.",
      },
    ],
  }),
  component: DashboardRoute,
});

const TITLES: Record<string, string> = {
  admin: "Administrator Dashboard",
  principal: "Principal's Dashboard",
  teacher: "Teacher Workspace",
  parent: "Parent Portal",
  student: "Student Portal",
};

function DashboardRoute() {
  const { session } = useErp();
  if (!session) return null;

  return (
    <div>
      <PageHeader
        title={TITLES[session.role]}
        subtitle={`${SCHOOL.name} · ${SCHOOL.session} · Saturday, 1 August 2026`}
        actions={
          <>
            <Button
              variant="outline"
              onClick={() =>
                toast.success("Excel export ready", { description: "dashboard-snapshot.xlsx" })
              }
            >
              <FileSpreadsheet className="size-4" /> Excel
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                toast.success("PDF export ready", { description: "dashboard-snapshot.pdf" })
              }
            >
              <FileDown className="size-4" /> PDF
            </Button>
          </>
        }
      />
      {session.role === "admin" && <AdminDashboard />}
      {session.role === "principal" && <PrincipalDashboard />}
      {session.role === "teacher" && <TeacherDashboard />}
      {session.role === "parent" && <ParentDashboard />}
      {session.role === "student" && <StudentDashboard />}
    </div>
  );
}
