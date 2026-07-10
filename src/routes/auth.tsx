import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Hash, Lock, ShieldCheck, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { MOCK_USERS, useAuth } from "@/lib/auth-store";
import { ThemeToggle } from "@/components/ThemeToggle";
import logoBlanco from "@/assets/ebg-blanco.png";
import logoNegro from "@/assets/ebg-negro.png";



export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Acceso — Intranet EBG" },
      { name: "description", content: "Ingreso seguro al portal interno EBG." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const login = useAuth((s) => s.login);
  const user = useAuth((s) => s.user);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate({ to: "/", replace: true });
  }, [user, navigate]);

  function handleStep1(e: React.FormEvent) {
    e.preventDefault();
    const key = username.trim().toLowerCase();
    if (!MOCK_USERS[key]) {
      toast.error("Usuario no encontrado", {
        description: "Prueba con: jperez, mgarcia o admin",
      });
      return;
    }
    setUsername(key);
    setStep(2);
  }

  function handleStep2(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 4) {
      toast.error("Contraseña muy corta");
      return;
    }
    if (otp.length < 4) {
      toast.error("Código MFA muy corto");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      login(MOCK_USERS[username]);
      toast.success(`Bienvenido, ${MOCK_USERS[username].fullName}`);
      navigate({ to: "/" });
    }, 700);
  }

  return (
    <div className="flex min-h-screen bg-background">
      <div className="absolute right-4 top-4 z-10 lg:right-6 lg:top-6">
        <ThemeToggle variant="plain" />
      </div>
      {/* Left brand panel */}
      <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-hero p-12 text-primary-foreground lg:flex">
        <div className="absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-primary-glow/15 blur-3xl" />
        <div className="absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-primary-glow/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <img src={logoBlanco} alt="EBG" className="h-12 w-auto" />
          <div>
            <div className="font-display text-lg font-semibold">Intranet EBG</div>
            <div className="text-[11px] uppercase tracking-widest text-primary-foreground/60">
              Escuela Bancaria de Guatemala
            </div>
          </div>
        </div>

        <div className="relative max-w-md">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/5 px-3 py-1 text-xs uppercase tracking-widest text-primary-foreground/80">
            <ShieldCheck className="h-3.5 w-3.5" /> Acceso seguro
          </div>
          <h1 className="font-display text-4xl font-semibold leading-tight">
            Formación y cumplimiento
            <br />
            <span className="text-primary-foreground/70">al alcance de tu equipo.</span>
          </h1>
          <p className="mt-4 text-sm text-primary-foreground/70">
            Un portal privado donde el personal consulta y confirma la lectura
            de la documentación oficial del banco.
          </p>
        </div>

        <div className="relative text-xs text-primary-foreground/50">
          © {new Date().getFullYear()} Escuela Bancaria de Guatemala
        </div>
      </aside>


      {/* Right form panel */}
      <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-10">
        <img
          src={logoNegro}
          alt="EBG"
          className="mb-6 h-14 w-auto dark:hidden lg:hidden"
        />
        <Card className="w-full max-w-md p-8 shadow-elegant">
          {/* Stepper */}
          <div className="mb-8 flex items-center gap-3">
            <StepBadge index={1} active={step >= 1} label="Usuario" />
            <div
              className={`h-px flex-1 transition-colors ${
                step === 2 ? "bg-primary" : "bg-border"
              }`}
            />
            <StepBadge index={2} active={step === 2} label="Verificación" />
          </div>

          {step === 1 ? (
            <form onSubmit={handleStep1} className="space-y-5">
              <div>
                <h2 className="font-display text-2xl font-semibold text-foreground">
                  Ingresa a la intranet
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Escribe tu usuario institucional para continuar.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="user">Usuario</Label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="user"
                    autoFocus
                    autoComplete="username"
                    placeholder="ej. jperez"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="pl-10 h-11"
                    required
                  />
                </div>
              </div>
              <Button type="submit" className="h-11 w-full bg-primary hover:bg-primary-glow">
                Continuar <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
              <div className="rounded-md border border-dashed border-border bg-muted/50 p-3 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Demo:</span> usa{" "}
                <code className="rounded bg-background px-1">jperez</code>,{" "}
                <code className="rounded bg-background px-1">mgarcia</code> o{" "}
                <code className="rounded bg-background px-1">admin</code>.
                Contraseña libre (mín. 4) · MFA libre (6 dígitos).
              </div>
            </form>
          ) : (
            <form onSubmit={handleStep2} className="space-y-5">
              <div>
                <h2 className="font-display text-2xl font-semibold text-foreground">
                  Verificación en dos pasos
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Continuando como{" "}
                  <span className="font-medium text-foreground">
                    {MOCK_USERS[username]?.fullName}
                  </span>
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="pwd">Contraseña</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="pwd"
                    autoFocus
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10 h-11"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="mfa">Código MFA</Label>
                <div className="relative">
                  <Hash className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="mfa"
                    type="text"
                    autoComplete="one-time-code"
                    placeholder="ej. A1B2C3D4"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="pl-10 h-11 tracking-widest"
                    required
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Ingresa el código de tu aplicación autenticadora.
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="h-11"
                  onClick={() => setStep(1)}
                >
                  <ArrowLeft className="mr-1 h-4 w-4" /> Atrás
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="h-11 flex-1 bg-primary hover:bg-primary-glow"
                >
                  {loading ? "Verificando…" : "Ingresar"}
                </Button>
              </div>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}

function StepBadge({
  index,
  active,
  label,
}: {
  index: number;
  active: boolean;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
          active
            ? "bg-primary text-primary-foreground shadow-card-soft"
            : "bg-muted text-muted-foreground"
        }`}
      >
        {index}
      </div>
      <div
        className={`text-xs font-medium uppercase tracking-wider ${
          active ? "text-foreground" : "text-muted-foreground"
        }`}
      >
        {label}
      </div>
    </div>
  );
}
