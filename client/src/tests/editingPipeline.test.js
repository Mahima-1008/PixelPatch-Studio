import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { sampleSurroundingColor } from '../utils/backgroundReconstruction.js';
import { createDefaultRegionEdit, suggestFontSettings } from '../utils/fontMatching.js';
import { useEditorHistory } from '../hooks/useEditorHistory.js';

describe('editingPipeline', () => {
  it('samples median surrounding background color while ignoring text interior', () => {
    const w = 30;
    const h = 30;
    const data = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i += 1) {
      data[i * 4] = 220;
      data[i * 4 + 1] = 230;
      data[i * 4 + 2] = 240;
      data[i * 4 + 3] = 255;
    }
    for (let y = 10; y < 20; y += 1) {
      for (let x = 8; x < 22; x += 1) {
        const idx = (y * w + x) * 4;
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
      }
    }

    const sampled = sampleSurroundingColor({ data }, w, h, {
      x: 8,
      y: 10,
      width: 14,
      height: 10,
    });
    expect(sampled).toEqual({ r: 220, g: 230, b: 240 });
  });

  it('creates default edit state and heuristic font suggestions', () => {
    const region = {
      id: 'r0',
      originalText: 'HEADER',
      correctedText: 'HEADER',
      bbox: { x: 10, y: 10, width: 120, height: 50 },
    };

    const edit = createDefaultRegionEdit(region);
    expect(edit.replacement.fontSize).toBe(39);
    expect(edit.cleanup.mode).toBe('none');

    const suggestion = suggestFontSettings(region, null);
    expect(suggestion.fontWeight).toBe('700');
  });

  it('supports structured undo, redo, and state hydration', () => {
    const { result } = renderHook(() => useEditorHistory());

    expect(result.current.canUndo).toBe(false);
    act(() => {
      result.current.commit((prev) => ({
        ...prev,
        cleanupStrokes: [{ id: 's1', points: [], normSize: 0.02, color: '#fff', opacity: 1 }],
      }));
    });
    expect(result.current.canUndo).toBe(true);
    expect(result.current.present.cleanupStrokes).toHaveLength(1);

    act(() => result.current.undo());
    expect(result.current.present.cleanupStrokes).toHaveLength(0);
    expect(result.current.canRedo).toBe(true);

    act(() => result.current.redo());
    expect(result.current.present.cleanupStrokes).toHaveLength(1);
  });
});
