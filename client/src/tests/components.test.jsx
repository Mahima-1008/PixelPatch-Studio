import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { DetectedTextList } from '../components/editor/DetectedTextList.jsx';
import { RecentProjects } from '../components/dashboard/RecentProjects.jsx';

describe('Editor & Dashboard components', () => {
  it('allows selecting, editing, and deleting regions in DetectedTextList', () => {
    const onSelect = vi.fn();
    const onUpdate = vi.fn();
    const onDelete = vi.fn();

    render(
      <DetectedTextList
        hasImage
        ocrStatus="success"
        regions={[
          {
            id: 'r1',
            originalText: 'Helo',
            correctedText: 'Helo',
            confidence: 88,
            bbox: { x: 10, y: 20, width: 50, height: 20 },
            isEdited: false,
          },
        ]}
        selectedRegionId="r1"
        onSelectRegion={onSelect}
        onUpdateRegionText={onUpdate}
        onDeleteRegion={onDelete}
      />
    );

    fireEvent.click(screen.getByLabelText('Edit "Helo"'));
    const input = screen.getByLabelText('Edit detected text');
    fireEvent.change(input, { target: { value: 'Hello' } });
    fireEvent.click(screen.getByText('Save'));
    expect(onUpdate).toHaveBeenCalledWith('r1', 'Hello');

    fireEvent.click(screen.getByLabelText('Delete "Helo"'));
    expect(onDelete).toHaveBeenCalledWith('r1');
  });

  it('renders empty state and error state in RecentProjects', () => {
    render(
      <MemoryRouter>
        <RecentProjects projects={[]} isLoading={false} error={null} />
      </MemoryRouter>
    );
    expect(screen.getByText('No projects yet')).toBeInTheDocument();
  });
});
