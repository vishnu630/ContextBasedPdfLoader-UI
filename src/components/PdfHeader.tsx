import React, { useState, useEffect } from 'react';
import { 
  ZoomIn, ZoomOut, RotateCw, RotateCcw, Search, 
  ChevronLeft, ChevronRight, Plus, AlignJustify 
} from 'lucide-react';

interface PdfHeaderProps {
  currentPage: number;
  numPages?: number;
  onPrev: () => void;
  onNext: () => void;
  goToPage: (n: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  rotateCW: () => void;
  rotateCCW: () => void;
  elapsedSeconds: number;
  searchQuery: string;
  setSearchQuery: (s: string) => void;
  viewMode?: 'single' | 'continuous';
  setViewMode?: (m: 'single' | 'continuous') => void;
  showHintCursor?: (kind: 'plus' | 'hand') => void;
  searchResultsCount?: number;
  currentMatchIndex?: number;
  onNextMatch?: () => void;
  onPrevMatch?: () => void;
}

export function PdfHeader({ 
    currentPage, numPages, onPrev, onNext, goToPage, zoomIn, zoomOut, rotateCW, rotateCCW, 
    elapsedSeconds, searchQuery, setSearchQuery, viewMode, setViewMode, showHintCursor,
    searchResultsCount, currentMatchIndex, onNextMatch, onPrevMatch
}: PdfHeaderProps) {
  
  const [inputPage, setInputPage] = useState<string>(String(currentPage));

  useEffect(() => {
    setInputPage(String(currentPage));
  }, [currentPage]);

  const handlePageInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputPage(e.target.value);
  };

  const commitPage = () => {
    let p = Number(inputPage);
    if (isNaN(p)) p = currentPage;
    goToPage(p);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      commitPage();
      (e.target as HTMLInputElement).blur();
    }
  };

  // Helper styles to mimic the Button/Input components
  const btnClass = "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 hover:bg-gray-700 h-9 px-3 text-white";
  const iconBtnClass = "h-8 w-8 p-0 text-white hover:bg-gray-600 flex items-center justify-center rounded-md transition-colors";

  return (
    <div className="bg-[#2D3748] text-white px-4 py-2 flex items-center gap-2 text-sm flex-wrap shadow-md z-30 relative shrink-0">
      
      {/* Left Group: Tools */}
      <div className="flex items-center gap-1">
        <button className={iconBtnClass} onClick={rotateCCW} title="Rotate Left"><RotateCcw className="w-4 h-4" /></button>
        <button className={iconBtnClass} onClick={rotateCW} title="Rotate Right"><RotateCw className="w-4 h-4" /></button>
        <div className="w-px h-4 bg-gray-600 mx-1"></div>
        <button className={iconBtnClass} onClick={zoomOut} title="Zoom Out"><ZoomOut className="w-4 h-4" /></button>
        <button className={iconBtnClass} onClick={zoomIn} title="Zoom In"><ZoomIn className="w-4 h-4" /></button>
        <div className="w-px h-4 bg-gray-600 mx-1"></div>
        {/* Previous/Next (Large Arrows) */}
        <button className={iconBtnClass} onClick={onPrev}>▲</button>
        <button className={iconBtnClass} onClick={onNext}>▼</button>
      </div>

      <div className="ml-auto flex items-center gap-3">
        
        {/* Search Bar */}
        <div className="flex items-center gap-1 bg-gray-700 rounded p-0.5 border border-gray-600">
            <div className="relative flex items-center">
                <Search className="w-3 h-3 absolute left-2 text-gray-400" />
                <input 
                    type="text" 
                    value={searchQuery} 
                    onChange={(e) => setSearchQuery(e.target.value)} 
                    placeholder="Find..." 
                    className={`pl-7 h-7 w-32 bg-transparent border-none text-white placeholder-gray-400 text-xs focus:ring-0 focus:outline-none ${searchResultsCount ? 'text-yellow-300 font-bold' : ''}`} 
                />
            </div>
            {(searchResultsCount || 0) > 0 && (
                <div className="flex items-center text-[10px] text-gray-300 px-1 border-l border-gray-600 gap-1">
                    <span className="min-w-[30px] text-center">{(currentMatchIndex || 0) + 1}/{searchResultsCount}</span>
                    <button onClick={onPrevMatch} className="hover:bg-gray-600 rounded p-0.5" title="Previous Match">▲</button>
                    <button onClick={onNextMatch} className="hover:bg-gray-600 rounded p-0.5" title="Next Match">▼</button>
                </div>
            )}
        </div>

        {/* Page Nav (Input) */}
        <div className="flex items-center gap-1 px-2 py-1 bg-gray-700 rounded border border-gray-600">
          <button className={iconBtnClass} style={{ width: '1.5rem', height: '1.5rem' }} onClick={onPrev}>
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <div className="flex items-center text-xs">
            <input 
                type="text" 
                value={inputPage} 
                onChange={handlePageInput} 
                onBlur={commitPage}
                onKeyDown={handleKeyDown}
                className="h-6 w-10 text-xs p-0 text-center bg-transparent border-none text-white focus:ring-0 focus:outline-none appearance-none" 
            />
            <span className="text-gray-400 px-1">/ {numPages || 1}</span>
          </div>

          <button className={iconBtnClass} style={{ width: '1.5rem', height: '1.5rem' }} onClick={onNext}>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Timer */}
        <div className="pl-2 pr-2 text-xs font-mono text-gray-400 border-l border-gray-600 h-4 flex items-center">
            {new Date(elapsedSeconds * 1000).toISOString().substr(11, 8)}
        </div>
        
        {/* View Mode & Cursor */}
        <div className="flex items-center gap-1 border-l border-gray-600 pl-2">
          <button 
            className={`${iconBtnClass} ${viewMode === 'continuous' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-300 hover:text-white'}`} 
            onClick={() => setViewMode?.(viewMode === 'continuous' ? 'single' : 'continuous')}
          >
            <AlignJustify className="w-4 h-4" />
          </button>
          <button className={iconBtnClass} onClick={() => showHintCursor?.('plus')} title="Cursor Hint">
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}