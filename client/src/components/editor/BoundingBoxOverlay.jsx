export function BoundingBoxOverlay({
  imageWidth,
  imageHeight,
  regions = [],
  selectedRegionId,
  onSelectRegion,
}) {
  if (!imageWidth || !imageHeight || regions.length === 0) {
    return null;
  }

  return (
    <svg
      viewBox="0 0 1 1"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full select-none"
      aria-label="Detected text bounding boxes"
    >
      {regions.map((region) => {
        const isSelected = region.id === selectedRegionId;
        const { normX, normY, normWidth, normHeight } = region.bbox;

        let strokeColor = '#4f46e5';
        let fillColor = 'rgba(79, 70, 229, 0.08)';

        if (isSelected) {
          strokeColor = '#0284c7';
          fillColor = 'rgba(14, 165, 233, 0.22)';
        } else if (region.isEdited) {
          strokeColor = '#059669';
          fillColor = 'rgba(16, 185, 129, 0.12)';
        }

        return (
          <rect
            key={region.id}
            x={normX}
            y={normY}
            width={normWidth}
            height={normHeight}
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={isSelected ? 2.5 : 1.5}
            vectorEffect="non-scaling-stroke"
            rx={0.002}
            className="cursor-pointer transition-colors duration-100 hover:fill-sky-500/20"
            onClick={(e) => {
              e.stopPropagation();
              onSelectRegion(region.id);
            }}
          >
            <title>{`${region.correctedText} (${region.confidence}%)`}</title>
          </rect>
        );
      })}
    </svg>
  );
}
