import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Upload,
  FileText,
  Trash2,
  Users,
  BarChart3,
  ShieldCheck,
  Plus,
} from "lucide-react";

import { ProtectedShell } from "@/components/ProtectedShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth, MOCK_USERS } from "@/lib/auth-store";
import { useDocs } from "@/lib/documents-store";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Administración — Intranet EBG" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("es-GT", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function AdminPage() {
  return (
    <ProtectedShell>
      <AdminBody />
    </ProtectedShell>
  );
}

function AdminBody() {
  const user = useAuth((s) => s.user)!;
  const navigate = useNavigate();
  const docs = useDocs((s) => s.docs);
  const reads = useDocs((s) => s.reads);
  const addDocument = useDocs((s) => s.addDocument);
  const removeDocument = useDocs((s) => s.removeDocument);

  useEffect(() => {
    if (user.role !== "admin") {
      toast.error("Acceso restringido: se requiere rol administrador.");
      navigate({ to: "/", replace: true });
    }
  }, [user.role, navigate]);

  if (user.role !== "admin") return null;

  const totalUsers = Object.keys(MOCK_USERS).length;
  const totalReads = reads.length;
  const complianceRate =
    docs.length && totalUsers
      ? Math.round((totalReads / (docs.length * totalUsers)) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs uppercase tracking-widest text-primary">
            <ShieldCheck className="h-3.5 w-3.5" /> Panel administrativo
          </div>
          <h1 className="font-display text-3xl font-semibold text-foreground sm:text-4xl">
            Gestión de contenido
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Vista previa: administra documentos y consulta el cumplimiento del personal.
          </p>
        </div>
        <UploadDialog onSubmit={addDocument} />
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <MetricCard
          icon={<FileText />}
          label="Documentos"
          value={docs.length}
          hint="Publicados en la intranet"
        />
        <MetricCard
          icon={<Users />}
          label="Usuarios activos"
          value={totalUsers}
          hint="Personal con acceso"
        />
        <MetricCard
          icon={<BarChart3 />}
          label="Cumplimiento"
          value={`${complianceRate}%`}
          hint={`${totalReads} lecturas confirmadas`}
        />
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-border bg-secondary/50 px-6 py-4">
          <h2 className="font-display text-lg font-semibold">Documentos</h2>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Título</TableHead>
              <TableHead>Categoría</TableHead>
              <TableHead>Subido</TableHead>
              <TableHead>Lecturas</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {docs.map((d) => {
              const count = reads.filter((r) => r.documentId === d.id).length;
              return (
                <TableRow key={d.id}>
                  <TableCell>
                    <div className="font-medium text-foreground">{d.title}</div>
                    <div className="line-clamp-1 text-xs text-muted-foreground">
                      {d.description}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{d.category}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(d.uploadedAt)}
                  </TableCell>
                  <TableCell>
                    <Badge className="bg-primary/10 text-primary hover:bg-primary/10">
                      {count} / {totalUsers}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        removeDocument(d.id);
                        toast.success("Documento eliminado (mockup)");
                      }}
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>

      <Card className="mt-6 overflow-hidden">
        <div className="border-b border-border bg-secondary/50 px-6 py-4">
          <h2 className="font-display text-lg font-semibold">Usuarios (demo)</h2>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Usuario</TableHead>
              <TableHead>Departamento</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead>Confirmaciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Object.values(MOCK_USERS).map((u) => {
              const count = reads.filter((r) => r.username === u.username).length;
              return (
                <TableRow key={u.username}>
                  <TableCell className="font-medium">{u.fullName}</TableCell>
                  <TableCell className="text-muted-foreground">@{u.username}</TableCell>
                  <TableCell>{u.department}</TableCell>
                  <TableCell>
                    <Badge
                      className={
                        u.role === "admin"
                          ? "bg-primary text-primary-foreground hover:bg-primary"
                          : "bg-secondary text-secondary-foreground hover:bg-secondary"
                      }
                    >
                      {u.role}
                    </Badge>
                  </TableCell>
                  <TableCell>{count} / {docs.length}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  hint: string;
}) {
  return (
    <Card className="p-6 shadow-card-soft">
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase tracking-widest text-muted-foreground">
          {label}
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
          {icon}
        </div>
      </div>
      <div className="mt-3 font-display text-3xl font-semibold text-foreground">
        {value}
      </div>
      <div className="mt-1 text-xs text-muted-foreground">{hint}</div>
    </Card>
  );
}

function UploadDialog({
  onSubmit,
}: {
  onSubmit: (d: {
    title: string;
    category: string;
    file: string;
    uploadedBy: string;
    pages: number;
    description: string;
  }) => void;
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("General");
  const [description, setDescription] = useState("");
  const user = useAuth((s) => s.user)!;

  function submit() {
    if (!title.trim()) {
      toast.error("Ingresa un título");
      return;
    }
    // Mockup: reuse existing sample PDF
    onSubmit({
      title,
      category,
      description: description || "Documento cargado desde el panel administrativo.",
      file: "/__l5e/assets-v1/e514c4ec-7b97-4548-8b0e-0acdf339a7ea/coretic-2026.pdf",
      uploadedBy: user.fullName,
      pages: 6,
    });
    toast.success("Documento publicado (mockup)");
    setOpen(false);
    setTitle("");
    setCategory("General");
    setDescription("");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary-glow">
          <Plus className="mr-2 h-4 w-4" /> Nuevo documento
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Publicar documento</DialogTitle>
          <DialogDescription>
            En esta vista de demostración se registra el metadato; el PDF
            queda asociado a un archivo de ejemplo.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Título</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Circular 003-2026"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cat">Categoría</Label>
            <Input
              id="cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="desc">Descripción</Label>
            <Textarea
              id="desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
          <div className="rounded-md border border-dashed border-border bg-muted/50 p-4 text-center text-sm text-muted-foreground">
            <Upload className="mx-auto mb-2 h-6 w-6" />
            Arrastra un PDF (mockup — sin subida real)
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={submit} className="bg-primary hover:bg-primary-glow">
            Publicar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
