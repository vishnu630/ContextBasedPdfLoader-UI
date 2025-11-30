import { useEffect, useRef } from 'react';
import { PDFDocumentProxy } from 'pdfjs-dist';

interface Props {
  pdfDocument: PDFDocumentProxy | null;
  pageNumber: number;
  scale: number;
  rotation: number; // Add rotation here
  canvasRef: React.RefObject<HTMLCanvasElement>;
}

export function usePageRenderer({ pdfDocument, pageNumber, scale, rotation, canvasRef }: Props) {
  const renderTaskRef = useRef<any>(null);

  useEffect(() => {
    if (!pdfDocument || !canvasRef.current) return;

    const render = async () => {
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }

      try {
        const page = await pdfDocument.getPage(pageNumber);
        
        // NATIVE ROTATION: We pass rotation here instead of doing it in CSS
        const viewport = page.getViewport({ scale, rotation });
        
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Handle High DPI
        const dpr = window.devicePixelRatio || 1;
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        
        // CSS Style size must match Viewport size
        canvas.style.width = `${viewport.width}px`;
        canvas.style.height = `${viewport.height}px`;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, viewport.width, viewport.height);

        // I added 'as any' here because this was the only error you had in the original code
        const renderTask = page.render({ 
            canvasContext: ctx, 
            viewport 
        } as any);
        
        renderTaskRef.current = renderTask;
        await renderTask.promise;
      } catch (err: any) {
        if (err?.name !== 'RenderingCancelledException') {
          console.error(`Page ${pageNumber} error`, err);
        }
      }
    };

    render();

    return () => {
      if (renderTaskRef.current) renderTaskRef.current.cancel();
    };
  }, [pdfDocument, pageNumber, scale, rotation]); // Re-render when rotation changes
}