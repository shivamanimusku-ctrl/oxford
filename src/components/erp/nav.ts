import {
  Bell,
  Bus,
  CalendarDays,
  ClipboardCheck,
  FileBarChart2,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  MessageSquareWarning,
  NotebookPen,
  ScrollText,
  Settings,
  Sparkles,
  Table2,
  Trophy,
  UserRound,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Role } from "@/lib/erp/data";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  roles: Role[];
  group: string;
}

const all: Role[] = ["admin", "principal", "teacher", "parent", "student"];

export const NAV: NavItem[] = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, roles: all, group: "Overview" },
  {
    to: "/app/students",
    label: "Students",
    icon: Users,
    roles: ["admin", "principal", "teacher"],
    group: "People",
  },
  {
    to: "/app/teachers",
    label: "Teachers",
    icon: GraduationCap,
    roles: ["admin", "principal"],
    group: "People",
  },
  {
    to: "/app/parents",
    label: "Parents",
    icon: UserRound,
    roles: ["admin", "principal"],
    group: "People",
  },
  {
    to: "/app/attendance",
    label: "Attendance",
    icon: ClipboardCheck,
    roles: ["admin", "principal", "teacher"],
    group: "Academics",
  },
  {
    to: "/app/report-cards",
    label: "Report Cards",
    icon: ScrollText,
    roles: ["admin", "principal", "teacher"],
    group: "Academics",
  },
  { to: "/app/homework", label: "Homework", icon: NotebookPen, roles: all, group: "Academics" },
  {
    to: "/app/class-summary",
    label: "Class Summary",
    icon: Table2,
    roles: all,
    group: "Academics",
  },
  {
    to: "/app/circular",
    label: "Circular",
    icon: Megaphone,
    roles: all,
    group: "Academics",
  },
  { to: "/app/timetable", label: "Timetable", icon: CalendarDays, roles: all, group: "Academics" },
  {
    to: "/app/analytics",
    label: "Analytics",
    icon: FileBarChart2,
    roles: ["admin", "principal", "teacher"],
    group: "Insights",
  },
  { to: "/app/ai-analytics", label: "AI Analytics", icon: Sparkles, roles: all, group: "Insights" },
  { to: "/app/achievements", label: "Achievements", icon: Trophy, roles: all, group: "Engagement" },
  {
    to: "/app/complaints",
    label: "Complaints",
    icon: MessageSquareWarning,
    roles: ["principal", "teacher", "parent", "student"],
    group: "Engagement",
  },
  { to: "/app/bus", label: "Bus Tracking", icon: Bus, roles: all, group: "Operations" },
  { to: "/app/calendar", label: "Calendar", icon: CalendarDays, roles: all, group: "Operations" },
  { to: "/app/notifications", label: "Notifications", icon: Bell, roles: all, group: "Operations" },
  { to: "/app/settings", label: "Settings", icon: Settings, roles: all, group: "Operations" },
];

export const GROUP_ORDER = [
  "Overview",
  "People",
  "Academics",
  "Insights",
  "Engagement",
  "Operations",
];

export function navFor(role: Role) {
  return NAV.filter((n) => n.roles.includes(role));
}
