import { useState } from "react";
import PdfUploader from "./components/PdfUploader";
import PdfViewer from "./components/PdfViewer";
import PdfSplitter from "./components/PdfSplitter";

// Define mobile tab for clarity
type ActiveTab = 'splitter' | 'viewer';

const App = () => {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('splitter');

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-4 space-y-10">
      {/* Header */}
      <header className="text-center space-y-2">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-linear-to-r from-blue-400 to-purple-400">
          Offline PDF Splitter & Previewer
        </h1>
        <p className="text-gray-400">Fast, offline, and private</p>
      </header>

      {/* Mobile Tab Navigation */}
      <div className="flex md:hidden justify-center space-x-4 mb-4">
        {/* Splitter Tab Button */}
        <button
          onClick={() => setActiveTab('splitter')}
          className={`px-4 py-2 rounded-lg font-semibold transition ${
            activeTab === 'splitter' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'
          }`}
        >
          Splitter Controls
        </button>
        {/* Viewer Tab Button */}
        <button
          onClick={() => setActiveTab('viewer')}
          disabled={!pdfFile} // Disable if no file is uploaded
          className={`px-4 py-2 rounded-lg font-semibold transition ${
            activeTab === 'viewer' 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-700 text-gray-300 disabled:opacity-50'
          }`}
        >
          PDF Viewer
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-3">
        {/* Left Column: Splitter Controls (Col 1) */}
        <div 
          className={`md:col-span-1 space-y-3 
            ${activeTab === 'splitter' ? 'block' : 'hidden md:block'}` // Show on mobile if 'splitter' is active, always show on desktop
          }
        >
          <PdfUploader file={pdfFile} onFileSelect={setPdfFile} />
          {pdfFile && <PdfSplitter pdfFile={pdfFile} />}
        </div>

        {/* Right Column: PDF Viewer (Col 2 & 3) */}
        <div 
          className={`md:col-span-2 
            ${activeTab === 'viewer' ? 'block' : 'hidden md:block'}` // Show on mobile if 'viewer' is active, always show on desktop
          }
        >
          {pdfFile && <PdfViewer file={pdfFile} />}
        </div>
      </div>
    </div>
  );
};

export default App;