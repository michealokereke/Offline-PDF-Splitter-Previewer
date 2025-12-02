import { useState } from "react";
import PdfUploader from "./components/PdfUploader";
import PdfViewer from "./components/PdfViewer";
import PdfSplitter from "./components/PdfSplitter";

const App = () => {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-4 space-y-10">
      {/* Header */}
      <header className="text-center space-y-2">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-linear-to-r from-blue-400 to-purple-400">
          Offline PDF Splitter & Previewer
        </h1>
        <p className="text-gray-400">Fast, offline, and private</p>
      </header>

      <div className="grid md:grid-cols-3 gap-3">
        <div className="md:col-span-1 space-y-3">
          {" "}
          <PdfUploader file={pdfFile} onFileSelect={setPdfFile} />
          {pdfFile && <PdfSplitter pdfFile={pdfFile} />}
        </div>

        <div className="md:col-span-2">
          {" "}
          {pdfFile && <PdfViewer file={pdfFile} />}
        </div>
      </div>
    </div>
  );
};

export default App;
