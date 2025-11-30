import React from 'react';

// Palette matching the screenshot
const PRESET_COLORS = [
  { label: 'H', color: '#0ea5e9' }, // Sky Blue
  { label: 'D', color: '#f43f5e' }, // Rose/Red
  { label: 'M', color: '#f97316' }, // Orange
  { label: 'R', color: '#fbbf24' }, // Amber/Yellow
  { label: 'O', color: '#84cc16' }, // Lime
  { label: 'T', color: '#f472b6' }, // Pink
  { label: 'A', color: '#a855f7' }, // Purple
  { label: 'C', color: '#2dd4bf' }, // Teal
  { label: 'S', color: '#60a5fa' }, // Blue
];

interface VerticalColorPickerProps {
  selectedColor: string | null;
  // FIX: Allow 'null' here so we can deselect colors
  onSelectColor: (color: string | null) => void; 
  colors?: string[];
}

export function VerticalColorPicker({ selectedColor, onSelectColor }: VerticalColorPickerProps) {
  
  const handleDragStart = (e: React.DragEvent<HTMLButtonElement>, color: string) => {
    e.dataTransfer.setData('text/plain', color);
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <div className="w-14 flex flex-col items-end h-full pt-4 overflow-visible z-40 pointer-events-none">
      
      <div className="flex flex-col items-end w-full pointer-events-auto">
        {PRESET_COLORS.map((item) => {
          const isActive = selectedColor === item.color;
          return (
            <button
              key={item.label}
              draggable
              onDragStart={(e) => handleDragStart(e, item.color)}
              // FIX: Now valid because interface accepts null
              onClick={() => onSelectColor(isActive ? null : item.color)} 
              className={`
                h-14 flex items-center justify-center 
                font-bold text-sm transition-all duration-300 cubic-bezier(0.25, 0.8, 0.25, 1)
                shadow-sm border-none ring-0 outline-none
                ${isActive 
                  ? 'w-24 rounded-l-md shadow-2xl z-50' // Active
                  : 'w-14 hover:w-16 z-10' // Inactive
                }
              `}
              style={{ 
                backgroundColor: item.color,
                color: ['#fbbf24', '#84cc16', '#2dd4bf'].includes(item.color) ? 'rgba(0,0,0,0.6)' : 'white'
              }}
              title={`Select Color ${item.label}`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}