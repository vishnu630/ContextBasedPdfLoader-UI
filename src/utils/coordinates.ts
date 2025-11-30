import React from 'react';

/**
 * Calculates normalized (0-1) coordinates relative to the canvas.
 * This works reliably regardless of scrolling, zooming, or CSS scaling.
 */
export const getNormalizedCoordinates = (
  e: React.MouseEvent | MouseEvent,
  canvas: HTMLCanvasElement
) => {
  const rect = canvas.getBoundingClientRect();
  
  // Calculate position relative to the element
  const clientX = e.clientX;
  const clientY = e.clientY;

  // Subtract the element's top-left position from the mouse position
  const x = clientX - rect.left;
  const y = clientY - rect.top;

  // Normalize (0 to 1) and Clamp to prevent drawing outside bounds
  return {
    x: Math.max(0, Math.min(1, x / rect.width)),
    y: Math.max(0, Math.min(1, y / rect.height))
  };
};