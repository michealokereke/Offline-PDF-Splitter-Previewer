import React, { useState, useEffect, useCallback, useMemo } from "react";
import { ChangeEvent } from "react";
import { PDFDocument } from "pdf-lib";
import { saveAs } from "file-saver"; // Dependency needed for client-side download

interface SplitOption {
  start: number;
  end: number;
  name: string;
}

interface PdfSplitterProps {
  pdfFile: File;
}

const initialSplit: SplitOption = { start: 1, end: 1, name: 'Part-1' };

const PdfSplitter: React.FC<PdfSplitterProps> = ({ pdfFile }) => {
  const [totalPages, setTotalPages] = useState<number>(0);
  const [numSplits, setNumSplits] = useState<number>(1);
  // Initialize with one split so the controls are immediately visible
  const [splits, setSplits] = useState<SplitOption[]>([initialSplit]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // 1. Load PDF to get total page count
  useEffect(() => {
    let active = true;
    setError(null);
    setTotalPages(0);

    const loadPdf = async () => {
      if (pdfFile.type !== 'application/pdf') {
        setError("Error: Only PDF files can be processed by the splitter.");
        return;
      }
      try {
        const arrayBuffer = await pdfFile.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        if (active) {
          setTotalPages(pdfDoc.getPageCount());
        }
      } catch (e) {
        if (active) {
          setError("Error loading PDF document. It might be corrupted or encrypted.");
        }
      }
    };

    loadPdf();

    return () => {
      active = false;
    };
  }, [pdfFile]);

  // 2. Handle number of splits change
  const handleNumSplitsChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    if (isNaN(value) || value < 1 || value > totalPages) {
      setNumSplits(value); // Allow setting invalid value temporarily for feedback
      return;
    }
    
    setNumSplits(value);

    // Update the splits array to match the new number
    setSplits(prevSplits => {
      const newSplits = Array.from({ length: value }, (_, i) => {
        // Keep existing split data if available
        if (prevSplits[i]) {
          return prevSplits[i];
        }
        // Calculate balanced initial values for new splits
        const pagesPerSplit = Math.floor(totalPages / value);
        const remainder = totalPages % value;
        
        const start = i === 0 ? 1 : prevSplits[i - 1].end + 1;
        let end = start + pagesPerSplit - 1;
        if (i < remainder) {
            end += 1; // Distribute remainder pages
        }
        
        // Ensure end does not exceed totalPages
        end = Math.min(end, totalPages);

        return {
          start: start,
          end: end,
          name: `Part-${i + 1}`,
        };
      });
      return newSplits;
    });
  };

  // 3. Handle individual split option changes
  const handleSplitChange = (index: number, field: keyof SplitOption, value: string | number) => {
    setSplits(prevSplits => 
        prevSplits.map((split, i) => 
            i === index ? { ...split, [field]: typeof value === 'string' ? value : value } : split
        )
    );
  };

  // 4. Validation Logic (Memoized for performance)
  const isSplitValid = useMemo(() => {
    if (totalPages === 0) return false;
    
    return splits.every(s => {
      const start = parseInt(String(s.start), 10);
      const end = parseInt(String(s.end), 10);
      const name = String(s.name).trim();

      // Check for valid numbers and name
      if (isNaN(start) || isNaN(end) || start <= 0 || end <= 0 || !name) {
        return false;
      }

      // Check order and bounds
      if (start > end) {
        return false;
      }
      if (end > totalPages) {
        return false;
      }

      return true;
    });
  }, [splits, totalPages]);


  // 5. Splitting and Downloading logic
  const handleSplit = useCallback(async () => {
    if (!isSplitValid || isProcessing || totalPages === 0) return;

    setIsProcessing(true);
    setError(null);

    try {
      const arrayBuffer = await pdfFile.arrayBuffer();
      const originalPdfDoc = await PDFDocument.load(arrayBuffer);

      for (let i = 0; i < splits.length; i++) {
        const s = splits[i];
        const start = parseInt(String(s.start), 10);
        const end = parseInt(String(s.end), 10);
        const name = s.name.trim();

        // Pages in pdf-lib are 0-indexed internally, but loadPageIndices uses 0-indexed range
        const pageIndices = Array.from({ length: end - start + 1 }, (_, j) => start + j - 1);

        const newPdfDoc = await PDFDocument.create();
        const copiedPages = await newPdfDoc.copyPages(originalPdfDoc, pageIndices);
        copiedPages.forEach(page => newPdfDoc.addPage(page));

        const pdfBytes = await newPdfDoc.save();
        const blob = new Blob([pdfBytes], { type: "application/pdf" });
        
        // Use file-saver to trigger the download
        saveAs(blob, `${name}.pdf`);
      }

    } catch (e) {
      setError("An error occurred during splitting. Check console for details.");
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  }, [splits, pdfFile, isSplitValid, isProcessing, totalPages]);

  // Display Status
  const renderStatus = () => {
    if (error) {
      return <p className="text-red-500 font-semibold">{error}</p>;
    }
    if (totalPages === 0) {
      return <p className="text-gray-400">Loading document structure...</p>;
    }
    return (
      <p className="text-blue-400 font-semibold">
        Document loaded. Total Pages: {totalPages}
      </p>
    );
  };

  return (
    <section className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 shadow-lg max-w-full">
      <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400 mb-4">
        PDF Splitting Controls
      </h2>

      {renderStatus()}

      <div className="mt-4 space-y-4">
        {/* Number of Splits Input */}
        <div>
          <label htmlFor="num-splits" className="block text-gray-300 mb-2">
            Number of Parts to Split Into:
          </label>
          <input
            id="num-splits"
            type="number"
            min="1"
            max={totalPages || 1}
            value={numSplits}
            onChange={handleNumSplitsChange}
            disabled={totalPages === 0 || !!error || isProcessing}
            className="w-full p-2 rounded-lg bg-gray-800 border border-gray-600 text-gray-200 focus:border-blue-400 transition"
            placeholder="e.g., 2"
          />
        </div>

        {/* Individual Split Controls */}
        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
          {splits.map((split, index) => (
            <div key={index} className="p-4 bg-gray-800 rounded-xl border border-gray-700 space-y-3">
              <h3 className="text-lg font-medium text-blue-300">
                Part {index + 1}
              </h3>
              
              {/* Name Input */}
              <div>
                <label className="block text-gray-400 text-sm mb-1">File Name (e.g., Report-Part-1)</label>
                <input
                    type="text"
                    value={split.name}
                    onChange={(e) => handleSplitChange(index, 'name', e.target.value)}
                    className="w-full p-2 rounded-lg bg-gray-900 border border-gray-700 text-gray-200 text-sm"
                    placeholder={`Part-${index + 1}`}
                />
              </div>

              <div className="flex space-x-3">
                {/* Start Page */}
                <div className="flex-1">
                  <label className="block text-gray-400 text-sm mb-1">Start Page</label>
                  <input
                    type="number"
                    min="1"
                    max={totalPages}
                    value={split.start}
                    onChange={(e) => handleSplitChange(index, 'start', parseInt(e.target.value) || 0)}
                    className="w-full p-2 rounded-lg bg-gray-900 border border-gray-700 text-gray-200 text-sm"
                    placeholder="1"
                  />
                </div>
                {/* End Page */}
                <div className="flex-1">
                  <label className="block text-gray-400 text-sm mb-1">End Page</label>
                  <input
                    type="number"
                    min="1"
                    max={totalPages}
                    value={split.end}
                    onChange={(e) => handleSplitChange(index, 'end', parseInt(e.target.value) || 0)}
                    className="w-full p-2 rounded-lg bg-gray-900 border border-gray-700 text-gray-200 text-sm"
                    placeholder={totalPages.toString()}
                  />
                </div>
              </div>

              {/* Validation Feedback */}
              {!isSplitValid && split.start > split.end && (
                <p className="text-xs text-red-400">Start page cannot be after End page.</p>
              )}
              {!isSplitValid && split.end > totalPages && (
                <p className="text-xs text-red-400">End page exceeds document limit ({totalPages}).</p>
              )}
              {!isSplitValid && (parseInt(String(split.start), 10) <= 0 || parseInt(String(split.end), 10) <= 0) && (
                <p className="text-xs text-red-400">Pages must be positive numbers.</p>
              )}
            </div>
          ))}
        </div>

        {/* Split Button */}
        <button
          onClick={handleSplit}
          // Button is disabled if processing, no pages, has an error, OR the splits array is invalid
          disabled={isProcessing || totalPages === 0 || !!error || !isSplitValid}
          className={`w-full py-3 rounded-xl font-bold mt-4 shadow-xl transform transition duration-200 ease-in-out 
            ${
              isProcessing || totalPages === 0 || !!error || !isSplitValid
                ? "bg-gray-600 text-gray-300 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-500 text-white hover:scale-[1.01] active:scale-95"
            }`
          }
        >
          {isProcessing ? "Processing..." : `Split & Download ${numSplits} Part(s)`}
        </button>
        
        {!isSplitValid && (
            <p className="text-sm text-yellow-300 text-center mt-2">
                Please correct the page numbers and file names before splitting.
            </p>
        )}
      </div>
    </section>
  );
};

export default PdfSplitter;