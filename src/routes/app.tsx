import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  ChevronRight,
  Command as CommandIcon,
  Download,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  Plus,
  Search,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { Logo } from "@/components/erp/logo";
import { GROUP_ORDER, navFor } from "@/components/erp/nav";
import { useErp } from "@/lib/erp/store";
import { CLASSES, HOMEWORK, SCHOOL, STUDENTS, TEACHERS } from "@/lib/erp/data";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Avatar } from "@/components/erp/bits";
import { toast } from "sonner";
import { AddStudentModal } from "@/components/erp/AddStudentModal";

export const Route = createFileRoute("/app")({
  head: () => ({
    meta: [
      { title: "Workspace — Oxford High School ERP" },
      {
        name: "description",
        content: "Role-based workspace for Oxford High School staff, parents and students.",
      },
      { property: "og:title", content: "Oxford High School ERP Workspace" },
      {
        property: "og:description",
        content: "Attendance, academics, analytics and communication in one place.",
      },
    ],
  }),
  component: AppShell,
});

function AppShell() {
  const { session, logout, theme, toggleTheme, notifications, markAllRead, openAddStudentModal } =
    useErp();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);

  useEffect(() => {
    if (!session) navigate({ to: "/" });
  }, [session, navigate]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  useEffect(() => setMobileOpen(false), [pathname]);

  const items = useMemo(() => (session ? navFor(session.role) : []), [session]);
  const unread = notifications.filter((n) => n.unread).length;

  if (!session) return null;

  const active = items.find((i) =>
    i.to === "/app" ? pathname === "/app" : pathname.startsWith(i.to),
  );
  const crumbs = [
    { label: "Oxford High School", to: "/app" },
    ...(active && active.to !== "/app" ? [{ label: active.label, to: active.to }] : []),
  ];

  const sidebar = (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className={cn("flex h-16 items-center gap-2 px-4", collapsed && "justify-center px-0")}>
        <Logo size={32} />
        {!collapsed && (
          <div className="leading-tight">
            <div className="text-[13px] font-extrabold text-white">Oxford High</div>
            <div className="text-[10px] text-sidebar-foreground/60">ERP Platform</div>
          </div>
        )}
      </div>

      <nav className="scrollbar-slim flex-1 overflow-y-auto px-3 pb-4">
        {GROUP_ORDER.map((group) => {
          const groupItems = items.filter((i) => i.group === group);
          if (!groupItems.length) return null;
          return (
            <div key={group} className="mb-4">
              {!collapsed && (
                <div className="px-3 pb-1.5 pt-2 text-[10px] font-bold uppercase tracking-[0.12em] text-sidebar-foreground/45">
                  {group}
                </div>
              )}
              <div className="space-y-0.5">
                {groupItems.map((item) => {
                  const isActive =
                    item.to === "/app" ? pathname === "/app" : pathname.startsWith(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      title={item.label}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-colors",
                        isActive
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-sidebar-foreground/75 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
                        collapsed && "justify-center px-0",
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="nav-active"
                          className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-sidebar-primary"
                        />
                      )}
                      <item.icon className="size-[17px] shrink-0" />
                      {!collapsed && item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <button
          onClick={() => {
            logout();
            navigate({ to: "/" });
          }}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-sidebar-foreground/75 transition-colors hover:bg-destructive/20 hover:text-white",
            collapsed && "justify-center px-0",
          )}
        >
          <LogOut className="size-[17px]" />
          {!collapsed && "Logout"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 transition-[width] duration-300 lg:block",
          collapsed ? "w-[76px]" : "w-[254px]",
        )}
      >
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 26, stiffness: 240 }}
              className="fixed inset-y-0 left-0 z-50 w-[254px] lg:hidden"
            >
              {sidebar}
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute -right-11 top-4 grid size-9 place-items-center rounded-full bg-card text-foreground shadow-lg"
                aria-label="Close menu"
              >
                <X className="size-4" />
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-xl sm:px-6">
          <button
            onClick={() => setMobileOpen(true)}
            className="grid size-9 place-items-center rounded-lg hover:bg-muted lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="size-[18px]" />
          </button>
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden size-9 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground lg:grid"
            aria-label="Toggle sidebar"
          >
            <PanelLeftClose
              className={cn("size-[18px] transition-transform", collapsed && "rotate-180")}
            />
          </button>

          <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-[13px] md:flex">
            {crumbs.map((c, i) => (
              <span key={c.to} className="flex items-center gap-1.5">
                {i > 0 && <ChevronRight className="size-3.5 text-muted-foreground/60" />}
                <Link
                  to={c.to}
                  className={cn(
                    "font-semibold",
                    i === crumbs.length - 1
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {c.label}
                </Link>
              </span>
            ))}
          </nav>

          <button
            onClick={() => setPaletteOpen(true)}
            className="ml-auto flex h-9 w-9 items-center justify-center gap-2 rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground sm:w-64 sm:justify-start sm:px-3"
          >
            <Search className="size-4" />
            <span className="hidden text-[13px] sm:inline">Search everything…</span>
            <kbd className="ml-auto hidden items-center gap-0.5 rounded-md border border-border px-1.5 py-0.5 text-[10px] font-semibold sm:flex">
              <CommandIcon className="size-2.5" />K
            </kbd>
          </button>

          <button
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="grid size-9 place-items-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:text-foreground"
          >
            {theme === "dark" ? <Sun className="size-[17px]" /> : <Moon className="size-[17px]" />}
          </button>

          <DropdownMenu
            open={bellOpen}
            onOpenChange={(o) => {
              setBellOpen(o);
              if (o) setTimeout(markAllRead, 1200);
            }}
          >
            <DropdownMenuTrigger asChild>
              <button
                aria-label="Notifications"
                className="relative grid size-9 place-items-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:text-foreground"
              >
                <Bell className="size-[17px]" />
                {unread > 0 && (
                  <span className="absolute -right-1 -top-1 grid min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
                    {unread}
                  </span>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[340px] p-0">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <span className="text-sm font-bold">Notifications</span>
                <span className="text-[11px] font-semibold text-primary">{unread} new</span>
              </div>
              <div className="scrollbar-slim max-h-80 overflow-y-auto">
                {notifications.slice(0, 7).map((n, i) => (
                  <motion.div
                    key={n.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="flex gap-3 border-b border-border/60 px-4 py-3 last:border-0 hover:bg-muted/50"
                  >
                    <span
                      className={cn(
                        "mt-1.5 size-2 shrink-0 rounded-full",
                        n.unread ? "bg-primary" : "bg-border",
                      )}
                    />
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold">{n.title}</div>
                      <div className="text-xs text-muted-foreground">{n.body}</div>
                      <div className="mt-1 text-[11px] text-muted-foreground/70">{n.time}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
              <Link
                to="/app/notifications"
                className="block border-t border-border px-4 py-2.5 text-center text-[13px] font-semibold text-primary hover:bg-muted/50"
              >
                Open notification centre
              </Link>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2.5 rounded-xl border border-border bg-card py-1 pl-1 pr-2.5 transition-colors hover:border-primary/40">
                <Avatar src={session.photo} name={session.name} size={28} />
                <span className="hidden text-left leading-tight sm:block">
                  <span className="block text-[12px] font-bold">{session.name}</span>
                  <span className="block text-[10px] text-muted-foreground">
                    {session.subtitle}
                  </span>
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel>
                <div className="text-sm font-bold">{session.name}</div>
                <div className="text-xs font-normal text-muted-foreground">{session.email}</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate({ to: "/app/settings" })}>
                <UserRound className="size-4" /> Profile & settings
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() =>
                  toast.success("Workspace export queued", {
                    description: "A signed download link will be emailed to you.",
                  })
                }
              >
                <Download className="size-4" /> Export workspace
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => {
                  logout();
                  navigate({ to: "/" });
                }}
              >
                <LogOut className="size-4" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="scrollbar-slim min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
          <footer className="mt-12 border-t border-border pt-5 text-xs text-muted-foreground">
            {SCHOOL.name} ERP • {SCHOOL.session} • Demo environment — all data is simulated.
          </footer>
        </main>
      </div>

      <AddStudentModal />

      {/* Floating action button */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.95 }}
            className="fixed bottom-6 right-6 z-30 grid size-14 place-items-center rounded-2xl brand-gradient text-primary-foreground shadow-[0_18px_40px_-14px_var(--primary)]"
            aria-label="Quick actions"
          >
            <Plus className="size-6" />
          </motion.button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" side="top" className="w-56">
          <DropdownMenuLabel>Quick actions</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {(session.role === "admin" ||
            session.role === "principal" ||
            session.role === "teacher") && (
            <DropdownMenuItem onClick={() => navigate({ to: "/app/attendance" })}>
              Take attendance
            </DropdownMenuItem>
          )}
          {(session.role === "admin" || session.role === "teacher") && (
            <DropdownMenuItem onClick={() => navigate({ to: "/app/homework" })}>
              Assign homework
            </DropdownMenuItem>
          )}
          {(session.role === "admin" || session.role === "teacher") && (
            <DropdownMenuItem onClick={() => navigate({ to: "/app/report-cards" })}>
              Generate report card
            </DropdownMenuItem>
          )}
          {session.role === "admin" && (
            <DropdownMenuItem onClick={() => toast.success("Circular issued to 300 parents")}>
              Issue circular
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <CommandDialog open={paletteOpen} onOpenChange={setPaletteOpen}>
        <CommandInput placeholder="Search students, teachers, classes, homework, modules…" />
        <CommandList className="scrollbar-slim">
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Modules">
            {items.map((i) => (
              <CommandItem
                key={i.to}
                value={`module ${i.label}`}
                onSelect={() => {
                  setPaletteOpen(false);
                  navigate({ to: i.to });
                }}
              >
                <i.icon className="size-4" /> {i.label}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Students">
            {STUDENTS.slice(0, 40).map((s) => (
              <CommandItem
                key={s.id}
                value={`student ${s.name} ${s.classId} ${s.admissionNo}`}
                onSelect={() => {
                  setPaletteOpen(false);
                  navigate({ to: "/app/students/$id", params: { id: s.id } });
                }}
              >
                <Avatar src={s.photo} name={s.name} size={20} /> {s.name}
                <span className="ml-auto text-xs text-muted-foreground">Class {s.classId}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Teachers">
            {TEACHERS.slice(0, 12).map((t) => (
              <CommandItem
                key={t.id}
                value={`teacher ${t.name} ${t.subject}`}
                onSelect={() => {
                  setPaletteOpen(false);
                  navigate({ to: "/app/teachers" });
                }}
              >
                <Avatar src={t.photo} name={t.name} size={20} /> {t.name}
                <span className="ml-auto text-xs text-muted-foreground">{t.subject}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Classes">
            {CLASSES.map((c) => (
              <CommandItem
                key={c.id}
                value={`class ${c.label}`}
                onSelect={() => {
                  setPaletteOpen(false);
                  navigate({ to: "/app/students", search: { cls: c.id } });
                }}
              >
                {c.label}
                <span className="ml-auto text-xs text-muted-foreground">{c.classTeacher}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Homework">
            {HOMEWORK.map((h) => (
              <CommandItem
                key={h.id}
                value={`homework ${h.title} ${h.subject}`}
                onSelect={() => {
                  setPaletteOpen(false);
                  navigate({ to: "/app/homework" });
                }}
              >
                {h.title}
                <span className="ml-auto text-xs text-muted-foreground">{h.classId}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  );
}
