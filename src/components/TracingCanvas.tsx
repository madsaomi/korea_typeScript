/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { Trash2, PenTool, Eye, EyeOff, Sparkles } from 'lucide-react';

interface TracingCanvasProps {
  character: string;
  pronunciation: string;
}

export default function TracingCanvas({ character, pronunciation }: TracingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const [brushColor, setBrushColor] = useState('#6366f1'); // Tailwind indigo-500
  const [brushWidth, setBrushWidth] = useState(6);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions based on client visible size
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width || 250;
    canvas.height = rect.height || 250;

    // Clear canvas and draw dashed help grid
    clearCanvas();
  }, [character]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const pos = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushWidth;
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getCoords(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();

    // Prevent scrolling on mobile touch
    if (e.cancelable) {
      e.preventDefault();
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const getCoords = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches && e.touches[0]) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      }
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear everything
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw grid lines (dashed)
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(156, 163, 175, 0.4)'; // gray-400
    ctx.lineWidth = 1.5;

    // Vertical line
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();

    // Horizontal line
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();

    ctx.restore();
  };

  return (
    <div id="tracing-canvas-card" className="card-glass rounded-2xl p-4 w-full">
      <div className="flex items-center justify-between w-full mb-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <PenTool className="w-3.5 h-3.5 text-indigo-505" />
          <span>ПРАКТИКА НАПИСАНИЯ</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowGuide(!showGuide)}
            className="flex items-center gap-1 text-[11px] font-medium bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 transition"
            title="Показать контур буквы"
          >
            {showGuide ? (
              <>
                <EyeOff className="w-3 h-3 text-amber-500" />
                <span>Скрыть контур</span>
              </>
            ) : (
              <>
                <Eye className="w-3 h-3 text-blue-500" />
                <span>Показать контур</span>
              </>
            )}
          </button>
          <button
            onClick={clearCanvas}
            className="flex items-center gap-1 text-[11px] font-medium bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/40 rounded-lg px-2 py-1 transition"
            title="Очистить канвас"
          >
            <Trash2 className="w-3 h-3" />
            <span>Очистить</span>
          </button>
        </div>
      </div>

      {/* Drawing Area Container */}
      <div className="relative w-full h-[220px] bg-white dark:bg-slate-950 border border-slate-300/65 dark:border-slate-800 rounded-xl overflow-hidden shadow-inner flex items-center justify-center">
        {/* Ghost character guide */}
        {showGuide && (
          <div className="absolute inset-0 flex items-center justify-center select-none pointer-events-none">
            <span className="text-[120px] font-bold text-slate-200/55 dark:text-slate-800/65 font-korean">
              {character}
            </span>
          </div>
        )}

        {/* Tracing Canvas */}
        <canvas
          id={`col-canvas-${character}`}
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="absolute inset-0 w-full h-full cursor-pencil touch-none z-10"
        />

        {/* Dynamic tracing recommendation */}
        <div className="absolute bottom-2 right-2 text-[10px] font-mono text-slate-400 dark:text-slate-600 pointer-events-none">
          {pronunciation}
        </div>
      </div>

      {/* Control panel buttons */}
      <div className="flex flex-wrap items-center justify-between w-full mt-3 gap-3">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Цвет:</span>
          <div className="flex items-center gap-1">
            {[
              { color: '#6366f1', label: 'Индиго' },
              { color: '#10b981', label: 'Зеленый' },
              { color: '#f59e0b', label: 'Оранжевый' },
              { color: '#000000', label: 'Черный' },
              { color: '#ffffff', label: 'Белый' }
            ].map((btn) => (
              <button
                key={btn.color}
                onClick={() => setBrushColor(btn.color)}
                className={`w-4 h-4 rounded-full border transition hover:scale-110 ${
                  brushColor === btn.color
                    ? 'border-slate-900 dark:border-white scale-110 ring-2 ring-indigo-400'
                    : 'border-slate-300 dark:border-slate-600'
                }`}
                style={{ backgroundColor: btn.color }}
                title={btn.label}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Толщина:</span>
          <input
            type="range"
            min="3"
            max="15"
            value={brushWidth}
            onChange={(e) => setBrushWidth(Number(e.target.value))}
            className="w-20 accent-indigo-500 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg"
          />
          <span className="text-xs font-mono text-slate-500">{brushWidth}px</span>
        </div>
      </div>
    </div>
  );
}
