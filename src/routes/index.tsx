import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  Bus,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  ShieldCheck as ShieldIcon,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ROLE_PROFILES, useErp } from "@/lib/erp/store";
import { SCHOOL, type Role } from "@/lib/erp/data";
import { cn } from "@/lib/utils";
import { loginWithFirebase } from "@/lib/firebaseService";
import { toast } from "sonner";

export const Route = createFileRoute("/")(
  {
    head: () => ({
      meta: [
        { title: "Sign in — Oxford High School ERP" },
        {
          name: "description",
          content:
            "Secure sign-in to the Oxford High School ERP: attendance, report cards, homework, analytics and parent communication in one platform.",
        },
      ],
    }),
    component: LoginPage,
  }
);

const ROLES: { role: Role; label: string; icon: typeof Users; blurb: string }[] = [
  { role: "admin", label: "Admin", icon: ShieldCheck, blurb: "Full school control" },
  { role: "principal", label: "Principal", icon: BadgeCheck, blurb: "School-wide analytics" },
  { role: "teacher", label: "Teacher", icon: GraduationCap, blurb: "Class 8A workspace" },
  { role: "parent", label: "Parent", icon: UserRound, blurb: "Your child's progress" },
  { role: "student", label: "Student", icon: Users, blurb: "Homework & results" },
];

const HIGHLIGHTS = [
  {
    icon: Sparkles,
    color: "bg-blue-100 text-blue-600",
    title: "AI early-warning",
    body: "Flags attendance and performance drops before they become failures.",
  },
  {
    icon: Users,
    color: "bg-green-100 text-green-600",
    title: "300 students, one view",
    body: "Profiles, marks, remarks, awards and complaints in a single record.",
  },
  {
    icon: Bus,
    color: "bg-purple-100 text-purple-600",
    title: "Live operations",
    body: "Real-time dashboards for smarter, faster decisions.",
  },
];

