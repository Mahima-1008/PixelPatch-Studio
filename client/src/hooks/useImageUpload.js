import { useCallback, useEffect, useRef, useState } from 'react';
import { readImageDimensions, validateImageFile } from '../utils/fileValidation.js';

/**
 * Manages browser-side image selection, validation, preview URL lifecycle,
 * and replacement without uploading to a backend server.
 */
export function useImageUpload() {
  const [imageData, setImageData] = useState(null);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const activeUrlRef = useRef(null);

  const revokeCurrentUrl = useCallback(() => {
    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current);
      activeUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      revokeCurrentUrl();
    };
  }, [revokeCurrentUrl]);

  const handleFile = useCallback(
    async (file) => {
      const validation = validateImageFile(file);
      if (!validation.valid) {
        setError(validation.error);
        return false;
      }

      const nextUrl = URL.createObjectURL(file);

      try {
        const dimensions = await readImageDimensions(nextUrl);
        revokeCurrentUrl();
        activeUrlRef.current = nextUrl;

        setError(null);
        setImageData({
          file,
          name: file.name,
          size: file.size,
          type: file.type || 'image/unknown',
          previewUrl: nextUrl,
          width: dimensions.width,
          height: dimensions.height,
          uploadedAt: new Date().toISOString(),
        });
        return true;
      } catch {
        URL.revokeObjectURL(nextUrl);
        setError('Unable to load this image. The file may be corrupted.');
        return false;
      }
    },
    [revokeCurrentUrl]
  );

  const clearImage = useCallback(() => {
    revokeCurrentUrl();
    setImageData(null);
    setError(null);
  }, [revokeCurrentUrl]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const setExternalImage = useCallback(
    ({ name, previewUrl, width, height }) => {
      revokeCurrentUrl();
      setError(null);
      setImageData({
        file: null,
        name: name || 'Project Image',
        size: 0,
        type: 'image/png',
        previewUrl,
        width,
        height,
        uploadedAt: new Date().toISOString(),
      });
    },
    [revokeCurrentUrl]
  );

  return {
    imageData,
    error,
    isDragging,
    setIsDragging,
    handleFile,
    clearImage,
    clearError,
    setExternalImage,
  };
}
