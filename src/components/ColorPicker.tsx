import React from 'react';
import { usePdfContext } from '../context/PdfContext';

const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7'];

export function ColorPicker() {
  const { selectedColor, setSelectedColor } = usePdfContext();

  return (
    <div className="w-16 bg-white border-l border-gray-200 flex flex-col items-center py-4 gap-4 z-20 shadow-xl">
      {COLORS.map(c => (
        <button
          key={c}
          onClick={() => setSelectedColor(selectedColor === c ? null : c)}
          className={`w-8 h-8 rounded-full transition-all ${selectedColor === c ? 'ring-4 ring-offset-2 ring-gray-300 scale-110' : 'hover:scale-105'}`}
          style={{ backgroundColor: c }}
        />
      ))}
    </div>
  );
}