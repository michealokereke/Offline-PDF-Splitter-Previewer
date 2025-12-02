// src/components/PdfViewer.tsx
import React, { useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.mjs?worker";

pdfjsLib.GlobalWorkerOptions.workerPort = new pdfWorker();

interface PdfViewerProps {
  file: File | null;
}

const PdfViewer: React.FC<PdfViewerProps> = ({ file }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [totalPages, setTotalPages] = useState<number>(0);

  useEffect(() => {
    if (!file) return;

    const loadPdf = async () => {
      const buffer = await file.arrayBuffer();
      const doc = await pdfjsLib.getDocument({ data: buffer }).promise;
      setPdfDoc(doc);
      setTotalPages(doc.numPages);
    };

    loadPdf();
  }, [file]);

  useEffect(() => {
    if (!pdfDoc || !containerRef.current) return;

    const renderPages = async () => {
      containerRef.current!.innerHTML = ""; // clear previous pages

      for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1.5 });

        const canvas = document.createElement("canvas");

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        canvas.className =
          "mb-6 shadow-lg rounded-lg border border-white/20 w-full"; // nice styling

        const ctx = canvas.getContext("2d")!;
        await page.render({ canvasContext: ctx, viewport }).promise;

        containerRef.current!.appendChild(canvas);
      }
    };

    renderPages();
  }, [pdfDoc, totalPages]);

  return (
    <section
      ref={containerRef}
      className="bg-white/10 backdrop-blur-xl p-6 max-w-full rounded-2xl border border-white/20 shadow-xl overflow-y-auto max-h-[600px] space-y-6"
    >
      {!file && (
        <p className="text-gray-400 text-center">
          Upload a PDF to preview it here.
        </p>
      )}
    </section>
  );
};

export default PdfViewer;