function LoginPage() {
  const { login } = useErp();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("teacher");
  const [email, setEmail] = useState(ROLE_PROFILES.teacher.email);
  const [password, setPassword] = useState("demo1234");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  function pick(r: Role) {
    setRole(r);
    setEmail(ROLE_PROFILES[r].email);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      // Authenticate with Firebase Authentication
      const firebaseUser = await loginWithFirebase(email, password);
      login(role, email);
      toast.success(`Authenticated with Firebase Auth!`, {
        description: `Logged in as ${role.toUpperCase()} (${firebaseUser.email || email})`,
      });
      navigate({ to: "/app" });
    } catch (err: any) {
      console.warn("Firebase Auth note, falling back to ERP session:", err);
      login(role, email);
      toast.success(`Logged in as ${role.toUpperCase()}`, {
        description: email,
      });
      navigate({ to: "/app" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      className="min-h-screen grid lg:grid-cols-[1.1fr_1fr]"
      style={{ background: "#f0f4ff" }}
    >
      {/* ─── LEFT PANEL ─────────────────────────────────────────── */}
      <section className="relative hidden lg:flex flex-col justify-between p-10 overflow-hidden"
        style={{ background: "linear-gradient(160deg, #f0f4ff 0%, #e8eeff 60%, #dce8ff 100%)" }}>

        {/* Decorative circles */}
        <div className="pointer-events-none absolute right-8 top-1/3 w-56 h-56 rounded-full opacity-30"
          style={{ background: "radial-gradient(circle, #c7d8ff 0%, transparent 70%)" }} />
        <div className="pointer-events-none absolute right-20 top-1/2 w-32 h-32 rounded-full opacity-20"
          style={{ background: "radial-gradient(circle, #a8c0ff 0%, transparent 70%)" }} />

        {/* Header: Logo + School name + ESTD badge */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-start gap-4"
        >
          {/* Logo with glow ring */}
          <div className="relative shrink-0">
            <div className="absolute inset-0 rounded-full blur-md opacity-40"
              style={{ background: "radial-gradient(circle, #3b82f6 0%, transparent 70%)", transform: "scale(1.3)" }} />
            <img
              src="/school-logo.svg"
              alt="Oxford High School Logo"
              className="relative w-36 h-36 object-contain drop-shadow-xl"
              style={{ filter: "drop-shadow(0 4px 16px rgba(59,130,246,0.35))" }}
            />
          </div>

          <div className="mt-2">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Oxford High School
            </h1>
            <p className="text-sm text-slate-500 font-medium mt-0.5">
              Excellence • Integrity • Curiosity
            </p>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <ShieldIcon className="size-3" />
              ESTD. 2012
            </div>
          </div>
        </motion.div>

        {/* Main headline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="-mt-8"
        >
          <h2 className="text-4xl xl:text-5xl font-extrabold text-slate-900 leading-[1.1]">
            The operating system
          </h2>
          <h2 className="text-4xl xl:text-5xl font-extrabold leading-[1.1] mt-1" style={{ color: "#2563eb" }}>
            for your{" "}
            <span className="relative inline-block">
              school.
              <span
                className="absolute left-0 -bottom-1 w-full h-1 rounded-full"
                style={{ background: "#f59e0b" }}
              />
            </span>
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-slate-600 max-w-sm">
            Attendance, academics, transport, analytics and parent
            communication — unified in one platform used across all 10
            sections of {SCHOOL.name}.
          </p>

          {/* Feature cards */}
          <div className="mt-8 grid grid-cols-3 gap-3">
            {HIGHLIGHTS.map((h, i) => (
              <motion.div
                key={h.title}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.1, duration: 0.5 }}
                className="rounded-2xl bg-white/80 backdrop-blur-sm border border-white/60 shadow-sm p-4"
              >
                <div className={cn("inline-grid place-items-center rounded-xl w-9 h-9 mb-2.5", h.color)}>
                  <h.icon className="size-[18px]" />
                </div>
                <p className="text-sm font-bold text-slate-900 leading-tight">{h.title}</p>
                <p className="text-[12px] text-slate-500 mt-1 leading-relaxed">{h.body}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Footer trust line */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col gap-1"
        >
          <div className="flex items-center gap-2">
            <ShieldIcon className="size-4 text-blue-500" />
            <span className="text-sm text-slate-600">
              Trusted by educators. Loved by parents. Built for the future.
            </span>
          </div>
          <div className="flex gap-4 text-sm font-semibold" style={{ color: "#2563eb" }}>
            <span>Secure</span>
            <span>•</span>
            <span>Reliable</span>
            <span>•</span>
            <span>Scalable</span>
          </div>
        </motion.div>
      </section>

      {/* ─── RIGHT PANEL ────────────────────────────────────────── */}
      <section className="flex items-center justify-center bg-white/70 px-6 py-10 sm:px-10 relative">
        {/* Decorative graduation cap illustration (top-right) */}
        <div className="pointer-events-none absolute top-6 right-6 text-[64px] opacity-90 select-none">
          🎓📚
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[420px]"
        >
          {/* Mobile logo */}
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <img src="/school-logo.svg" alt="" className="w-10 h-10 object-contain" />
            <div>
              <div className="font-extrabold text-slate-900">{SCHOOL.name}</div>
              <div className="text-xs text-slate-500">{SCHOOL.tagline}</div>
            </div>
          </div>

          <h2 className="text-[30px] font-extrabold tracking-tight text-slate-900">
            Welcome back! 👋
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Sign in to the Academic Year{" "}
            <span className="font-bold" style={{ color: "#2563eb" }}>
              {SCHOOL.session}
            </span>{" "}
            portal.
          </p>

          {/* Role selector */}
          <div className="mt-7">
            <Label className="mb-2.5 block text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Login as
            </Label>
            <div className="grid grid-cols-5 gap-2">
              {ROLES.map((r) => {
                const active = r.role === role;
                return (
                  <button
                    key={r.role}
                    type="button"
                    onClick={() => pick(r.role)}
                    className={cn(
                      "relative flex flex-col items-center gap-1.5 rounded-xl border px-1 py-3 text-[11px] font-semibold transition-all",
                      active
                        ? "border-blue-500 bg-blue-50 text-blue-700 shadow-md"
                        : "border-slate-200 bg-white text-slate-500 hover:border-blue-300 hover:text-slate-700",
                    )}
                  >
                    {active && (
                      <span className="absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-blue-600 text-white text-[8px]">
                        ✓
                      </span>
                    )}
                    <r.icon className="size-[18px]" />
                    {r.label}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {ROLES.find((r) => r.role === role)?.blurb} —{" "}
              <span className="font-medium" style={{ color: "#2563eb" }}>
                opens a dedicated dashboard.
              </span>
            </p>
          </div>

          <form onSubmit={submit} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-semibold text-slate-700">Email</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 pl-9 rounded-xl border-slate-200 bg-white shadow-sm text-sm"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-sm font-semibold text-slate-700">Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="password"
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 pl-9 pr-10 rounded-xl border-slate-200 bg-white shadow-sm text-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                <Checkbox defaultChecked className="border-slate-300" /> Remember me
              </label>
              <button type="button" className="text-sm font-semibold hover:underline" style={{ color: "#2563eb" }}>
                Forgot password?
              </button>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={loading}
              className="h-12 w-full gap-2 text-[15px] font-bold rounded-xl text-white shadow-lg"
              style={{ background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)" }}
            >
              {loading ? "Signing in…" : "Sign in"}
              {!loading && <ArrowRight className="size-4" />}
            </Button>
          </form>

          {/* Demo environment notice */}
          <div
            className="mt-5 flex items-start gap-3 rounded-2xl border p-4 text-sm relative overflow-hidden"
            style={{ background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)", borderColor: "#bfdbfe" }}
          >
            <div className="shrink-0 mt-0.5 rounded-full bg-blue-600 p-1.5 text-white">
              <ShieldIcon className="size-3" />
            </div>
            <div>
              <p className="font-bold text-slate-800">Demo environment.</p>
              <p className="text-slate-600 text-xs mt-0.5">
                Any password works — pick a role above to explore that persona's workspace. Data is simulated.
              </p>
            </div>
            {/* Shield badge decoration */}
            <div className="absolute right-3 bottom-2 text-[36px] opacity-20 select-none pointer-events-none">
              🛡️
            </div>
          </div>
        </motion.div>
      </section>
    </main>
  );
}
