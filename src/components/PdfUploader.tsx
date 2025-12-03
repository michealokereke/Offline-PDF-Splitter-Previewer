// src/components/PdfUploader.tsx
import React from "react";

interface PdfUploaderProps {
  file: File | null;
  onFileSelect: (file: File | null) => void;
}

const PdfUploader: React.FC<PdfUploaderProps> = ({ onFileSelect, file }) => {
  return (
    <section className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 shadow-lg max-w-full">
      <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-linear-to-r from-blue-400 to-purple-400 mb-4">
        Upload Document
      </h2>
      <input
        type="file"
        // REMOVED: accept="application/pdf"
        onChange={(e) => {
          if (!e.target.files?.[0]) {
            onFileSelect(null);
            return;
          }

          onFileSelect(e.target.files[0]);
        }}
        className="w-full p-3 rounded-lg bg-gray-800 border border-gray-600 text-gray-200 hover:border-blue-400 transition"
      />

      <p className="mt-2 text-gray-400 text-sm">
        Your file stays private. Everything runs offline.
      </p>

      {file && (
        <p
          className="text-sm text-blue-700 mt-2 border rounded-3xl p-2 max-w-72 truncate"
          onClick={() => onFileSelect(null)}
        >
          ❌ **{file.name}** ({file.type})
        </p>
      )}
    </section>
  );
};

export default PdfUploader;