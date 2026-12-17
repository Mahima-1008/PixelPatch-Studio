import { DetectedTextList } from './DetectedTextList.jsx';
import { TextRegionProperties } from './TextRegionProperties.jsx';

export function EditorRightPanel({
  hasImage,
  ocrStatus,
  regions,
  selectedRegionId,
  selectedRegion,
  onSelectRegion,
  onUpdateRegionText,
  onDeleteRegion,
}) {
  return (
    <aside className="flex w-full shrink-0 flex-col border-t border-neutral-200 bg-white lg:w-80 lg:border-t-0 lg:border-l">
      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        <DetectedTextList
          hasImage={hasImage}
          ocrStatus={ocrStatus}
          regions={regions}
          selectedRegionId={selectedRegionId}
          onSelectRegion={onSelectRegion}
          onUpdateRegionText={onUpdateRegionText}
          onDeleteRegion={onDeleteRegion}
        />

        <TextRegionProperties
          selectedRegion={selectedRegion}
          onUpdateRegionText={onUpdateRegionText}
        />
      </div>
    </aside>
  );
}
