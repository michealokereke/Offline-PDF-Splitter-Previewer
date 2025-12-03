// src/components/PdfViewer.tsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import * as pdfjsLib from "pdfjs-dist";
// Use a standard import for the worker if your build setup supports it, 
// or keep your existing method if the worker path is complex.
import pdfWorker from "pdfjs-dist/build/pdf.worker.mjs?worker";

pdfjsLib.GlobalWorkerOptions.workerPort = new pdfWorker();

interface PdfViewerProps {
  file: File | null;
}

// Initial number of pages to render and pages to load on click
const INITIAL_PAGES = 3;
const PAGES_TO_LOAD_INCREMENT = 5;

const PdfViewer: React.FC<PdfViewerProps> = ({ file }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [pagesRendered, setPagesRendered] = useState<number>(INITIAL_PAGES);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // 1. Load PDF Document (only runs when file changes)
  useEffect(() => {
    setPdfDoc(null);
    setTotalPages(0);
    setPagesRendered(INITIAL_PAGES);
    setError(null);
    
    if (!file) return;

    if (file.type !== 'application/pdf') {
        setError(`Cannot preview ${file.type}. Only PDFs can be viewed.`);
        return;
    }

    const loadPdf = async () => {
      setIsLoading(true);
      try {
        const buffer = await file.arrayBuffer();
        const doc = await pdfjsLib.getDocument({ data: buffer }).promise;
        setPdfDoc(doc);
        setTotalPages(doc.numPages);
      } catch (e) {
        setError("Error loading PDF: File might be corrupted or encrypted.");
      } finally {
        setIsLoading(false);
      }
    };

    loadPdf();
  }, [file]);


  // 2. Render Pages (runs when pdfDoc/pagesRendered changes)
  const renderPages = useCallback(async () => {
    if (!pdfDoc || !containerRef.current || isRendering) return;

    setIsRendering(true);
    const startPage = containerRef.current.children.length + 1;
    const endPage = Math.min(pagesRendered, totalPages);

    for (let pageNum = startPage; pageNum <= endPage; pageNum++) {
      try {
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1.5 });

        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.className = "mb-6 shadow-lg rounded-lg border border-white/20 w-full";

        const ctx = canvas.getContext("2d")!;
        await page.render({ canvasContext: ctx, viewport }).promise;

        containerRef.current!.appendChild(canvas);
      } catch (e) {
        console.error(`Error rendering page ${pageNum}:`, e);
      }
    }
    setIsRendering(false);
  }, [pdfDoc, pagesRendered, totalPages, isRendering]);


  useEffect(() => {
    // Only render new pages when dependencies change
    if (pdfDoc && totalPages > 0) {
        renderPages();
    }
  }, [pdfDoc, pagesRendered, totalPages, renderPages]);


  // 3. Load More Action
  const handleLoadMore = () => {
    setPagesRendered((prev) => Math.min(totalPages, prev + PAGES_TO_LOAD_INCREMENT));
  };


  return (
    <section className="bg-white/10 backdrop-blur-xl p-6 max-w-full rounded-2xl border border-white/20 shadow-xl overflow-y-auto max-h-[600px] space-y-6">
      {(isLoading || isRendering) && (
        <p className="text-blue-400 text-center font-semibold">Loading document...</p>
      )}

      {error && (
        <p className="p-2 bg-red-800 text-white rounded font-semibold text-center">{error}</p>
      )}

      {!file && (
        <p className="text-gray-400 text-center">
          Upload a document to preview it here.
        </p>
      )}

      {/* Canvas container */}
      <div ref={containerRef} className="space-y-6" />

      {/* Load More Button */}
      {totalPages > 0 && pagesRendered < totalPages && (
        <div className="text-center py-4">
          <button
            onClick={handleLoadMore}
            disabled={isRendering || pagesRendered >= totalPages}
            className="px-6 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg text-white font-semibold disabled:bg-gray-500 transition"
          >
            {isRendering 
                ? "Rendering..." 
                : `Load More Pages (${totalPages - pagesRendered} remaining)`
            }
          </button>
        </div>
      )}
      
      {totalPages > 0 && pagesRendered >= totalPages && (
        <p className="text-gray-400 text-center py-4">-- End of Document --</p>
      )}
    </section>
  );
};

export default PdfViewer;