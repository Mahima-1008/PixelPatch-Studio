import { describe, expect, it } from 'vitest';
import { extractOcrRegions, normalizeBBox } from '../utils/imageCoordinates.js';

describe('imageCoordinates', () => {
  it('normalizes and clamps bounding boxes accurately', () => {
    const bbox = normalizeBBox({ x0: -10, y0: 50, x1: 250, y1: 150 }, 500, 200);
    expect(bbox).toEqual({
      x: 0,
      y: 50,
      width: 250,
      height: 100,
      normX: 0,
      normY: 0.25,
      normWidth: 0.5,
      normHeight: 0.5,
    });
  });

  it('extracts word-level regions with line context from Tesseract page output', () => {
    const pageData = {
      blocks: [
        {
          paragraphs: [
            {
              lines: [
                {
                  text: 'Hello Studio',
                  words: [
                    { text: 'Hello', confidence: 95.6, bbox: { x0: 10, y0: 10, x1: 110, y1: 50 } },
                    { text: '   ', confidence: 80, bbox: { x0: 115, y0: 10, x1: 120, y1: 50 } },
                    { text: 'Studio', confidence: 91.2, bbox: { x0: 130, y0: 10, x1: 230, y1: 50 } },
                  ],
                },
              ],
            },
          ],
        },
      ],
    };

    const regions = extractOcrRegions(pageData, 1000, 500);
    expect(regions).toHaveLength(2);
    expect(regions[0].originalText).toBe('Hello');
    expect(regions[0].confidence).toBe(96);
    expect(regions[0].lineText).toBe('Hello Studio');
    expect(regions[1].bbox.normX).toBeCloseTo(0.13);
  });
});
