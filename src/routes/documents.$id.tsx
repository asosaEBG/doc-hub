import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, CheckCircle2, FileText, Lock } from "lucide-react";
import { toast } from "sonner";

import { ProtectedShell } from "@/components/ProtectedShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/lib/auth-store";
import { getReadForUser, useDocs } from "@/lib/documents-store";

// react-pdf pulls DOMMatrix at module load — keep it strictly client-side.
const PdfDocument = lazy(() => import("@/components/PdfDocument"));

export const Route = createFileRoute("/documents/$id")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Lectura de documento — Intranet EBG" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DocReaderPage,
});

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("es-GT", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function DocReaderPage() {
  return (
    <ProtectedShell>
      <DocReader />
    </ProtectedShell>
  );
}

function DocReader() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const user = useAuth((s) => s.user)!;
  const docs = useDocs((s) => s.docs);
  const reads = useDocs((s) => s.reads);
  const confirmRead = useDocs((s) => s.confirmRead);
  const doc = docs.find((d) => d.id === id);

  const existing = doc ? getReadForUser(reads, doc.id, user.username) : undefined;

  const [numPages, setNumPages] = useState(0);
  const [pagesReached, setPagesReached] = useState<Set<number>>(new Set([1]));
  const [pageWidth, setPageWidth] = useState(720);
  const [confirmed, setConfirmed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // Responsive page width
  useEffect(() => {
    function update() {
      const w = scrollRef.current?.clientWidth ?? 720;
      setPageWidth(Math.min(900, w - 48));
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const file = useMemo(() => (doc ? doc.file : null), [doc]);

  if (!doc) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl">Documento no encontrado</h1>
        <Button asChild className="mt-4">
          <Link to="/">Volver al dashboard</Link>
        </Button>
      </div>
    );
  }

  const progress = numPages
    ? Math.round((pagesReached.size / numPages) * 100)
    : 0;
  const allRead = numPages > 0 && pagesReached.size >= numPages;
  const alreadyConfirmed = !!existing;

  function onLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
  }

  function onPageEnter(pageNumber: number) {
    setPagesReached((prev) => {
      if (prev.has(pageNumber)) return prev;
      const next = new Set(prev);
      next.add(pageNumber);
      return next;
    });
  }

  function handleConfirm() {
    if (!allRead) {
      toast.error("Debes recorrer todas las páginas antes de confirmar.");
      return;
    }
    confirmRead(doc!.id, user.username);
    toast.success("Lectura confirmada", {
      description: "Se ha registrado en tu historial.",
    });
    setTimeout(() => navigate({ to: "/" }), 800);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Volver al dashboard
      </Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* PDF viewer */}
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-border bg-secondary/50 px-4 py-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <FileText className="h-4 w-4" />
              <span>
                Página{" "}
                <span className="font-semibold text-foreground">
                  {Math.max(...Array.from(pagesReached))}
                </span>{" "}
                de {numPages || "…"}
              </span>
            </div>
            <Badge variant="outline" className="border-primary/30 text-primary">
              {progress}% recorrido
            </Badge>
          </div>

          <div
            ref={scrollRef}
            className="max-h-[calc(100vh-14rem)] overflow-y-auto bg-muted/40 px-6 py-6"
          >
            <Suspense
              fallback={
                <div className="py-16 text-center text-sm text-muted-foreground">
                  Cargando visor…
                </div>
              }
            >
              <PdfDocument
                file={file!}
                pageWidth={pageWidth}
                numPages={numPages}
                onLoadSuccess={setNumPages}
                onPageEnter={onPageEnter}
              >

              {numPages > 0 && (
                <div className="mx-auto mt-8 max-w-2xl">
                  <Card
                    className={`border-2 p-6 transition-colors ${
                      allRead
                        ? "border-success/40 bg-success/5"
                        : "border-dashed border-border bg-background"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                          allRead
                            ? "bg-success text-success-foreground"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {allRead ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : (
                          <Lock className="h-5 w-5" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-display text-lg font-semibold text-foreground">
                          Confirmación de lectura
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {alreadyConfirmed
                            ? `Ya confirmaste este documento el ${formatDate(existing!.confirmedAt)}.`
                            : allRead
                              ? "Has recorrido todas las páginas. Marca la casilla para dejar constancia oficial de tu lectura."
                              : "Continúa desplazándote por todas las páginas para habilitar la confirmación."}
                        </p>

                        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-md border border-border bg-card p-3 has-[:checked]:border-success has-[:checked]:bg-success/5">
                          <Checkbox
                            checked={confirmed || alreadyConfirmed}
                            disabled={!allRead || alreadyConfirmed}
                            onCheckedChange={(v) => setConfirmed(v === true)}
                            className="mt-0.5 data-[state=checked]:bg-success data-[state=checked]:border-success"
                          />
                          <span className="text-sm text-foreground">
                            Certifico que he leído y comprendido en su totalidad el
                            documento{" "}
                            <span className="font-semibold">{doc.title}</span>.
                          </span>
                        </label>

                        {!alreadyConfirmed && (
                          <Button
                            className="mt-4 bg-primary hover:bg-primary-glow"
                            disabled={!allRead || !confirmed}
                            onClick={handleConfirm}
                          >
                            <CheckCircle2 className="mr-2 h-4 w-4" />
                            Registrar lectura
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                </div>
              )}
              </PdfDocument>
            </Suspense>
          </div>
        </Card>

        {/* Sidebar */}
        <aside className="space-y-4">
          <Card className="overflow-hidden">
            <div className="bg-hero p-5 text-primary-foreground">
              <Badge className="mb-2 border-0 bg-primary text-primary-foreground">
                {doc.category}
              </Badge>
              <h1 className="font-display text-xl font-semibold leading-snug">
                {doc.title}
              </h1>
              <p className="mt-2 text-xs text-primary-foreground/70">
                {doc.description}
              </p>
            </div>
            <div className="space-y-3 p-5 text-sm">
              <InfoRow label="Subido" value={formatDate(doc.uploadedAt)} />
              <InfoRow label="Por" value={doc.uploadedBy} />
              <InfoRow label="Páginas" value={String(numPages || doc.pages)} />
              {alreadyConfirmed && (
                <InfoRow
                  label="Leído"
                  value={formatDate(existing!.confirmedAt)}
                  highlight
                />
              )}
            </div>
          </Card>

          <Card className="p-5">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">Progreso de lectura</span>
              <span className="font-semibold text-primary">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2 [&>div]:bg-primary" />
            <p className="mt-3 text-xs text-muted-foreground">
              {pagesReached.size} de {numPages || "…"} páginas recorridas.
              Debes ver todas las páginas para poder confirmar la lectura.
            </p>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function InfoRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={`text-right font-medium ${
          highlight ? "text-success" : "text-foreground"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

