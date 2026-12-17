import { useRef, useState } from 'react';

export function BoundingBoxOverlay({
  imageWidth,
  imageHeight,
  regions = [],
  regionEdits = {},
  selectedRegionId,
  onSelectRegion,
  onMoveRegion,
  disabled = false,
}) {
  const svgRef = useRef(null);
  const [dragState, setDragState] = useState(null);

  if (!imageWidth || !imageHeight || regions.length === 0 || disabled) {
    return null;
  }

  const getNormalizedPoint = (clientX, clientY) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left) / rect.width,
      y: (clientY - rect.top) / rect.height,
    };
  };

  const handlePointerDown = (region, event) => {
    event.stopPropagation();
    onSelectRegion(region.id);

    const edit = regionEdits[region.id];
    if (!edit?.replacement?.enabled) return;

    const startPt = getNormalizedPoint(event.clientX, event.clientY);
    event.currentTarget.setPointerCapture(event.pointerId);

    setDragState({
      regionId: region.id,
      startX: startPt.x,
      startY: startPt.y,
      baseOffsetX: edit.replacement.offsetNormX || 0,
      baseOffsetY: edit.replacement.offsetNormY || 0,
      currentOffsetX: edit.replacement.offsetNormX || 0,
      currentOffsetY: edit.replacement.offsetNormY || 0,
    });
  };

  const handlePointerMove = (event) => {
    if (!dragState) return;
    const pt = getNormalizedPoint(event.clientX, event.clientY);
    const dx = pt.x - dragState.startX;
    const dy = pt.y - dragState.startY;
    const nextX = dragState.baseOffsetX + dx;
    const nextY = dragState.baseOffsetY + dy;

    setDragState((prev) =>
      prev ? { ...prev, currentOffsetX: nextX, currentOffsetY: nextY } : null
    );
  };

  const handlePointerUp = (event) => {
    if (!dragState) return;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }

    const moved =
      Math.abs(dragState.currentOffsetX - dragState.baseOffsetX) > 0.0005 ||
      Math.abs(dragState.currentOffsetY - dragState.baseOffsetY) > 0.0005;

    if (moved && onMoveRegion) {
      onMoveRegion(
        dragState.regionId,
        dragState.currentOffsetX,
        dragState.currentOffsetY
      );
    }
    setDragState(null);
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 1 1"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full select-none"
      aria-label="Detected text bounding boxes"
      onClick={() => onSelectRegion(null)}
    >
      {regions.map((region) => {
        const isSelected = region.id === selectedRegionId;
        const edit = regionEdits[region.id];
        const rep = edit?.replacement;
        const isDraggingThis = dragState?.regionId === region.id;

        const offsetX = isDraggingThis
          ? dragState.currentOffsetX
          : rep?.offsetNormX || 0;
        const offsetY = isDraggingThis
          ? dragState.currentOffsetY
          : rep?.offsetNormY || 0;

        const boxX = region.bbox.normX + (rep?.enabled ? offsetX : 0);
        const boxY = region.bbox.normY + (rep?.enabled ? offsetY : 0);
        const boxW = region.bbox.normWidth * (rep?.enabled ? rep.boxWidthScale || 1 : 1);
        const boxH = region.bbox.normHeight;

        let strokeColor = '#4f46e5';
        let fillColor = 'rgba(79, 70, 229, 0.07)';

        if (isSelected) {
          strokeColor = '#0284c7';
          fillColor = rep?.enabled
            ? 'rgba(14, 165, 233, 0.12)'
            : 'rgba(14, 165, 233, 0.2)';
        } else if (rep?.enabled || edit?.cleanup?.mode !== 'none') {
          strokeColor = '#059669';
          fillColor = 'rgba(16, 185, 129, 0.08)';
        }

        return (
          <rect
            key={region.id}
            x={boxX}
            y={boxY}
            width={boxW}
            height={boxH}
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={isSelected ? 2.25 : 1.35}
            strokeDasharray={rep?.enabled && isSelected ? '4 2' : undefined}
            vectorEffect="non-scaling-stroke"
            rx={0.002}
            className={`${
              rep?.enabled && isSelected ? 'cursor-move' : 'cursor-pointer'
            } transition-colors duration-100 hover:fill-sky-500/15`}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => handlePointerDown(region, e)}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
          >
            <title>
              {rep?.enabled
                ? `${rep.text} (Drag to reposition)`
                : `${region.correctedText} (${region.confidence}%)`}
            </title>
          </rect>
        );
      })}
    </svg>
  );
}
