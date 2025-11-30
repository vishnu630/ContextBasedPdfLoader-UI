import React, { useState, useEffect } from 'react';
import { usePdfContext } from '../context/PdfContext';
import { 
  ZoomIn, ZoomOut, RotateCw, ChevronUp, ChevronDown, 
  FileText, ScrollText, Pen, MousePointer2 
} from 'lucide-react';

export function Toolbar() {
  const { 
    scale, setScale, 
    rotation, setRotation, 
    pdfDocument, 
    currentPage, jumpToPage, nextPage, prevPage,
    viewMode, setViewMode,
    selectedColor, setSelectedColor 
  } = usePdfContext();

  // Local state for the input field
  const [pageInput, setPageInput] = useState(String(currentPage));

  // Sync input when page changes via scrolling
  useEffect(() => {
    setPageInput(String(currentPage));
  }, [currentPage]);

  const handlePageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const page = parseInt(pageInput);
    if (page > 0 && page <= (pdfDocument?.numPages || 0)) {
      jumpToPage(page);
    } else {
      // Revert to current page if invalid
      setPageInput(String(currentPage));
    }
  };

  const handleBlur = () => {
    // Revert to current page on blur (clicking away)
    setPageInput(String(currentPage));
  };

  return (
    <div className="h-14 bg-gray-900 text-white flex items-center px-4 gap-4 shadow-md z-20 shrink-0">
      <div className="font-bold text-lg mr-2">ProViewer</div>
      
      {/* Navigation & Editable Page Number */}
      <div className="flex items-center bg-gray-700 rounded-lg overflow-hidden">
        <button 
          onClick={prevPage}
          disabled={currentPage <= 1}
          className="p-2 hover:bg-gray-600 disabled:opacity-30 disabled:hover:bg-gray-700 transition-colors"
        >
          <ChevronUp size={20}/>
        </button>
        
        {/* EDITABLE INPUT */}
        <form onSubmit={handlePageSubmit} className="flex items-center">
          <input
            type="text"
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value)}
            onBlur={handleBlur}
            className="w-12 bg-gray-800 text-center text-sm font-mono focus:outline-none focus:bg-gray-900 border-none h-full py-2"
          />
          <span className="text-gray-400 text-sm px-2 bg-gray-800 h-full flex items-center border-l border-gray-700">
             / {pdfDocument?.numPages || 0}
          </span>
        </form>

        <button 
          onClick={nextPage}
          disabled={!pdfDocument || currentPage >= pdfDocument.numPages}
          className="p-2 hover:bg-gray-600 disabled:opacity-30 disabled:hover:bg-gray-700 transition-colors"
        >
          <ChevronDown size={20}/>
        </button>
      </div>

      <div className="w-px h-8 bg-gray-700 mx-2" />

      {/* View Mode Toggle */}
      <div className="flex bg-gray-700 rounded-lg p-1 gap-1">
        <button
          onClick={() => setViewMode('single')}
          className={`p-1.5 rounded ${viewMode === 'single' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
          title="Single Page"
        >
          <FileText size={18} />
        </button>
        <button
          onClick={() => setViewMode('continuous')}
          className={`p-1.5 rounded ${viewMode === 'continuous' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
          title="Continuous Scroll"
        >
          <ScrollText size={18} />
        </button>
      </div>

      <div className="flex-1" />
      
      {/* Annotation Tools */}
      <div className="flex items-center gap-2 mr-4">
        <button 
          onClick={() => setSelectedColor(null)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-colors ${selectedColor === null ? 'bg-blue-600 text-white' : 'hover:bg-gray-700 text-gray-300'}`}
        >
          <MousePointer2 size={16} />
          <span className="text-sm">Select</span>
        </button>
        
        <button 
          onClick={() => setSelectedColor('#ff0000')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-colors ${selectedColor ? 'bg-red-600 text-white' : 'hover:bg-gray-700 text-gray-300'}`}
        >
          <Pen size={16} />
          <span className="text-sm">Draw</span>
        </button>

        {selectedColor && (
          <div className="flex gap-1 ml-2 bg-gray-800 p-1 rounded-full">
            {['#ff0000', '#00ff00', '#0000ff', '#ffff00'].map(c => (
              <button
                key={c}
                onClick={() => setSelectedColor(c)}
                className={`w-4 h-4 rounded-full border border-white/20 ${selectedColor === c ? 'ring-2 ring-white scale-110' : ''}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        )}
      </div>

      <div className="w-px h-8 bg-gray-700 mx-2" />

      {/* Zoom & Rotate */}
      <div className="flex items-center gap-2">
         <button onClick={() => setScale(Math.max(0.5, scale - 0.1))} className="p-1.5 hover:bg-gray-700 rounded-full"><ZoomOut size={18}/></button>
         <span className="text-sm w-12 text-center font-mono">{Math.round(scale * 100)}%</span>
         <button onClick={() => setScale(Math.min(3, scale + 0.1))} className="p-1.5 hover:bg-gray-700 rounded-full"><ZoomIn size={18}/></button>
      </div>

      <div className="w-px h-8 bg-gray-700 mx-2" />

      <button onClick={() => setRotation((rotation + 90) % 360)} className="p-2 hover:bg-gray-700 rounded-lg" title="Rotate">
        <RotateCw size={18}/>
      </button>
    </div>
  );
}