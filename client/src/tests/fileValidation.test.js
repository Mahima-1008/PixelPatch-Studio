import { describe, expect, it } from 'vitest';
import {
  formatFileSize,
  MAX_FILE_SIZE_BYTES,
  validateImageFile,
} from '../utils/fileValidation.js';

describe('fileValidation', () => {
  it('accepts valid JPG, JPEG, PNG, and WebP files under 10 MB', () => {
    expect(validateImageFile({ name: 'a.jpg', type: 'image/jpeg', size: 1024 })).toEqual({
      valid: true,
      error: null,
    });
    expect(validateImageFile({ name: 'b.png', type: 'image/png', size: 2048 })).toEqual({
      valid: true,
      error: null,
    });
    expect(validateImageFile({ name: 'c.webp', type: 'image/webp', size: 512 })).toEqual({
      valid: true,
      error: null,
    });
  });

  it('rejects unsupported file types, empty files, and oversized files', () => {
    expect(validateImageFile({ name: 'doc.pdf', type: 'application/pdf', size: 100 }).valid).toBe(false);
    expect(validateImageFile({ name: 'empty.png', type: 'image/png', size: 0 }).valid).toBe(false);
    expect(
      validateImageFile({
        name: 'huge.jpg',
        type: 'image/jpeg',
        size: MAX_FILE_SIZE_BYTES + 1,
      }).valid
    ).toBe(false);
  });

  it('formats byte sizes cleanly', () => {
    expect(formatFileSize(500)).toBe('500 B');
    expect(formatFileSize(2048)).toBe('2.0 KB');
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5.00 MB');
  });
});
