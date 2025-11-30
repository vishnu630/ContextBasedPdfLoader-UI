import React, { useRef, useEffect, useMemo } from 'react';
import { usePdfContext, Annotation } from '../context/PdfContext';
import { usePageRenderer } from '../hooks/usePageRenderer';
import { usePdfInteractions } from '../hooks/usePdfInteractions';

interface Props {
  pageNumber: number;
  style?: React.CSSProperties;
}

export const PdfPage = React.memo(({ pageNumber, style }: Props) => {
  const { pdfDocument, scale, rotation, annotations, selectedColor, pageDimensions } = usePdfContext();
  const pdfCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);

  // Calculate exact visual dimensions for this specific page
  const dimensions = useMemo(() => {
    const dim = pageDimensions[pageNumber];
    if (!dim) return { width: 600, height: 800 }; // Safe fallback

    const isSideways = Math.abs(rotation % 180) === 90;
    
    // If rotated 90deg, visual width is original height, visual height is original width
    return {
      width: (isSideways ? dim.height : dim.width) * scale,
      height: (isSideways ? dim.width : dim.height) * scale,
    };
  }, [pageDimensions, pageNumber, scale, rotation]);

  usePageRenderer({ pdfDocument, pageNumber, scale, rotation, canvasRef: pdfCanvasRef });

  const { isDrawing, startPos, currentPos, onMouseDown, onMouseMove, onMouseUp } = 
    usePdfInteractions(pageNumber, overlayCanvasRef);

  // Drawing / Annotation Overlay Logic
  useEffect(() => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = dimensions.width * dpr;
    canvas.height = dimensions.height * dpr;
    
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, dimensions.width, dimensions.height);

    // Draw Saved Annotations
    annotations
      .filter((a: Annotation) => a.page === pageNumber)
      .forEach((a: Annotation) => {
        // Rotation Logic for Annotations
        let vX = a.x, vY = a.y, vW = a.width, vH = a.height;
        const r = (rotation || 0) % 360;

        if (r === 90) {
          vX = 1 - (a.y + a.height); vY = a.x; vW = a.height; vH = a.width;
        } else if (r === 180) {
          vX = 1 - (a.x + a.width); vY = 1 - (a.y + a.height);
        } else if (r === 270) {
          vX = a.y; vY = 1 - (a.x + a.width); vW = a.height; vH = a.width;
        }

        ctx.fillStyle = a.color;
        ctx.globalAlpha = 0.5;
        ctx.fillRect(
          vX * dimensions.width, 
          vY * dimensions.height, 
          vW * dimensions.width, 
          vH * dimensions.height
        );
      });

    // Draw Current Selection
    if (isDrawing && selectedColor) {
      ctx.fillStyle = selectedColor;
      ctx.globalAlpha = 0.5;
      
      const x = Math.min(startPos.x, currentPos.x) * dimensions.width;
      const y = Math.min(startPos.y, currentPos.y) * dimensions.height;
      const w = Math.abs(currentPos.x - startPos.x) * dimensions.width;
      const h = Math.abs(currentPos.y - startPos.y) * dimensions.height;

      ctx.fillRect(x, y, w, h);
    }
  }, [annotations, isDrawing, startPos, currentPos, selectedColor, dimensions, rotation, pageNumber]);

  return (
    // Apply the style from react-window (top/left/height)
    // Add 'flex justify-center' to handle pages narrower than the window
    <div style={style} className="flex justify-center w-full">
      
      {/* Inner container with shadow and margin */}
      <div 
        className="relative shadow-xl bg-white my-4" 
        style={{ width: dimensions.width, height: dimensions.height }}
      >
        <canvas 
          ref={pdfCanvasRef} 
          className="block pointer-events-none"
          style={{ width: '100%', height: '100%' }} 
        />
        <canvas 
          ref={overlayCanvasRef}
          className={`absolute inset-0 w-full h-full z-10 ${selectedColor ? 'cursor-crosshair' : 'cursor-default'}`}
          style={{ width: dimensions.width, height: dimensions.height }}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
        />
      </div>
    </div>
  );
}, (prev, next) => {
  return prev.pageNumber === next.pageNumber && prev.style === next.style;
});