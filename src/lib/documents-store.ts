import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface DocumentMeta {
  id: string;
  title: string;
  category: string;
  file: string; // absolute URL or /pdfs/ path
  uploadedAt: string; // ISO
  uploadedBy: string;
  pages: number; // approximate; actual detected at read time
  description: string;
}

export interface ReadingRecord {
  documentId: string;
  username: string;
  confirmedAt: string; // ISO
  progress: number; // 0..100
}

interface DocsState {
  docs: DocumentMeta[];
  reads: ReadingRecord[];
  confirmRead: (documentId: string, username: string) => void;
  addDocument: (doc: Omit<DocumentMeta, "id" | "uploadedAt">) => void;
  removeDocument: (id: string) => void;
}

const seedDocs: DocumentMeta[] = [
  {
    id: "doc-coretic-2026",
    title: "Programa Académico Preliminar CORETIC 2026",
    category: "Formación",
    file: "/pdfs/coretic-2026.pdf",
    uploadedAt: "2026-06-14T09:15:00.000Z",
    uploadedBy: "Ana Morales",
    pages: 6,
    description:
      "Contenido preliminar del Congreso Regional de Tecnología e Innovación Bancaria 2026.",
  },
  {
    id: "doc-cladit-xela",
    title: "Programa Académico CLADIT — Quetzaltenango",
    category: "Formación",
    file: "/pdfs/cladit-xela.pdf",
    uploadedAt: "2026-05-20T14:00:00.000Z",
    uploadedBy: "Ana Morales",
    pages: 6,
    description:
      "Agenda académica del Congreso Latinoamericano de Auditoría Interna y TI en Xela.",
  },
  {
    id: "doc-dia-empleado",
    title: "Día del Empleado Bancario — Edición Digital",
    category: "Institucional",
    file: "/pdfs/dia-empleado-bancario.pdf",
    uploadedAt: "2026-07-05T16:20:00.000Z",
    uploadedBy: "Ana Morales",
    pages: 69,
    description:
      "Boletín especial de la ABG conmemorativo del Día del Empleado Bancario.",
  },
];

export const useDocs = create<DocsState>()(
  persist(
    (set) => ({
      docs: seedDocs,
      reads: [],
      confirmRead: (documentId, username) =>
        set((s) => {
          const exists = s.reads.some(
            (r) => r.documentId === documentId && r.username === username,
          );
          if (exists) return s;
          return {
            reads: [
              ...s.reads,
              {
                documentId,
                username,
                confirmedAt: new Date().toISOString(),
                progress: 100,
              },
            ],
          };
        }),
      addDocument: (doc) =>
        set((s) => ({
          docs: [
            {
              ...doc,
              id: `doc-${Date.now()}`,
              uploadedAt: new Date().toISOString(),
            },
            ...s.docs,
          ],
        })),
      removeDocument: (id) =>
        set((s) => ({ docs: s.docs.filter((d) => d.id !== id) })),
    }),
    {
      name: "ebg-docs",
      version: 4,
      migrate: () => ({ docs: seedDocs, reads: [] }),
    },
  ),
);

export function getReadForUser(
  reads: ReadingRecord[],
  documentId: string,
  username: string,
) {
  return reads.find(
    (r) => r.documentId === documentId && r.username === username,
  );
}
