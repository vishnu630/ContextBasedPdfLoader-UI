import React, { useEffect } from 'react';
import { VariableSizeList as List } from 'react-window';
import AutoSizer from 'react-virtualized-auto-sizer';
import { usePdfContext } from '../context/PdfContext';
import { PdfPage } from './PdfPage';

export function Viewer() {
  const { 
    pdfDocument, 
    pageDimensions, 
    scale, 
    rotation, 
    listRef, 
    viewMode, 
    currentPage, 
    setCurrentPage 
  } = usePdfContext();

  // Force re-calculation of row heights when scale, rotation, or dimensions change
  useEffect(() => {
    if (listRef.current) {
      listRef.current.resetAfterIndex(0);
    }
  }, [scale, rotation, pageDimensions, listRef]);

  if (!pdfDocument) return <div className="flex-1 flex items-center justify-center text-gray-500">No PDF Loaded</div>;

  // Check if current rotation makes the page sideways (90 or 270 degrees)
  const isSideways = Math.abs(rotation % 180) === 90;

  // This function MUST return the exact height for the specific page index
  const getItemSize = (index: number) => {
    const pageNum = index + 1;
    const dim = pageDimensions[pageNum];
    
    // Fallback if dimensions aren't loaded yet
    if (!dim) return 800 * scale; 

    // Swap width/height if rotated 90/270 degrees
    // The visual height in the list is the page's width if rotated
    const visualHeight = isSideways ? dim.width : dim.height;
    
    return (visualHeight * scale) + 40; // +40 for vertical margins/padding
  };

  const onItemsRendered = ({ visibleStartIndex }: { visibleStartIndex: number }) => {
    if (viewMode === 'continuous') {
        setCurrentPage(visibleStartIndex + 1);
    }
  };

  return (
    <div className="flex-1 h-full bg-gray-200 relative overflow-hidden">
      <AutoSizer>
        {({ height, width }) => {
          
          if (viewMode === 'single') {
            return (
              <div 
                className="w-full h-full overflow-auto flex justify-center py-8"
                style={{ width, height }}
              >
                <div style={{ paddingBottom: '2rem' }}>
                    {/* Ensure we pass the key to force re-render on page change */}
                    <PdfPage key={currentPage} pageNumber={currentPage} />
                </div>
              </div>
            );
          }

          return (
            <List
              ref={listRef}
              height={height}
              width={width}
              itemCount={pdfDocument.numPages}
              itemSize={getItemSize}
              overscanCount={2}
              onItemsRendered={onItemsRendered}
              className="scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-200"
            >
              {({ index, style }) => (
                // We pass the style from react-window to PdfPage
                // This style contains the absolute positioning (top/left/height)
                <PdfPage pageNumber={index + 1} style={style} />
              )}
            </List>
          );
        }}
      </AutoSizer>
    </div>
  );
}