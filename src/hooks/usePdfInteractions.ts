import { useState, useCallback } from 'react';
import { getNormalizedCoordinates } from '../utils/coordinates';
import { usePdfContext } from '../context/PdfContext';

export function usePdfInteractions(pageNumber: number, canvasRef: React.RefObject<HTMLCanvasElement>) {
  const { selectedColor, addAnnotation, rotation } = usePdfContext();
  
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [currentPos, setCurrentPos] = useState({ x: 0, y: 0 });

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    if (!selectedColor || !canvasRef.current) return;
    
    // 1. Get exact normalized coords at click time
    const { x, y } = getNormalizedCoordinates(e, canvasRef.current);
    
    setStartPos({ x, y });
    setCurrentPos({ x, y });
    setIsDrawing(true);
  }, [selectedColor, canvasRef]);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDrawing || !canvasRef.current) return;
    const { x, y } = getNormalizedCoordinates(e, canvasRef.current);
    setCurrentPos({ x, y });
  }, [isDrawing, canvasRef]);

  const onMouseUp = useCallback((e: React.MouseEvent) => {
    if (!isDrawing || !selectedColor || !canvasRef.current) return;
    setIsDrawing(false);

    const { x: endX, y: endY } = getNormalizedCoordinates(e, canvasRef.current);

    // Calculate normalized Rect
    const vX = Math.min(startPos.x, endX);
    const vY = Math.min(startPos.y, endY);
    const vW = Math.abs(endX - startPos.x);
    const vH = Math.abs(endY - startPos.y);

    // Ignore tiny drags
    if (vW < 0.005 && vH < 0.005) return;

    // Convert Visual Coords (Rotated) -> Logical Coords (Unrotated) for saving
    let lX = vX, lY = vY, lW = vW, lH = vH;
    const r = (rotation || 0) % 360;

    // Reverse the rotation math to save as "Upright"
    if (r === 90) {
      lX = vY;
      lY = 1 - (vX + vW);
      lW = vH;
      lH = vW;
    } else if (r === 180) {
      lX = 1 - (vX + vW);
      lY = 1 - (vY + vH);
    } else if (r === 270) {
      lX = 1 - (vY + vH);
      lY = vX;
      lW = vH;
      lH = vW;
    }

    addAnnotation({
      id: Date.now().toString(),
      page: pageNumber,
      x: lX,
      y: lY,
      width: lW,
      height: lH,
      color: selectedColor
    });
  }, [isDrawing, selectedColor, startPos, pageNumber, addAnnotation, canvasRef, rotation]);

  return { isDrawing, startPos, currentPos, onMouseDown, onMouseMove, onMouseUp };
}