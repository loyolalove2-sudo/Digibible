import React, { useRef, useState } from 'react';
import { DrawTool, DrawingStroke, StrokePoint } from '../types/digible';

interface DrawingCanvasProps {
  strokes: DrawingStroke[];
  isDrawingMode: boolean;
  activeTool: DrawTool;
  activeColor: string;
  activeWidth: number;
  onAddStroke: (stroke: DrawingStroke) => void;
  onEraseStroke: (strokeId: string) => void;
}

function pointsToSvgPath(points: StrokePoint[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) {
    const p = points[0];
    return `M ${p.x} ${p.y} L ${p.x + 0.5} ${p.y + 0.5}`;
  }
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    const midY = (points[i].y + points[i + 1].y) / 2;
    d += ` Q ${points[i].x} ${points[i].y} ${midX} ${midY}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

export function DrawingCanvas({
  strokes,
  isDrawingMode,
  activeTool,
  activeColor,
  activeWidth,
  onAddStroke,
  onEraseStroke,
}: DrawingCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [liveStroke, setLiveStroke] = useState<DrawingStroke | null>(null);
  const isPointerDown = useRef(false);

  const toNormalizedPoint = (e: React.PointerEvent<SVGSVGElement>): StrokePoint => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 500, y: 500 };
    const x = Math.max(0, Math.min(1000, ((e.clientX - rect.left) / rect.width) * 1000));
    const y = Math.max(0, Math.min(1000, ((e.clientY - rect.top) / rect.height) * 1000));
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  };

  const eraseAtPoint = (pt: StrokePoint) => {
    const hitRadius = 24;
    for (let i = strokes.length - 1; i >= 0; i--) {
      const s = strokes[i];
      for (const p of s.points) {
        const dx = p.x - pt.x;
        const dy = p.y - pt.y;
        if (dx * dx + dy * dy <= hitRadius * hitRadius) {
          onEraseStroke(s.id);
          return;
        }
      }
    }
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDrawingMode) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    isPointerDown.current = true;
    const pt = toNormalizedPoint(e);

    if (activeTool === 'eraser') {
      eraseAtPoint(pt);
      return;
    }

    const opacity = activeTool === 'highlighter' ? 0.38 : activeTool === 'brush' ? 0.88 : 0.96;
    const widthMultiplier = activeTool === 'highlighter' ? 3.2 : activeTool === 'brush' ? 1.8 : 1;
    setLiveStroke({
      id: `stroke-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tool: activeTool,
      color: activeColor,
      width: Math.round(activeWidth * widthMultiplier * 10) / 10,
      opacity,
      points: [pt],
    });
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDrawingMode || !isPointerDown.current) return;
    const pt = toNormalizedPoint(e);

    if (activeTool === 'eraser') {
      eraseAtPoint(pt);
      return;
    }

    setLiveStroke((prev) => {
      if (!prev) return null;
      const last = prev.points[prev.points.length - 1];
      if (last) {
        const dist = Math.hypot(pt.x - last.x, pt.y - last.y);
        if (dist < 2.2) return prev;
      }
      return {
        ...prev,
        points: [...prev.points, pt],
      };
    });
  };

  const finishStroke = () => {
    if (!isPointerDown.current) return;
    isPointerDown.current = false;
    if (liveStroke && liveStroke.points.length > 0) {
      onAddStroke(liveStroke);
    }
    setLiveStroke(null);
  };

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 z-20 ${
        isDrawingMode ? 'pointer-events-auto cursor-crosshair' : 'pointer-events-none'
      }`}
    >
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishStroke}
        onPointerCancel={finishStroke}
        style={{ touchAction: isDrawingMode ? 'none' : 'auto' }}
        className="w-full h-full block"
      >
        {strokes.map((s) => (
          <path
            key={s.id}
            d={pointsToSvgPath(s.points)}
            fill="none"
            stroke={s.color}
            strokeWidth={s.width}
            strokeOpacity={s.opacity}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={s.tool === 'highlighter' ? { mixBlendMode: 'multiply' } : undefined}
          />
        ))}
        {liveStroke && (
          <path
            d={pointsToSvgPath(liveStroke.points)}
            fill="none"
            stroke={liveStroke.color}
            strokeWidth={liveStroke.width}
            strokeOpacity={liveStroke.opacity}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={liveStroke.tool === 'highlighter' ? { mixBlendMode: 'multiply' } : undefined}
          />
        )}
      </svg>
    </div>
  );
}
