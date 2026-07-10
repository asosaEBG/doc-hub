import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Match worker to the API version react-pdf actually loaded (avoids
// "API version does not match Worker version" errors when pdfjs-dist is on a
// different major than what react-pdf bundles).
pdfjs.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface Props {
  file: string;
  pageWidth: number;
  onLoadSuccess: (n: number) => void;
  onPageEnter: (n: number) => void;
  numPages: number;
  children?: React.ReactNode;
}

export default function PdfDocument({
  file,
  pageWidth,
  onLoadSuccess,
  onPageEnter,
  numPages,
  children,
}: Props) {
  return (
    <Document
      file={file}
      onLoadSuccess={({ numPages }) => onLoadSuccess(numPages)}
      loading={
        <div className="py-16 text-center text-sm text-muted-foreground">
          Cargando documento…
        </div>
      }
      error={
        <div className="py-16 text-center text-sm text-destructive">
          No se pudo cargar el PDF.
        </div>
      }
    >
      {Array.from({ length: numPages }, (_, i) => i + 1).map((n) => (
        <PageWrapper key={n} pageNumber={n} onEnter={onPageEnter}>
          <Page
            pageNumber={n}
            width={pageWidth}
            renderAnnotationLayer={false}
            renderTextLayer={false}
            className="shadow-card-soft"
          />
        </PageWrapper>
      ))}
      {children}
    </Document>
  );
}

function PageWrapper({
  pageNumber,
  onEnter,
  children,
}: {
  pageNumber: number;
  onEnter: (n: number) => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio > 0.5) {
            onEnter(pageNumber);
          }
        });
      },
      { threshold: [0.5] },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [pageNumber, onEnter]);

  return (
    <div ref={ref} className="mx-auto mb-6 flex justify-center" data-page={pageNumber}>
      {children}
    </div>
  );
}
