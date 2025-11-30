import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export interface Annotation {
  id: string;
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
}

export type ViewMode = 'single' | 'continuous';

export interface PdfContextType {
  pdfDocument: pdfjsLib.PDFDocumentProxy | null;
  loadPdf: (url: string) => void;
  isLoading: boolean;
  scale: number;
  setScale: (s: number) => void;
  rotation: number;
  setRotation: (r: number) => void;
  selectedColor: string | null;
  setSelectedColor: (c: string | null) => void;
  annotations: Annotation[];
  addAnnotation: (a: Annotation) => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  pageDimensions: Record<number, { width: number; height: number }>;
  listRef: any;
  jumpToPage: (pageIndex: number) => void;
  nextPage: () => void;
  prevPage: () => void;
}

const PdfContext = createContext<PdfContextType | null>(null);

interface PdfProviderProps {
  children: React.ReactNode;
  initialAnnotations?: Annotation[];
}

export function PdfProvider({ children, initialAnnotations = [] }: PdfProviderProps) {
  const [pdfDocument, setPdfDocument] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [scale, setScale] = useState(1.0);
  const [rotation, setRotation] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  
  // Load initial annotations into state
  const [annotations, setAnnotations] = useState<Annotation[]>(initialAnnotations);

  const [pageDimensions, setPageDimensions] = useState<Record<number, { width: number; height: number }>>({});
  const [viewMode, setViewMode] = useState<ViewMode>('continuous');
  const [currentPage, setCurrentPage] = useState(1);
  const listRef = useRef<any>(null);

  // If the prop changes (e.g. different API data loaded), update the state
  useEffect(() => {
    if (initialAnnotations.length > 0) {
      setAnnotations(initialAnnotations);
    }
  }, [initialAnnotations]);

  const loadPdf = useCallback(async (url: string) => {
    setIsLoading(true);
    try {
      const loadingTask = pdfjsLib.getDocument(url);
      const pdf = await loadingTask.promise;
      
      setPdfDocument(pdf);
      setCurrentPage(1);

      // Ensure we reset/load annotations when a new PDF loads
      // If you want to clear them when manually uploading, uncomment next line:
      // setAnnotations(initialAnnotations);

      const firstPage = await pdf.getPage(1);
      const firstViewport = firstPage.getViewport({ scale: 1 });
      
      const allDims: Record<number, { width: number; height: number }> = {};
      for (let i = 1; i <= pdf.numPages; i++) {
        allDims[i] = { width: firstViewport.width, height: firstViewport.height };
      }
      setPageDimensions(allDims);

      const promises = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        promises.push(
          pdf.getPage(i).then(page => {
            const vp = page.getViewport({ scale: 1 });
            return { pageNum: i, width: vp.width, height: vp.height };
          })
        );
      }

      const results = await Promise.all(promises);
      const exactDims: Record<number, { width: number; height: number }> = {};
      results.forEach(r => {
        exactDims[r.pageNum] = { width: r.width, height: r.height };
      });

      setPageDimensions(exactDims);

    } catch (err) {
      console.error(err);
      alert("Error loading PDF");
    } finally {
      setIsLoading(false);
    }
  }, [initialAnnotations]);

  const addAnnotation = useCallback((annotation: Annotation) => {
    console.log("NEW ANNOTATION:", annotation);
    setAnnotations(prev => [...prev, annotation]);
  }, []);

  const jumpToPage = useCallback((pageNumber: number) => {
    setCurrentPage(pageNumber);
    if (viewMode === 'continuous' && listRef.current) {
      listRef.current.scrollToItem(pageNumber - 1, 'start');
    }
  }, [viewMode]);

  const nextPage = useCallback(() => {
    if (!pdfDocument) return;
    const newPage = Math.min(currentPage + 1, pdfDocument.numPages);
    jumpToPage(newPage);
  }, [currentPage, pdfDocument, jumpToPage]);

  const prevPage = useCallback(() => {
    const newPage = Math.max(currentPage - 1, 1);
    jumpToPage(newPage);
  }, [currentPage, jumpToPage]);

  return (
    <PdfContext.Provider value={{
      pdfDocument, loadPdf, isLoading,
      scale, setScale,
      rotation, setRotation,
      selectedColor, setSelectedColor,
      annotations, addAnnotation,
      pageDimensions,
      listRef, jumpToPage,
      viewMode, setViewMode,
      currentPage, setCurrentPage,
      nextPage, prevPage
    }}>
      {children}
    </PdfContext.Provider>
  );
}

export const usePdfContext = () => {
  const ctx = useContext(PdfContext);
  if (!ctx) throw new Error("usePdfContext must be used within PdfProvider");
  return ctx;
};