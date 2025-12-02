import React, { useState } from "react";
import { PDFDocument } from "pdf-lib";

interface PdfSplitterProps {
  pdfFile: File;
}

interface SplitOption {
  start: number;
  end: number;
  name: string;
}

const PdfSplitter: React.FC<PdfSplitterProps> = ({ pdfFile }) => {
  const [numSplits, setNumSplits] = useState<number>(1);
  const [splits, setSplits] = useState<SplitOption[]>([]);

  const [downloads, setDownloads] = useState<{ name: string; url: string }[]>(
    []
  );

  const handleNumSplitsChange = (value: number) => {
    setNumSplits(value);

    const newSplits: SplitOption[] = [];
    for (let i = 0; i < value; i++) {
      newSplits.push({ start: 1, end: 1, name: `Part-${i + 1}` });
    }
    setSplits(newSplits);
  };

  const handleInputChange = (
    index: number,
    field: keyof SplitOption,
    value: string
  ) => {
    const updated = [...splits];

    if (field === "name") {
      updated[index].name = value;
    } else if (field === "start") {
      updated[index].start = parseInt(value);
    } else if (field === "end") {
      updated[index].end = parseInt(value);
    }

    setSplits(updated);
  };

  const handleSplit = async () => {
    const buffer = await pdfFile.arrayBuffer();
    const pdfDoc = await PDFDocument.load(buffer);

    const newDownloads: { name: string; url: string }[] = [];

    for (let i = 0; i < splits.length; i++) {
      const { start, end, name } = splits[i];
      const newPdf = await PDFDocument.create();

      const pageIndexes = Array.from(
        { length: end - start + 1 },
        (_, idx) => start - 1 + idx
      );

      const copiedPages = await newPdf.copyPages(pdfDoc, pageIndexes);
      copiedPages.forEach((page) => newPdf.addPage(page));

      const pdfBytes = await newPdf.save(); // Uint8Array

      const blob = new Blob([new Uint8Array(pdfBytes)], {
        type: "application/pdf",
      });

      newDownloads.push({ name, url: URL.createObjectURL(blob) });
    }

    setDownloads(newDownloads);
  };

  return (
    <section className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 shadow-xl max-w-3xl mx-auto space-y-6">
      <h2 className="text-xl font-bold text-transparent bg-clip-text bg-linear-to-r from-green-400 to-blue-400 mb-4">
        PDF Splitter
      </h2>

      {/* Number of splits input */}
      <div className="flex items-center space-x-4 mb-4">
        <label>Number of splits:</label>
        <input
          type="number"
          min={1}
          max={20}
          value={numSplits}
          onChange={(e) => handleNumSplitsChange(parseInt(e.target.value))}
          className="w-20 p-2 rounded bg-gray-800 border border-gray-600 text-gray-200"
        />
      </div>

      {/* Dynamic split cards */}
      <div className="space-y-4">
        {splits.map((split, index) => (
          <div
            key={index}
            className="bg-gray-800/30 p-4 rounded-xl border border-gray-600 shadow-md space-y-2"
          >
            <h3 className="font-semibold text-lg">Split {index + 1}</h3>
            <div className="flex space-x-4">
              <input
                type="number"
                min={1}
                placeholder="Start page"
                value={split.start}
                onChange={(e) =>
                  handleInputChange(index, "start", e.target.value)
                }
                className="w-16 p-1 rounded bg-gray-700 border border-gray-500 text-gray-200"
              />
              <input
                type="number"
                min={1}
                placeholder="End page"
                value={split.end}
                onChange={(e) =>
                  handleInputChange(index, "end", e.target.value)
                }
                className="w-16 p-1 rounded bg-gray-700 border border-gray-500 text-gray-200"
              />
              <input
                type="text"
                placeholder="File name"
                value={split.name}
                onChange={(e) =>
                  handleInputChange(index, "name", e.target.value)
                }
                className="flex-1 p-1 rounded bg-gray-700 border border-gray-500 text-gray-200"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Split button */}
      <button
        onClick={handleSplit}
        className="w-full py-2 rounded bg-blue-600 hover:bg-blue-500 text-white font-semibold mt-4"
      >
        Split PDF
      </button>

      {/* Download links */}
      <div className="space-y-2 mt-4">
        {downloads.map((d, idx) => (
          <a
            key={idx}
            href={d.url}
            download={`${d.name}.pdf`}
            className="block p-2 rounded bg-green-600 hover:bg-green-500 text-white font-medium"
          >
            Download {d.name}
          </a>
        ))}
      </div>
    </section>
  );
};

export default PdfSplitter;
