import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { LogOut, LayoutDashboard, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemeToggle } from "./ThemeToggle";
import logoBlanco from "@/assets/ebg-blanco.png";

export function AppHeader() {
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const initials = user?.fullName
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("") ?? "?";

  const linkCls = (active: boolean) =>
    `inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
      active
        ? "bg-primary-foreground/10 text-primary-foreground"
        : "text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/5"
    }`;

  return (
    <header className="sticky top-0 z-40 bg-hero text-primary-foreground shadow-elegant">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-3">
          <img
            src={logoBlanco}
            alt="Escuela Bancaria de Guatemala"
            className="h-10 w-auto"
          />
          <div className="hidden leading-tight sm:block">
            <div className="font-display text-base font-semibold">Intranet EBG</div>
            <div className="text-[10px] uppercase tracking-widest text-primary-foreground/60">
              Escuela Bancaria de Guatemala
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <Link to="/" className={linkCls(pathname === "/")}>
            <LayoutDashboard className="h-4 w-4" /> Dashboard
          </Link>
          {user?.role === "admin" && (
            <Link to="/admin" className={linkCls(pathname === "/admin")}>
              <ShieldCheck className="h-4 w-4" /> Administración
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="h-11 gap-2 px-2 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-steel text-steel-foreground text-xs font-semibold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden text-left leading-tight sm:block">
                  <div className="text-sm font-medium">{user?.fullName}</div>
                  <div className="text-[11px] text-primary-foreground/60">
                    {user?.department}
                  </div>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="text-sm font-medium">{user?.fullName}</div>
                <div className="text-xs text-muted-foreground">@{user?.username}</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  logout();
                  navigate({ to: "/auth" });
                }}
                className="text-destructive focus:text-destructive"
              >
                <LogOut className="mr-2 h-4 w-4" /> Cerrar sesión
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
