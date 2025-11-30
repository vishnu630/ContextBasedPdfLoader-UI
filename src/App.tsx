import React, { useEffect, useState } from 'react';
import { PdfProvider, usePdfContext, Annotation } from './context/PdfContext';
import { Viewer } from './components/Viewer';
import { PdfHeader } from './components/PdfHeader';
import { VerticalColorPicker } from './components/VerticalColorPicker';

// Simulated "API" data
const API_PDF_URL = "https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf";

const API_ANNOTATIONS: Annotation[] = [
  { id: 'api-1', page: 1, x: 0.1, y: 0.1, width: 0.2, height: 0.05, color: '#00ff00' },
  { id: 'api-2', page: 5, x: 0.5, y: 0.5, width: 0.2, height: 0.123, color: '#ff00ff' }
];

function AppContent() {
  const { 
    loadPdf, pdfDocument, isLoading, selectedColor, setSelectedColor,
    // Context values needed for Header:
    scale, setScale,
    rotation, setRotation,
    currentPage, jumpToPage, nextPage, prevPage,
    viewMode, setViewMode
  } = usePdfContext();

  // --- NEW LOCAL STATE FOR HEADER ---
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  // Timer Effect
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds(s => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch PDF Effect
  useEffect(() => {
    const fetchPdfFromApi = async () => {
      try {
        const response = await fetch(API_PDF_URL);
        if (!response.ok) throw new Error("Failed to fetch PDF");
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        loadPdf(objectUrl);
      } catch (error) {
        console.error("API Fetch Error:", error);
      }
    };
    fetchPdfFromApi();
  }, [loadPdf]);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      loadPdf(url);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden">
      
      {/* REPLACED Toolbar with PdfHeader */}
      <PdfHeader 
        currentPage={currentPage}
        numPages={pdfDocument?.numPages || 0}
        onPrev={prevPage}
        onNext={nextPage}
        goToPage={jumpToPage}
        zoomIn={() => setScale(Math.min(3, scale + 0.1))}
        zoomOut={() => setScale(Math.max(0.5, scale - 0.1))}
        rotateCW={() => setRotation((rotation + 90) % 360)}
        rotateCCW={() => setRotation((rotation - 90 + 360) % 360)}
        elapsedSeconds={elapsedSeconds}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        viewMode={viewMode}
        setViewMode={setViewMode}
        // Placeholder search props (since logic isn't implemented yet)
        searchResultsCount={0}
        currentMatchIndex={0}
      />

      <div className="flex flex-1 overflow-hidden relative">
        
        {/* Loading Overlay */}
        {!pdfDocument && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-gray-50/90">
             <div className="bg-white p-8 rounded-lg shadow-xl text-center">
                <h2 className="text-2xl font-bold mb-4 text-gray-800">
                  {isLoading ? "Fetching from API..." : "Upload PDF"}
                </h2>
                {isLoading ? (
                  <div className="text-blue-600 animate-pulse">Downloading PDF...</div>
                ) : (
                  <>
                    <p className="mb-4 text-gray-500">API load failed? Try uploading manually:</p>
                    <input type="file" accept="application/pdf" onChange={onFileChange} 
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" 
                    />
                  </>
                )}
             </div>
          </div>
        )}

        <Viewer />

        <div className="absolute top-0 right-0 h-full z-40 pointer-events-none">
           <VerticalColorPicker 
              selectedColor={selectedColor} 
              onSelectColor={setSelectedColor} 
           />
        </div>

      </div>
    </div>
  );
}

export default function App() {
  return (
    <PdfProvider initialAnnotations={API_ANNOTATIONS}>
      <AppContent />
    </PdfProvider>
  );
}