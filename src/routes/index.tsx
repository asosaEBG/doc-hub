import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { CheckCircle2, Clock, FileText, TrendingUp, Search } from "lucide-react";
import { ProtectedShell } from "@/components/ProtectedShell";
import { useAuth } from "@/lib/auth-store";
import { useDocs, getReadForUser } from "@/lib/documents-store";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Intranet EBG" },
      { name: "description", content: "Documentos pendientes y leídos del personal." },
    ],
  }),
  component: DashboardPage,
});

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("es-GT", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function DashboardPage() {
  return (
    <ProtectedShell>
      <DashboardBody />
    </ProtectedShell>
  );
}

function DashboardBody() {
  const user = useAuth((s) => s.user)!;
  const docs = useDocs((s) => s.docs);
  const reads = useDocs((s) => s.reads);
  const [query, setQuery] = useState("");

  const enriched = useMemo(
    () =>
      docs.map((d) => {
        const record = getReadForUser(reads, d.id, user.username);
        return { ...d, read: !!record, record };
      }),
    [docs, reads, user.username],
  );

  const filtered = enriched.filter(
    (d) =>
      d.title.toLowerCase().includes(query.toLowerCase()) ||
      d.category.toLowerCase().includes(query.toLowerCase()),
  );

  const readList = filtered.filter((d) => d.read);
  const pendingList = filtered.filter((d) => !d.read);
  const completion = docs.length
    ? Math.round((enriched.filter((d) => d.read).length / docs.length) * 100)
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      {/* Hero + stats */}
      <div className="mb-8 grid gap-6 lg:grid-cols-3">
        <Card className="relative overflow-hidden bg-hero p-8 text-primary-foreground lg:col-span-2">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary-glow/25 blur-3xl" />
          <div className="relative">
            <div className="text-xs uppercase tracking-widest text-primary-foreground/60">
              Bienvenido de vuelta
            </div>
            <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
              {user.fullName.split(" ")[0]}, tu lectura importa
            </h1>
            <p className="mt-2 max-w-xl text-sm text-primary-foreground/70">
              Mantén al día tus lecturas obligatorias y respalda tu cumplimiento
              normativo dentro de la Escuela Bancaria de Guatemala.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <Progress
                value={completion}
                className="h-2 flex-1 bg-primary-foreground/15 [&>div]:bg-steel-gradient"
              />
              <span className="text-sm font-semibold text-primary-foreground">{completion}%</span>
            </div>
            <div className="mt-2 text-xs text-primary-foreground/60">
              Progreso general de cumplimiento
            </div>
          </div>
        </Card>

        <div className="grid gap-4">
          <StatCard
            icon={<FileText className="h-5 w-5" />}
            label="Documentos totales"
            value={docs.length}
            tone="primary"
          />
          <StatCard
            icon={<CheckCircle2 className="h-5 w-5" />}
            label="Leídos"
            value={readList.length}
            tone="success"
          />
          <StatCard
            icon={<Clock className="h-5 w-5" />}
            label="Pendientes"
            value={pendingList.length}
            tone="warning"
          />
        </div>
      </div>

      {/* Search + tabs */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-foreground">
            Biblioteca de documentos
          </h2>
          <p className="text-sm text-muted-foreground">
            Confirma tu lectura al terminar cada documento.
          </p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar documento…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <Tabs defaultValue="pending">
        <TabsList className="bg-secondary">
          <TabsTrigger value="pending" className="gap-2">
            <Clock className="h-4 w-4" /> Pendientes ({pendingList.length})
          </TabsTrigger>
          <TabsTrigger value="read" className="gap-2">
            <CheckCircle2 className="h-4 w-4" /> Leídos ({readList.length})
          </TabsTrigger>
          <TabsTrigger value="all" className="gap-2">
            <TrendingUp className="h-4 w-4" /> Todos ({filtered.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-6">
          <DocGrid items={pendingList} emptyText="No tienes documentos pendientes. ¡Excelente!" />
        </TabsContent>
        <TabsContent value="read" className="mt-6">
          <DocGrid items={readList} emptyText="Aún no has confirmado ninguna lectura." />
        </TabsContent>
        <TabsContent value="all" className="mt-6">
          <DocGrid items={filtered} emptyText="Sin resultados." />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  tone: "primary" | "success" | "warning";
}) {
  const toneCls =
    tone === "success"
      ? "bg-success/10 text-success"
      : tone === "warning"
        ? "bg-warning/15 text-warning"
        : "bg-primary/10 text-primary";
  return (
    <Card className="flex items-center gap-4 p-5 shadow-card-soft">
      <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${toneCls}`}>
        {icon}
      </div>
      <div>
        <div className="text-2xl font-semibold text-foreground">{value}</div>
        <div className="text-xs uppercase tracking-wider text-muted-foreground">
          {label}
        </div>
      </div>
    </Card>
  );
}

function DocGrid({
  items,
  emptyText,
}: {
  items: ReturnType<typeof useEnriched>;
  emptyText: string;
}) {
  if (items.length === 0) {
    return (
      <Card className="p-12 text-center">
        <p className="text-sm text-muted-foreground">{emptyText}</p>
      </Card>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((d) => (
        <DocCard key={d.id} doc={d} />
      ))}
    </div>
  );
}

// Utility type helper
type EnrichedDoc = ReturnType<typeof useEnriched>[number];
function useEnriched() {
  const user = useAuth((s) => s.user)!;
  const docs = useDocs((s) => s.docs);
  const reads = useDocs((s) => s.reads);
  return docs.map((d) => {
    const record = getReadForUser(reads, d.id, user.username);
    return { ...d, read: !!record, record };
  });
}

function DocCard({ doc }: { doc: EnrichedDoc }) {
  return (
    <Link
      to="/documents/$id"
      params={{ id: doc.id }}
      className="group block"
    >
      <Card className="relative flex h-full flex-col overflow-hidden bg-card-gradient shadow-card-soft transition-all hover:-translate-y-1 hover:shadow-elegant">
        {/* Preview */}
        <div className="relative flex h-40 items-center justify-center overflow-hidden bg-hero">
          <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(90deg,transparent_23px,rgba(255,255,255,0.15)_24px),linear-gradient(0deg,transparent_23px,rgba(255,255,255,0.15)_24px)] [background-size:24px_24px]" />
          <FileText className="relative h-16 w-16 text-primary/70" strokeWidth={1.2} />
          <Badge
            className={`absolute right-3 top-3 border-0 ${
              doc.read
                ? "bg-success text-success-foreground"
                : "bg-warning text-warning-foreground"
            }`}
          >
            {doc.read ? "Leído" : "Pendiente"}
          </Badge>
          <Badge
            variant="outline"
            className="absolute left-3 top-3 border-primary-foreground/30 bg-primary-foreground/10 text-primary-foreground backdrop-blur"
          >
            {doc.category}
          </Badge>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <h3 className="font-display text-lg font-semibold leading-snug text-foreground group-hover:text-primary">
            {doc.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
            {doc.description}
          </p>

          <div className="mt-4 space-y-1.5 border-t border-border pt-3 text-xs text-muted-foreground">
            <div className="flex justify-between">
              <span>Subido</span>
              <span className="font-medium text-foreground">
                {formatDate(doc.uploadedAt)}
              </span>
            </div>
            {doc.read && doc.record && (
              <div className="flex justify-between text-success">
                <span>Confirmado</span>
                <span className="font-medium">
                  {formatDate(doc.record.confirmedAt)}
                </span>
              </div>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}
